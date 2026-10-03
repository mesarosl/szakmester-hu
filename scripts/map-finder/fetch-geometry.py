"""Fetch licensed ADM1 boundaries for the three prelaunch countries; never create proxy shapes."""
import concurrent.futures, json, math, urllib.request
from pathlib import Path

def get(url):
    with urllib.request.urlopen(urllib.request.Request(url,headers={"User-Agent":"SzakmesterMapFinder/1.0"}), timeout=90) as response:
        return json.load(response)

def build(pair):
    code,iso=pair
    output=Path("scripts/map-finder/geometry")/f"{code}.json"
    if output.exists():
        print(f"{code}: using verified geometry snapshot")
        return
    level="ADM2" if code=="it" else "ADM1"
    metadata=get(f"https://www.geoboundaries.org/api/current/gbOpen/{iso}/{level}/")
    source=get(metadata["simplifiedGeometryGeoJSON"])
    features=source["features"]
    rings=[]
    for feature in features:
        geom=feature["geometry"]
        polygons=geom["coordinates"] if geom["type"]=="MultiPolygon" else [geom["coordinates"]]
        rings.extend(ring for polygon in polygons for ring in polygon)
    points=[point for ring in rings for point in ring]
    xmin,xmax=min(p[0] for p in points),max(p[0] for p in points)
    ymin,ymax=min(p[1] for p in points),max(p[1] for p in points)
    cosine=math.cos(math.radians((ymin+ymax)/2))
    scale=min(850/((xmax-xmin)*cosine),480/(ymax-ymin))
    def point(p):return f"{(p[0]-xmin)*cosine*scale+20:.2f},{(ymax-p[1])*scale+20:.2f}"
    regions=[]
    for feature in features:
        props=feature["properties"];name=props["shapeName"]
        geom=feature["geometry"]
        polygons=geom["coordinates"] if geom["type"]=="MultiPolygon" else [geom["coordinates"]]
        paths=["M"+"L".join(point(p) for p in ring)+"Z" for polygon in polygons for ring in polygon if len(ring)>2]
        regions.append({"id":name,"name":name,"d":" ".join(paths),"units":paths})
    expected={"ro":42,"pl":16,"it":20}
    if len(regions)!=expected[code]:raise ValueError(f"{code}: unexpected ADM1 count {len(regions)}")
    result={"viewBox":f"0 0 {(xmax-xmin)*cosine*scale+40:.2f} {(ymax-ymin)*scale+40:.2f}","regions":regions,
            "source":{"name":f"geoBoundaries gbOpen {level}","url":metadata["simplifiedGeometryGeoJSON"],"license":metadata["boundaryLicense"],"licenseUrl":metadata.get("licenseDetail",""),"year":metadata["boundaryYearRepresented"]}}
    out=Path("scripts/map-finder/geometry");out.mkdir(exist_ok=True)
    (out/f"{code}.json").write_text(json.dumps(result,ensure_ascii=False,separators=(",",":"))+"\n")
    print(f"{code}: {len(regions)} actual administrative boundaries, {metadata['boundaryLicense']}")

with concurrent.futures.ThreadPoolExecutor(max_workers=3) as pool:
    list(pool.map(build,[("ro","ROU"),("pl","POL"),("it","ITA")]))