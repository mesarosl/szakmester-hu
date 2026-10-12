"""Original AI portraits + official country wordmarks on polo-shirt chests."""
import json
from pathlib import Path
from PIL import Image, ImageOps

root=Path("generated-artifacts/worker-promo")
data=json.loads((root/"worker-promo-ads.json").read_text())
output=root/"images"
output.mkdir(parents=True,exist_ok=True)
logos={}
portraits={}
for record in data["records"]:
    brand=record["domain"].split(".")[0]
    if brand not in logos:
        logo=Image.open(Path("artifacts/szakmester/public/assets/logos")/(brand+"_dark.png")).convert("RGBA")
        logo=logo.crop(logo.getbbox())
        logo.thumbnail((190,64),Image.Resampling.LANCZOS)
        logos[brand]=logo
    key=(brand,record["roleKey"])
    if key not in portraits:
        image=ImageOps.fit(Image.open(root/("base-"+record["roleKey"]+".jpg")).convert("RGBA"),(640,800),Image.Resampling.LANCZOS)
        logo=logos[brand]
        # All source portraits requested a front-facing, unobstructed chest.
        image.alpha_composite(logo,(int(640*.52-logo.width/2),int(800*.51-logo.height/2)))
        portraits[key]=image.convert("RGB")
    path=output/record["imageFile"]
    portraits[key].save(path,"WEBP",quality=84,method=6)
    assert 0<path.stat().st_size<180000, str(path)
print(f'{len(data["records"])} localized 640×800 WebP portraits with official shirt logos, all under 180 kB.')
# Compact diagnostic contact sheet: inspect actual chest placement before release.
sheet=Image.new("RGB",(5*160,2*200),"white")
for index,key in enumerate(sorted(k for k in portraits if k[0]=="szakmester")):
    image=portraits[key].copy()
    image.thumbnail((160,200))
    sheet.paste(image,((index%5)*160,(index//5)*200))
sheet.save(root/"shirt-contact-sheet.jpg",quality=90)
