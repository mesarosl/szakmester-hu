"""Build web-sized, descriptively named country category photos from clean originals."""
import json
from pathlib import Path
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[2]
SOURCE = ROOT / "generated-artifacts/category-slider"
LOGOS = ROOT / "artifacts/szakmester/public/assets/logos"
# These are public category illustrations, not account/location upload metadata.
MARKETS = [
    ("szakmester", ["hu"], "szakmester", "magyarorszag",
     ["haz-es-lakas-mesterei", "autoszerelo-gumis-karosszerias", "korrepetitor-bebiszitter-kutyaszitter"]),
    ("fachmeister", ["de"], "fachmeister", "deutschland-oesterreich",
     ["haus-und-wohnung-handwerker", "mechaniker-reifen-karosserie", "nachhilfe-babysitter-hundesitter"]),
    ("masterbun", ["ro"], "masterbun", "romania",
     ["casa-si-locuinta-mesteri", "mecanic-vulcanizator-tinichigiu-auto", "meditator-bona-ingrijitor-caini"]),
    ("dobrymistrz", ["pl"], "dobrymistrz", "polska",
     ["dom-i-mieszkanie-fachowcy", "mechanik-wulkanizator-blacharz", "korepetytor-opiekunka-opiekun-psow"]),
    ("werkbijons", ["nl"], "werkbijons", "nederland",
     ["huis-en-woning-vakmensen", "monteur-banden-schadeherstel", "bijlesdocent-oppas-hondenoppas"]),
    ("mastrolavoro", ["it"], "mastrolavoro", "italia",
     ["casa-e-abitazione-artigiani", "meccanico-gommista-carrozziere", "tutor-babysitter-dog-sitter"]),
    ("mojmajstor", ["srLatn", "srCyrl"], "mojmajstor", "srbija",
     ["kuca-i-stan-majstori", "automehanicar-vulkanizer-autolimar", "instruktor-bebisiter-cuvar-pasa"]),
    ("mojmajstor", ["hr"], "mojmajstor", "hrvatska",
     ["kuca-i-stan-majstori", "automehanicar-vulkanizer-autolimar", "instruktor-dadilja-cuvar-pasa"]),
]


def build():
    manifests = {}
    for directory, languages, brand, country, topics in MARKETS:
        public = ROOT / f"artifacts/{directory}/public/images/category-scenes"
        public.mkdir(parents=True, exist_ok=True)
        logo_path = LOGOS / (f"{brand}_dark.png" if brand != "szakmester"
                             else "szakmester_footer_approved.png")
        logo = Image.open(logo_path).convert("RGBA")
        logo = logo.crop(logo.getchannel("A").getbbox())
        logo.thumbnail((220, 60), Image.Resampling.LANCZOS)
        logo_name = f"{brand}-{country}-logo.webp"
        logo.save(public / logo_name, lossless=True, method=6)
        scenes = []
        for scene, topic in zip(("house", "auto", "other"), topics):
            original = Image.open(SOURCE / f"{scene}.jpg").convert("RGB")
            # Never enlarge an original: maximum delivery width is 1024px.
            original.thumbnail((1024, 1024), Image.Resampling.LANCZOS)
            stem = f"{brand}-{country}-{topic}"
            branded = original.convert("RGBA")
            x, y = branded.width - logo.width - 24, 18
            backdrop = Image.new("RGBA", branded.size)
            ImageDraw.Draw(backdrop).rounded_rectangle(
                (x-8, y-6, x+logo.width+8, y+logo.height+6),
                radius=4, fill=(8, 19, 42, 185))
            branded.alpha_composite(backdrop)
            branded.alpha_composite(logo, (x, y))
            preview = {"hu": "valaszto", "de": "auswahl", "ro": "previzualizare",
                       "pl": "podglad", "nl": "overzicht", "it": "anteprima",
                       "srLatn": "prikaz", "hr": "prikaz"}[languages[0]]
            row = {"image": f"{stem}-1024.webp", "small": f"{stem}-640.webp",
                   "thumbnail": f"{stem}-{preview}-640.webp"}
            for width, field in ((1024, "image"), (640, "small"), (640, "thumbnail")):
                # Selector photographs are cropped in the UI; their own logo
                # overlay keeps the whole wordmark visible in every viewport.
                photo = original if field == "thumbnail" else branded.convert("RGB")
                photo.copy().resize((width, width), Image.Resampling.LANCZOS).save(
                    public / row[field], quality=82, method=6)
            scenes.append(row)
        entry = {"brand": brand, "country": country, "logo": logo_name, "scenes": scenes}
        for language in languages:
            manifests.setdefault(directory, {})[language] = entry
        print(f"{brand}/{country}: straight corner logo, clean clothing; WebP 640/1024")
    for directory, manifest in manifests.items():
        path = ROOT / f"artifacts/{directory}/public/images/category-scenes/assets.json"
        path.write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n")
        if directory == "szakmester":
            source_manifest = ROOT / "artifacts/szakmester/src/components/categories/CategorySceneAssets.json"
            source_manifest.write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n")


if __name__ == "__main__":
    build()
