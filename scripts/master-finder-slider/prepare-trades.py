"""Prepare the approved 3x8 finder illustration selection; never change taxonomy."""
import json
import re
import unicodedata
from urllib.request import urlopen
from pathlib import Path
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[2]
SITES = [
    ("szakmester", "hu"), ("fachmeister", "de"),
    ("mojmajstor", "srLatn"), ("masterbun", "ro"),
    ("dobrymistrz", "pl"), ("werkbijons", "nl"),
]
# Source slugs are identifiers in the owner's approved central catalogue.
# Three illustrative services intentionally link to their broader existing parent.
TRADES = {
    "home": [
        ("electrician", "villanyszerelo-szakemberek", "Villanyszerelő"),
        ("plumber", "viz-gaz-futes-szerelo-szakemberek", "Víz-, gáz-, fűtésszerelő"),
        ("painter", "festo-mazolo-tapetazo", "Festő"),
        ("tiler", "burkolo-es-csempezo", "Burkoló"),
        ("mason", "komuves", "Kőműves"),
        ("carpenter", "asztalos-beepitett-butor", "Asztalos"),
        ("air-conditioning", "klimaszereles-es-legtechnika", "Klímaszerelő"),
        ("roofer", "tetofedo", "Tetőfedő"),
    ],
    "auto": [
        ("auto-mechanic", "autoszerelo", "Autószerelő"),
        ("tyre-technician", "gumiszerelo", "Gumiszerelő"),
        ("car-painter", "autofenyezo", "Autófényező"),
        ("car-polishing", "autokozmetika-es-automoso", "Autópolírozás"),
        ("exhaust-repair", "autoszerelo", "Kipufogójavítás"),
        ("bodywork", "karosszerialakatos", "Karosszérialakatos"),
        ("auto-electrician", "autovillamossagi-szerelo", "Autóvillamossági szakember"),
        ("windscreen", "autouveg-es-szelvedojavito", "Autóüveg-javító"),
    ],
    "services": [
        ("nurse", "gondozo-es-apolo", "Ápoló"),
        ("accountant", "konyvelo-es-adotanacsado", "Könyvelő"),
        ("babysitter", "babysitter-es-gyermekfelugyelet", "Bébiszitter"),
        ("dog-sitter", "allatsetaltato-es-allatszitter", "Kutyaszitter"),
        ("paint-shop", "kisuzlet-es-kiskereskedelem", "Festékbolt"),
        ("florist", "viragkoto-es-viraguzlet", "Virágbolt"),
        ("hairdresser", "fodrasz-hajvagas-barber-shop", "Fodrász"),
        ("manicurist", "kormos-es-manikuros", "Körmös"),
    ],
}
SPECIAL_LABELS = {
    "de": ["Autopolitur", "Auspuffreparatur", "Farbengeschäft"],
    "ro": ["Polish auto", "Reparații evacuare", "Magazin de vopsele"],
    "pl": ["Polerowanie samochodu", "Naprawa układu wydechowego", "Sklep z farbami"],
    "nl": ["Auto polijsten", "Uitlaatreparatie", "Verfwinkel"],
    "srLatn": ["Poliranje automobila", "Popravka auspuha", "Prodavnica boja"],
    "srCyrl": ["Полирање аутомобила", "Поправка ауспуха", "Продавница боја"],
    "hr": ["Poliranje automobila", "Popravak ispuha", "Trgovina bojama"],
}
SPECIAL_KEYS = ["car-polishing", "exhaust-repair", "paint-shop"]
REUSED = set()
FRESH_KEYS = {"painter", "tiler", "auto-mechanic", "tyre-technician", "babysitter", "dog-sitter"}
FINDER_SUFFIX = {
    "hu": "mester-kereso", "de": "fachkraefte-suche", "ro": "cautare-mesteri",
    "pl": "wyszukiwarka-fachowcow", "nl": "vakmensen-zoeken",
    "srLatn": "pretraga-majstora", "srCyrl": "pretraga-majstora", "hr": "trazenje-majstora",
}
with urlopen("https://www.szakmester.hu/data/categories.json", timeout=30) as response:
    central = json.load(response)
by_slug = {row["slug"]: row for row in central if row.get("isActive", True)}


def slug(text):
    cyr = dict(zip(
        "абвгдђежзијклљмнњопрстћуфхцчџш",
        ["a", "b", "v", "g", "d", "dj", "e", "z", "z", "i", "j", "k", "l", "lj",
         "m", "n", "nj", "o", "p", "r", "s", "t", "c", "u", "f", "h", "c", "c", "dz", "s"],
    ))
    text = "".join(cyr.get(c, c) for c in text.lower()).replace("ł", "l").replace("đ", "dj").replace("ß", "ss")
    text = unicodedata.normalize("NFD", text)
    text = "".join(c for c in text if not unicodedata.combining(c))
    return re.sub(r"[^a-z0-9]+", "-", text).strip("-")


def sources(site, locale, region=None):
    public = ROOT / "artifacts" / site / "public"
    if locale == "hu":
        return {str(row["id"]): {"name": row["name"],
                "href": "/szakember-kategoria-mester-kategoriak-mestersegek-leirasai/" + row["slug"]}
                for row in central}
    if site in ("fachmeister", "mojmajstor"):
        region = region or {"de": "at", "srLatn": "rs-lat", "srCyrl": "rs-cyr", "hr": "hr"}[locale]
        config = json.loads((public / "data/map-finder-config.json").read_text())
        names = config["variants"][region]["categories"]
        seo = json.loads((public / "php/country-category-seo-manifest.json").read_text())
        routes = [v["variants"][region] for v in seo["routes"].values() if region in v["variants"]]
        result = {}
        for row in names:
            match = next((v for v in routes if v.get("itemName") == row["name"]
                          and v.get("canonicalPath") == v.get("parentPath")), None)
            if match:
                result[str(row["id"])] = {"name": row["name"], "href": match["canonicalPath"]}
        return result
    catalog = json.loads((ROOT / "artifacts" / site / "src/data" / ("category-catalog." + locale + ".json")).read_text())
    base = {"ro": "/categorii/", "pl": "/kategorie/", "nl": "/categorieen/"}[locale]
    published = None
    route_file = public / "public-route-manifest.json"
    if route_file.exists():
        published = set(json.loads(route_file.read_text())["routes"])
    result = {}
    for row in catalog["parents"]:
        href = base + row.get("urlSlug", slug(row["name"]))
        if published is not None and href not in published:
            continue
        result[str(row["id"])] = {"name": row["name"], "href": href}
    return result


def create_groups(site, locale, metadata, public, region=None, image_groups=None):
    targets = sources(site, locale, region)
    result = {}
    folder = public / "images/master-finder-scenes"
    for group, trades in TRADES.items():
        result[group] = []
        for key, source_slug, label_hu in trades:
            category = by_slug[source_slug]
            target = targets.get(str(category["id"]))
            if not target:
                raise ValueError(f"Missing existing localized route: {site}/{locale}/{category['id']} ({source_slug})")
            label = label_hu if locale == "hu" else target["name"]
            if locale != "hu" and key in SPECIAL_KEYS:
                label = SPECIAL_LABELS[locale][SPECIAL_KEYS.index(key)]
            if image_groups is not None:
                files = {field: image_groups[group][len(result[group])][field] for field in ("image", "small")}
                result[group].append({"key": key, "label": label, **files, "href": target["href"]})
                continue
            image_folder = ROOT / "generated-artifacts" / ("category-eight-scenes" if key in REUSED else "finder-trade-scenes")
            source = image_folder / (key + ("-wide.png" if key in REUSED else ".png"))
            image = Image.open(source).convert("RGB")
            stem = f"{metadata['brand']}-{metadata['country']}-{slug(label)}"
            if key in FRESH_KEYS:
                stem += "-" + FINDER_SUFFIX[locale]
            files = {}
            for width, name in [(1024, "image"), (320, "small")]:
                actual = min(width, image.width)
                resized = image.resize((actual, round(image.height * actual / image.width)), Image.Resampling.LANCZOS)
                file = f"{stem}-{width}.webp"
                output = folder / file
                if not output.exists() or output.stat().st_mtime < source.stat().st_mtime:
                    resized.save(output, "WEBP", quality=80 if name == "image" else 74, method=6)
                files[name] = file
            result[group].append({"key": key, "label": label, **files, "href": target["href"]})
    return result


def main():
    for site, locale in SITES:
        public = ROOT / "artifacts" / site / "public"
        registry = json.loads((public / "images/category-scenes/assets.json").read_text())
        manifest_file = public / "images/master-finder-scenes/assets.json"
        manifest = json.loads(manifest_file.read_text())
        metadata = registry.get(locale, next(iter(registry.values())))
        manifest["trades"] = create_groups(site, locale, metadata, public)
        if site == "fachmeister":
            manifest["tradesByRegion"] = {
                code: create_groups(site, locale, metadata, public, region=code, image_groups=manifest["trades"])
                for code in ("at", "de")
            }
        if site == "mojmajstor":
            manifest["tradesByLanguage"] = {
                code: create_groups(site, code, registry.get(code, metadata), public)
                for code in ("srLatn", "srCyrl", "hr")
            }
            manifest["tradesByRegion"] = {
                region: create_groups(site, language, metadata, public, region=region,
                    image_groups=manifest["tradesByLanguage"][language])
                for region, language in [
                    ("rs-lat", "srLatn"), ("rs-cyr", "srCyrl"), ("hr", "hr"),
                    ("ba", "srLatn"), ("si", "srLatn"), ("me", "srLatn"), ("mk", "srCyrl"),
                ]
            }
        manifest["rotationSeconds"] = {"trade": 5, "group": 40}
        sets = [manifest["trades"], *manifest.get("tradesByLanguage", {}).values()]
        manifest["freshAssets"] = sorted({
            row[field] for groups in sets for rows in groups.values() for row in rows
            if row["key"] in FRESH_KEYS for field in ("image", "small")
        })
        manifest_file.write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n")
        print(f"{site}: 3x8 optimized images and existing native routes")
    sheet = Image.new("RGB", (1200, 3 * 2 * 175), "white")
    draw = ImageDraw.Draw(sheet)
    manifest = json.loads((ROOT / "artifacts/szakmester/public/images/master-finder-scenes/assets.json").read_text())
    previews = {r["key"]: r["small"] for rows in manifest["trades"].values() for r in rows}
    for group_index, trades in enumerate(TRADES.values()):
        for i, (key, _, label) in enumerate(trades):
            source = ROOT / "artifacts/szakmester/public/images/master-finder-scenes" / previews[key]
            img = Image.open(source).convert("RGB")
            img.thumbnail((296, 144))
            x, y = (i % 4) * 300, (group_index * 2 + i // 4) * 175
            sheet.paste(img, (x, y))
            draw.text((x + 5, y + 146), key, fill="black")
    sheet.save(ROOT / "generated-artifacts/finder-trade-scenes/contact-sheet.jpg", quality=85)


if __name__ == "__main__":
    main()
