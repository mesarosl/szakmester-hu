#!/usr/bin/env python3
"""Generate the complete inventory table; missing measurements stay missing."""
import argparse
import collections
import csv
import datetime
import html
import json
import pathlib
import re
import statistics
from urllib.parse import urlparse, parse_qs

OUT = pathlib.Path("generated-artifacts/szakmester-category-full-audit")
parser = argparse.ArgumentParser()
parser.add_argument("--metrics", default=str(OUT / "browser-audit-after.jsonl"))
parser.add_argument("--functional", default=str(OUT / "browser-functional-after.jsonl"))
args = parser.parse_args()


def load_lines(file):
    file = pathlib.Path(file)
    return [json.loads(line) for line in file.read_text().splitlines() if line] if file.exists() else []


def write_csv(name, rows):
    if not rows:
        return
    with (OUT / name).open("w", encoding="utf-8-sig", newline="") as file:
        writer = csv.DictWriter(file, fieldnames=list(rows[0]), delimiter=";")
        writer.writeheader()
        writer.writerows(rows)


def url_path(value):
    return urlparse(value or "").path.rstrip("/")


def safe(value):
    return html.escape(str(value if value is not None else ""))


def number(value, digits=1):
    return round(value, digits) if isinstance(value, (int, float)) else ""


def title_identity(value):
    # The existing browser SEO controller appends the brand to short custom
    # titles. That suffix does not indicate a different category or article.
    collapsed = " ".join((value or "").split())
    return re.sub(r"\s*[|–-]\s*szakmester\.hu\s*$", "", collapsed, flags=re.I).strip()


def official_cls(data):
    # A cumulative sum of shifts is not generally the max session-window CLS.
    return data.get("cls") if data.get("clsMethod") == "max-session-window" else None


inventory = json.loads((OUT / "inventory.json").read_text())
categories = {c["slug"]: c for c in inventory["categories"]}
http_rows = load_lines(OUT / "http-final.jsonl")
http_by_path = {r["path"].rstrip("/"): r for r in http_rows}
before_by_path = {r["path"].rstrip("/"): r for r in load_lines(OUT / "http-before.jsonl")}
metrics = {}
for row in load_lines(args.metrics):
    key = (url_path(row.get("href") or row.get("url") or row.get("pageKey")), row.get("viewport"))
    if key not in metrics or row.get("success"):
        metrics[key] = row
cls_recovery = {}
for row in load_lines(OUT / "browser-cls-after.jsonl"):
    key = (url_path(row.get("href")), row.get("viewport"))
    if row.get("success") and row.get("layoutShiftObserverSupported") and url_path(row.get("actualURL"))==key[0]:
        cls_recovery[key] = row
functional = {}
for row in load_lines(args.functional):
    key = row.get("key")
    if key not in functional or row.get("ok"):
        functional[key] = row

# Domain review, not a catalogue mutation. These pairs include exact semantic
# overlaps AND legitimate specialisations; the distinction is retained.
pair_specs = [
    (915,1061,"Erős név- és szakmai átfedés","Többes/egyes számú változat; külön tulajdonosi döntés szükséges."),
    (991,1098,"Erős név- és szakmai átfedés","Azonos két megnevezés fordított sorrendben."),
    (1016,1101,"Erős név- és szakmai átfedés","Magyar és angol megnevezés ugyanarra a feladatra."),
    (130,1095,"Erős név- és szakmai átfedés","Szakma és a művész megnevezés változata."),
    (1031,1105,"Erős név- és szakmai átfedés","Szakember és szolgáltatás megnevezése."),
    (989,1106,"Erős név- és szakmai átfedés","Babysitter/bébiszitter névváltozat."),
    (1017,1104,"Erős név- és szakmai átfedés","Kutyakiképzés és kutyatréning."),
    (994,1096,"Erős név- és szakmai átfedés","Cukrász és cukrászati szolgáltatás."),
    (1015,1094,"Erős név- és szakmai átfedés","Manikűr és műköröm szolgáltatási kör."),
    (986,1102,"Erős szakmai átfedés","Állathotel és kisállathotel; a vállalt állatfajok tisztázandók."),
    (1043,1100,"Erős szakmai átfedés","Az ügyvéd közös elem; a jogi tanácsadás tágabb megnevezés."),
    (972,1080,"Erős szakmai átfedés","Autómentés, vontatás és laweta szolgáltatás."),
    (1047,1084,"Átfedő járműkör","Teherautó és kamion; az eltérő járműkört külön kell tisztázni."),
    (78,1093,"Szakmai határ tisztázandó","Egészségügyi és gyógymasszázs; a jogosultságot a név nem igazolja."),
    (909,1055,"Általános szakma / részszolgáltatás","A kamerás csatornavizsgálat többletszolgáltatás."),
    (923,1062,"Általános szakma / részszolgáltatás","A fűkaszálás kiegészítő szolgáltatás."),
    (944,1059,"Általános szakma / részszolgáltatás","Az öntözéstechnika tágabb; a téliesítés részfeladat."),
    (32,1074,"Általános szakma / részszolgáltatás","A kormánybőrözés egy speciális autókárpitos feladat."),
    (33,1076,"Általános szakma / részszolgáltatás","A gumihotel tárolási szolgáltatást is jelent."),
    (116,1085,"Általános szakma / részszolgáltatás","A roncsfelvásárlás külön szolgáltatási elem."),
    (975,1081,"Rokon, de elkülöníthető szolgáltatás","Az üvegjavítás és a csere nem feltétlenül azonos."),
    (931,1088,"Általános szakma / részszolgáltatás","A vegytisztítás további szolgáltatást jelöl."),
    (952,1087,"Általános szakma / részszolgáltatás","A háztól-házig átvétel külön vállalási mód."),
    (935,1060,"Általános szakma / részszolgáltatás","A gyepszőnyeg és vakondháló kertgondozási részfeladat."),
    (918,1092,"Általános szakma / részszolgáltatás","A kerti földmunka a földmunkák szűkebb köre."),
    (951,1056,"Általános szakma / részszolgáltatás","Az utólagos falszigetelés speciális technológia."),
    (968,1068,"Általános szakma / részszolgáltatás","A PPF védőfólia nem azonos minden autófóliázással."),
    (968,1069,"Általános szakma / részszolgáltatás","Az üvegsötétítés külön fóliázási cél."),
    (988,1103,"Általános szakma / részszolgáltatás","Állatfelügyelet és csak kutyák sétáltatása."),
    (1003,1007,"Általános szakma / részszolgáltatás","Az idősgondozás célcsoport szerint szűkebb."),
    (998,1097,"Részleges szakmai átfedés","A vállalkozási grafika a festőművészetnél szűkebb és eltérő feladatkör."),
    (1046,1099,"Részleges szakmai átfedés","DJ közös elem, de a zenész és hangtechnika nem azonos."),
    (1005,1044,"Részleges szakmai átfedés","Varrás közös elem; hímzés és szabás külön szakmai kör."),
    (980,984,"Átfedő járműkör","Teherautó, kamion és pótkocsi nem minden esetben ugyanaz a vállalás."),
    (60,1093,"Általános szakma / részszolgáltatás","Az általános masszázs és gyógymasszázs nem vonható automatikusan össze."),
    (930,32,"Rokon, de elkülöníthető szakma","Bútorkárpit és autókárpit eltérő munkaterület."),
    (931,1073,"Rokon, de elkülöníthető szolgáltatás","Általános és autókárpit-tisztítás."),
    (15,970,"Rokon, de elkülöníthető szakma","Az autóklíma-szerviz speciális munkakör."),
    (15,984,"Rokon, de elkülöníthető szakma","Személyautó és teherautó javítása."),
    (1002,1034,"Nem azonos szolgáltatás","A futár küldeményt visz, a sofőrszolgálat más feladatot lát el."),
    (1008,1039,"Részleges szakmai átfedés","Webfejlesztés és számítógépszerviz eltérő feladat, általános IT átfedéssel."),
]
by_id = {c["id"]: c for c in categories.values()}
pairs = []
for first, second, finding, reason in pair_specs:
    a, b = by_id[first], by_id[second]
    pairs.append({"Kategória A ID":first,"Kategória A":a["name"],"Kategória B ID":second,
        "Kategória B":b["name"],"Értékelés":finding,"Indok":reason,
        "Döntés":"Nincs automatikus összevonás, átnevezés vagy átsorolás.",
        "URL A":inventory["origin"]+inventory["base"]+"/"+a["slug"],
        "URL B":inventory["origin"]+inventory["base"]+"/"+b["slug"]})
write_csv("kategoria-atfedesek.csv", pairs)

planned = []
for category in categories.values():
    planned.append(("category", category, None, inventory["base"]+"/"+category["slug"]))
for child in inventory["subcategories"]:
    planned.append(("subcategory", child, categories[child["parentSlug"]],
                    inventory["base"]+"/"+child["parentSlug"]+"/"+child["slug"]))
rows = []
for kind, item, parent, path in planned:
    live, before = http_by_path.get(path, {}), before_by_path.get(path, {})
    category = parent or item
    fkey = ("child:"+category["slug"]+"/"+item["slug"]) if parent else "parent:"+item["slug"]
    function = functional.get(fkey, {})
    click, cta = function.get("click") or {}, function.get("searchCTA") or {}
    actual_filter = function.get("actualFilter") or {}
    result = function.get("searchResult") or {}
    expected_category = {str(category["id"]), category["slug"]}
    expected_child = {str(item["id"]), item["slug"]} if parent else {"", None, "all"}
    category_in_path = (category["slug"] if url_path(actual_filter.get("url")) ==
        "/szakmesterek/"+category["slug"] else None)
    query_matches = (str(actual_filter.get("queryCategory") or category_in_path) in expected_category and
        (str(actual_filter.get("querySubcategory")) in expected_child if parent else
         actual_filter.get("querySubcategory") in {"", None}))
    controls_match = (actual_filter.get("categoryControlPresent") and
        str(actual_filter.get("categorySelected")) in expected_category and
        (actual_filter.get("subcategoryControlPresent") and
         str(actual_filter.get("subcategorySelected")) in expected_child if parent else
         actual_filter.get("subcategorySelected") in {"", None, "all"}))
    result_ready = bool(result and not result.get("timeout") and
        (actual_filter.get("count") or actual_filter.get("legitimateEmpty")))
    controls_present = bool(actual_filter.get("categoryControlPresent") or
        actual_filter.get("subcategoryControlPresent"))
    expected_label = " ".join(item["name"].casefold().split())
    result_text = " ".join((result.get("body") or "").casefold().split())
    scoped_result_label = bool(expected_label and re.search(
        r"(?<!\w)"+re.escape(expected_label)+r"(?!\w)", result_text))
    # The existing dedicated results view has no filter dropdowns.
    # Verify its URL plus the expected trade in the result, or a settled empty state.
    dedicated_scope = bool(not controls_present and function.get("filterVerified") and
        (scoped_result_label or actual_filter.get("legitimateEmpty")))
    function_pass = bool(function.get("ok") and click.get("clicked") and
        click.get("settled") and click.get("bodyPrefixMatch") and cta and
        query_matches and (controls_match or dedicated_scope) and result_ready)
    errors = list(live.get("issues", []))
    if live.get("repeated_article_paragraphs"):
        errors.append("Ismétlődő bekezdés a szakmaleírás cikkében.")
    row = {
        "Név":item["name"], "Típus":"Alkategória" if parent else "Szakma",
        "Kategória ID":category["id"], "Alkategória ID":item["id"] if parent else "",
        "Szülőkategória":category["name"] if parent else "",
        "Főcsoport":category.get("group",""),
        "URL":inventory["origin"]+path,
        "HTTP javítás előtt":before.get("http","Nincs mérés"),
        "HTTP végső":live.get("http","Nincs végső mérés"),
        "Végső URL":live.get("final_url",""),
        "Átirányítások":json.dumps(live.get("redirects",[]),ensure_ascii=False),
        "HTTP első bájt ms":live.get("request_ttfb_ms",""),
        "Teljes HTTP lekérés ms":live.get("http_download_ms",""),
        "HTML bájt":live.get("bytes",""),
        "Title":live.get("title",""),
        "Meta description":" | ".join(live.get("descriptions",[])),
        "H1 darab":len(live.get("h1",[])) if live else "",
        "H1":" | ".join(live.get("h1",[])),
        "Canonical":live.get("canonical",""),
        "Cikk SHA256":live.get("article_sha",""),
        "Nyers keresőlink":" | ".join(a["href"] for a in live.get("finder_links",[])),
        "Tényleges kattintás és kereső":
            "Igazolt" if function_pass else "Nem igazolt" if function else "Még nincs böngészős eredmény",
        "Kattintott kereső cél":actual_filter.get("url",""),
        "Kategória URL-paraméter":actual_filter.get("queryCategory",""),
        "Kategória URL-útvonal":category_in_path or "",
        "Alkategória URL-paraméter":actual_filter.get("querySubcategory",""),
        "Kategóriaszűrő tényleges":actual_filter.get("categorySelected",""),
        "Alkategóriaszűrő tényleges":actual_filter.get("subcategorySelected",""),
        "Kategóriaszűrő felirata":actual_filter.get("categoryLabel",""),
        "Alkategóriaszűrő felirata":actual_filter.get("subcategoryLabel",""),
        "Kereső URL-szűrése egyezik":"Igen" if query_matches else "Nem" if function else "",
        "Tényleges szűrők egyeznek":("Igen" if controls_match else "Nem" if controls_present else
            "Ezen a találati nézeten nincs külön szűrővezérlő") if function else "",
        "Szűrő ellenőrzésének alapja":("Kiválasztott vezérlőértékek és URL" if controls_match else
            "URL és szakmanevet tartalmazó találat" if dedicated_scope and scoped_result_label else
            "URL és szabályos üres találati állapot" if dedicated_scope else "Nem igazolt") if function else "",
        "Találati állapot":json.dumps(actual_filter,ensure_ascii=False),
        "Lab interakció ms":(result.get("eventTiming") or {}).get("maxDuration") or "",
        "Éles INP":"Nem mért; nincs igazolt RUM/CrUX-adat.",
        "Éles SQL idő":"Nem mért; nem következtethető HTTP-időből.",
    }
    for viewport, label in [("desktop","Asztali"),("mobile","Mobil")]:
        measurement = metrics.get((path, viewport), {})
        data = measurement.get("data",{})
        cls_row = cls_recovery.get((path, viewport), {})
        ok = measurement.get("success",False)
        row[label+" mérés"] = "Mért" if ok else "Mérési hiba" if measurement else "Még nincs mérés"
        for field, key, digits in [("LCP ms","lcp",1),("CLS","cls",5),("TTFB ms","ttfb",1)]:
            value = cls_row.get("officialMaxSessionCLS",official_cls(data)) if key=="cls" else data.get(key)
            row[label+" "+field] = number(value,digits) if ok else ""
        row[label+" elmozdulásösszeg – nem igazolt CLS"] = number(data.get("cls"),5) if ok and official_cls(data) is None else ""
        row[label+" CLS időpont"] = cls_row.get("measuredAt",measurement.get("measuredAt","") if official_cls(data) is not None else "")
        row[label+" CLS megfigyelési idő ms"] = number(cls_row.get("observationMs")) if cls_row else ""
        row[label+" időpont"] = measurement.get("measuredAt","")
        row[label+" title"] = data.get("title","")
        row[label+" meta description"] = data.get("metaDescription",data.get("description",""))
        row[label+" canonical"] = data.get("canonical","")
        row[label+" mérési idő ms"] = measurement.get("measurementDurationMs","")
        row[label+" ismert erőforrás bájt"] = (data.get("resources") or {}).get("totalTransferBytes","") if ok else ""
        row[label+" hosszú feladat ms"] = number((data.get("longTasks") or {}).get("totalDuration")) if ok else ""
        if ok:
            if title_identity(data.get("title")) != title_identity(live.get("title")) and live:
                errors.append(label+": böngészős title eltér a végső HTML-től.")
            if data.get("h1") != live.get("h1") and live:
                errors.append(label+": böngészős H1 eltér a végső HTML-től.")
            browser_description = " ".join(str(row[label+" meta description"]).split())
            raw_description = " ".join((live.get("descriptions") or [""])[0].split())
            if live and browser_description != raw_description:
                errors.append(label+": böngészős meta description eltér a végső HTML-től.")
            if url_path(data.get("canonical")) != path:
                errors.append(label+": böngészős canonical eltér.")
    lab_warnings = []
    for label in ("Asztali", "Mobil"):
        lcp, cls = row[label+" LCP ms"], row[label+" CLS"]
        if isinstance(lcp, (int,float)) and lcp > 4000:
            lab_warnings.append(label+": LCP > 4000 ms.")
        if isinstance(cls, (int,float)) and cls > 0.25:
            lab_warnings.append(label+": CLS > 0,25.")
    row["Laborfigyelmeztetés"] = " ".join(lab_warnings)
    row["SEO állapot"] = "Eltérés" if errors else "HTML igazolt" if live else "Még nincs végső adat"
    row["Hibák / ellenőrzendő"] = " | ".join(errors)
    row["Elvégzett javítás"] = (
        "Alkategória megőrzése a nyers és hidratált keresőlinkben; megyei paraméterek megtartása. A tiszta kereső kompatibilitási leképezése az aktuális éles főbundle-hez frissítve."
        if parent else "Célzott leíráslekérés a teljes többnyelvű lista letöltése helyett."
    )
    if not parent and any(s["parentSlug"]==item["slug"] for s in inventory["subcategories"]):
        row["Elvégzett javítás"] += " Kapcsolódó alkategóriák a kezdeti HTML-ben is."
    if item["slug"] in {"epitesz-epitesztervezo","epuletbontas-bontasi-munkak","generalkivitelezes-hazepites"}:
        row["Elvégzett javítás"] += " A térképes kereső régi azonosítója az elfogadott katalógushoz igazítva, a korábbi keresőhivatkozások támogatásával."
    rows.append(row)
assert len(rows) == 388 and len({r["URL"] for r in rows}) == 388
write_csv("szakmester-teljes-kategoria-audit.csv", rows)

counts = {
    "plannedUrls":len(rows),"httpFinal":len(http_by_path),
    "http200":sum(r.get("http")==200 for r in http_by_path.values()),
    "desktop":sum(r["Asztali mérés"]=="Mért" for r in rows),
    "mobile":sum(r["Mobil mérés"]=="Mért" for r in rows),
    "desktopCls":sum(isinstance(r["Asztali CLS"],(float,int)) for r in rows),
    "mobileCls":sum(isinstance(r["Mobil CLS"],(float,int)) for r in rows),
    "functional":sum(r["Tényleges kattintás és kereső"]=="Igazolt" for r in rows),
    "seoDiscrepancies":sum(r["SEO állapot"]=="Eltérés" for r in rows),
    "semanticReviewPairs":len(pairs),
}
counts["complete"] = all(counts[k]==388 for k in ["httpFinal","desktop","mobile","desktopCls","mobileCls","functional"])
counts["sources"]={"metrics":args.metrics,"functional":args.functional,"http":"http-final.jsonl"}
(OUT/"final-report-coverage.json").write_text(json.dumps(counts,ensure_ascii=False,indent=2))

def td(value):
    return "<td>"+safe(value)+"</td>"


table = []
for r in rows:
    details = "".join("<dt>"+safe(k)+"</dt><dd>"+safe(r[k])+"</dd>" for k in [
        "Kategória ID","Alkategória ID","Title","Meta description","H1","Canonical","Nyers keresőlink","Asztali title","Mobil title",
        "Asztali meta description","Mobil meta description",
        "Elvégzett javítás","Hibák / ellenőrzendő","Laborfigyelmeztetés"])
    displayed_flags = " | ".join(filter(None, (r["Hibák / ellenőrzendő"], r["Laborfigyelmeztetés"])))
    table.append("<tr data-filter='"+safe(r["Név"]+" "+r["Szülőkategória"]+" "+r["URL"]).lower()+"'>"
        +"<td><a href='"+safe(r["URL"])+"'>"+safe(r["Név"])+"</a><small>"+safe(r["Típus"])
        +("</small><small>"+safe(r["Szülőkategória"]) if r["Szülőkategória"] else "")
        +"</small><details><summary>Részletek és javítás</summary><dl>"+details+"</dl></details></td>"
        +"".join(td(r[k]) for k in ["HTTP végső","SEO állapot","Asztali LCP ms","Asztali CLS","Asztali TTFB ms",
            "Mobil LCP ms","Mobil CLS","Mobil TTFB ms","Tényleges kattintás és kereső"])+td(displayed_flags)+"</tr>")
pair_html = "".join("<tr>"+"".join(td(pair[k]) for k in ["Kategória A","Kategória B","Értékelés","Indok"])+"</tr>" for pair in pairs)
now = datetime.datetime.now(datetime.timezone.utc).isoformat(timespec="seconds")
status = "Teljes mérési lefedettség" if counts["complete"] else "Részleges mérési eredmény – nem lezárt teljes audit"
document = f"""<!doctype html><html lang="hu"><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Szakmester.hu – a 388 szakmaleírás ellenőrzése</title>
<style>
:root{{font:16px/1.55 system-ui,sans-serif;color:#17212b;background:#f6f5f2}}
*{{box-sizing:border-box}}body{{margin:0}}header,main,footer{{max-width:1600px;margin:auto;padding:32px}}
header{{border-bottom:4px solid #e45d20}}h1{{font-size:clamp(28px,4vw,46px);line-height:1.15}}
h2{{margin-top:42px}}p{{max-width:100ch}}a{{color:#9c360b}}small{{display:block;color:#56616b}}
nav a{{margin-right:20px}}.status{{padding:16px;border-left:5px solid #e45d20;background:#fff}}
.scroll{{max-width:100%;overflow:auto;background:#fff;border:1px solid #cfd4d8}}
table{{border-collapse:collapse;min-width:1500px;width:100%;font-size:13px}}
th,td{{text-align:left;vertical-align:top;padding:12px;border-bottom:1px solid #dce0e3}}
th{{background:#17212b;color:#fff;position:sticky;top:0}}td:first-child{{min-width:280px}}
details{{margin-top:10px}}summary{{cursor:pointer}}dt{{font-weight:700}}dd{{margin:0 0 12px;overflow-wrap:anywhere}}
input{{font:inherit;padding:10px;max-width:100%;width:500px;border:1px solid #65717a}}
:focus-visible{{outline:3px solid #e45d20;outline-offset:3px}}footer{{border-top:1px solid #cfd4d8}}
@media(max-width:600px){{header,main,footer{{padding:20px}}}}
@media print{{.filter,nav{{display:none}}.scroll{{overflow:visible}}table{{min-width:0;font-size:8px}}th,td{{padding:3px}}}}
</style><header><small>SZAKMESTER.HU · ÉLES OLDAL · 2026. NOVEMBER 5.</small>
<h1>194 szakma és 194 alkategória ellenőrzése</h1>
<p class="status"><strong>{status}</strong><br>
Végső HTTP: {counts['httpFinal']}/388; asztali mérés: {counts['desktop']}/388;
mobilos mérés: {counts['mobile']}/388; igazolt tényleges kattintás és kereső: {counts['functional']}/388.</p>
<p>Igazolt munkamenetablakos CLS: asztali {counts['desktopCls']}/388, mobilos {counts['mobileCls']}/388.</p>
<nav><a href="#findings">Javítások és korlátok</a><a href="#all">Mind a 388 URL</a><a href="#similar">Szakmai átfedések</a></nav></header>
<main><section id="findings"><h2>Mi változott?</h2>
<ul><li>Az alkategóriák keresőgombja megtartja az alkategória-szűrést és a korábban választott megyei paramétert.</li>
<li>Egyetlen szakmaleírás megnyitása célzott adatlekérést használ, nem a teljes 1 849 000 bájtos adatlistát.</li>
<li>A szakmalista magyar adatnézete 309 229 bájt; a Belsőépítész célzott válasza 1 629 bájt.
A régi teljes API-válasz bájtról bájtra változatlan maradt.</li>
<li>A szülőoldalak kapcsolódó alkategória-hivatkozásai a kezdeti HTML-ben is szerepelnek.</li>
<li>Az Építész / Építésztervező, Épületbontás és Generálkivitelezés keresési azonosítóit
az elfogadott katalógushoz igazítottuk. A régi keresőhivatkozások támogatása megmaradt;
a kereső meglévő megnevezéseit és kategóriasorrendjét nem változtattuk meg.</li></ul>
<p>Nem történt kategória-összevonás, átnevezés, átsorolás vagy tartalomtörlés.
A létező URL-ek és teljes leírások megmaradtak. A hasonlóság nem jelent automatikusan duplikátumot.</p>
<h2>A mérési adatok értelmezése</h2>
<p>A böngészős eredmények egyenkénti, egymás utáni laborbetöltések: 1365×900 asztali és 390×844 mobilos nézet,
CPU- és hálózati lassítás nélkül, futáscsoportonként friss böngészőprofillal,
csoporton belül engedélyezett HTTP-gyorsítótárral.
Az egyszerű elmozdulásösszeggel készült első adatokat külön munkamenetablakos CLS-újramérés egészíti ki;
az érvényes LCP- és TTFB-adatokat megtartottuk. A CSV az egyes CLS-mérések saját időpontját is tartalmazza.
Ez nem valódi mobilkészülék, nem terheléses teszt és nem CrUX-mérés. A megosztott futtatókörnyezet
erőforrás-terhelése befolyásolhatja az időket. A javítás előtti adatokat külön kezeltük.
Az API-válaszok fent megadott mérete UTF-8 választestméret, nem a tömörített hálózati forgalom mérése.</p>
<p>A táblázat külön laborfigyelmeztetést mutat 4000 ms feletti LCP vagy 0,25 feletti CLS esetén.
Ez nem látogatói Google/CrUX-minősítés és nem SEO-metaadat-hiba.
A teljes audit nem jelenti azt, hogy minden sebességérték megfelelő.
A CSV „Lab interakció ms” oszlopa a megfigyelt események maximális időtartamát mutatja, nem éles INP-t.</p>
<p>Az LCP és TTFB egysége ezredmásodperc; a CLS egység nélküli. A mérési időablak nem azonos
a betöltési idővel. Az üres cella hiányzó mérést jelent, nem nullát és nem hibamentességet.
Az egyszerű elmozdulásösszeget nem nevezzük szabványos CLS-nek; csak a munkamenetablakos érték szerepel a CLS-oszlopokban.
Az éles, látogatói INP nem áll rendelkezésre; a laborban rögzített kattintási EventTiming-adat
nem helyettesíti. SQL-idő nem következtethető a HTTP-időből, és külön SQL-profilt nem rögzítettünk.
A vizsgált szakmaleírás-adatvégpont fájlból olvas; más oldalelemek adatforrására ebből nem következtetünk.</p>
<p>A kereső főnézetében a ténylegesen kiválasztott szűrőértékeket is összevetettük.
A meglévő külön találati nézet nem minden esetben jelenít meg szűrőmezőket:
ilyenkor az URL szűrését és a kért szakmanevet tartalmazó találatot, illetve a szabályos üres állapotot vizsgáljuk.
A CSV jelzi az igazolás alapját; a nem létező vezérlőt nem tüntetjük fel kiválasztottként.</p>
<p>A rövid egyedi title-ökhöz a meglévő böngészős SEO-vezérlő márkanevet fűzhet; ezt önmagában nem minősítettük hibának.
A nyers és böngészős title egyaránt szerepel a részletekben.
Az ismétlődést a szakmaleírás cikkére vizsgáltuk, nem a minden oldalon közös fejléc, lábléc vagy marketingblokkokra.
A teljes szövegegyezés és a szakmai jelentésbeli átfedés külön ellenőrzés.</p></section>
<section id="all"><h2>Mind a 388 szakmaleírás</h2>
<p>A szakmák nevére kattintva az éles oldal nyílik meg. A részletek alatt az egyedi SEO-adatok és az elvégzett javítás látható.
A CSV-változat tartalmazza az azonosítókat, HTTP-időket, erőforrás-bájtokat és interakciós adatokat is.</p>
<p class="filter"><label for="q">Szűrés névre, szülőkategóriára vagy URL-re</label><br><input id="q" type="search">
<output id="count" aria-live="polite">388 sor</output></p>
<div class="scroll" tabindex="0" aria-label="A 388 URL ellenőrzési táblázata"><table><thead><tr>
<th>Szakma és részletek</th><th>HTTP</th><th>SEO</th><th>Asztali LCP ms</th><th>Asztali CLS</th><th>Asztali TTFB ms</th>
<th>Mobil LCP ms</th><th>Mobil CLS</th><th>Mobil TTFB ms</th><th>Kattintás és kereső</th><th>Eltérés</th>
</tr></thead><tbody id="audit">{''.join(table)}</tbody></table></div></section>
<section id="similar"><h2>Hasonló nevek és szakmai átfedések</h2>
<p>{len(pairs)} áttekintendő kapcsolat. A lista a rokon, de indokoltan különböző szakmákat is megkülönbözteti.
Nem összevonási utasítás; minden változtatás külön tulajdonosi jóváhagyást igényel.</p>
<div class="scroll" tabindex="0"><table><thead><tr><th>Kategória A</th><th>Kategória B</th><th>Értékelés</th><th>Indok</th></tr></thead>
<tbody>{pair_html}</tbody></table></div></section></main>
<footer><p>Forrás: szakmester.hu nyilvános éles katalógusa és oldalai. Jelentéskészítés: {now} (UTC).
Mind a 388 URL szerepel; a lefedettség a fejlécben ellenőrizhető. A hiányzó adatok nem helyettesíthetők mintavétellel.</p></footer>
<script>
document.getElementById('q').addEventListener('input',function(){{
const value=this.value.trim().toLocaleLowerCase('hu');let n=0;
for(const row of document.querySelectorAll('#audit tr')){{row.hidden=!row.dataset.filter.includes(value);if(!row.hidden)n++}}
document.getElementById('count').textContent=n+' / 388 sor';
}});
</script></html>"""
assert len(document.encode()) < 5_242_880
(OUT/"szakmester-teljes-kategoria-audit.html").write_text(document,encoding="utf8")
print(json.dumps(counts,ensure_ascii=False,indent=2))
