"""Optimize the five approved job-board illustrations without changing shared heroes."""
import json
from pathlib import Path
from PIL import Image

SITES = {
    "szakmester": ("hu", ["feladat-bemutatasa", "adatok-megadasa", "helyi-mesterek", "ajanlatok-atnezese", "megallapodas"]),
    "fachmeister": ("de", ["aufgabe-fotografieren", "auftrag-beschreiben", "lokale-handwerker", "angebote-vergleichen", "vereinbarung"]),
    "mojmajstor": ("sr-Latn", ["opis-posla", "podaci-o-poslu", "lokalni-majstori", "pregled-ponuda", "dogovor"]),
    "masterbun": ("ro", ["prezentarea-lucrarii", "detaliile-lucrarii", "mesteri-locali", "compararea-ofertelor", "acord"]),
    "dobrymistrz": ("pl", ["opis-zadania", "szczegoly-zlecenia", "lokalni-fachowcy", "porownanie-ofert", "uzgodnienie"]),
    "werkbijons": ("nl", ["klus-tonen", "klusgegevens", "lokale-vakmensen", "offertes-vergelijken", "afspraak"]),
}
ALTS = {
    "hu": ["A megrendelő lefotózza a javítandó fürdőszobai burkolatot", "A megrendelő telefonon megadja a munka adatait", "Egy helyi mester telefonján megnézi a munkakérést", "A megrendelő laptopon összehasonlítja az ajánlatokat", "A megrendelő és a kiválasztott mester kézfogással egyeztet"],
    "de": ["Eine Auftraggeberin fotografiert die beschädigten Badfliesen", "Die Auftraggeberin trägt die Auftragsdaten am Smartphone ein", "Ein Handwerker aus der Nähe sieht die Anfrage auf seinem Smartphone", "Die Auftraggeberin vergleicht Angebote am Laptop", "Die Auftraggeberin und der ausgewählte Handwerker begrüßen sich mit Handschlag"],
    "ro": ["Clienta fotografiază placarea deteriorată din baie", "Clienta introduce detaliile lucrării pe telefon", "Un meșter local vede solicitarea pe telefon", "Clienta compară ofertele pe laptop", "Clienta și meșterul ales discută și își strâng mâna"],
    "pl": ["Zleceniodawczyni fotografuje uszkodzone płytki w łazience", "Zleceniodawczyni wpisuje szczegóły pracy na telefonie", "Lokalny fachowiec ogląda zapytanie na telefonie", "Zleceniodawczyni porównuje oferty na laptopie", "Zleceniodawczyni i wybrany fachowiec witają się uściskiem dłoni"],
    "nl": ["Een opdrachtgever fotografeert beschadigde badkamertegels", "De opdrachtgever voert de klusgegevens op haar telefoon in", "Een lokale vakman bekijkt de aanvraag op zijn telefoon", "De opdrachtgever vergelijkt offertes op een laptop", "De opdrachtgever en de gekozen vakman begroeten elkaar met een handdruk"],
    "sr-Latn": ["Naručiteljka fotografiše oštećene pločice u kupatilu", "Naručiteljka unosi podatke o poslu na telefonu", "Lokalni majstor gleda zahtev na telefonu", "Naručiteljka upoređuje ponude na laptopu", "Naručiteljka i izabrani majstor dogovaraju posao uz rukovanje"],
    "sr-Cyrl": ["Наручитељка фотографише оштећене плочице у купатилу", "Наручитељка уноси податке о послу на телефону", "Локални мајстор гледа захтев на телефону", "Наручитељка упоређује понуде на лаптопу", "Наручитељка и изабрани мајстор договарају посао уз руковање"],
}

all_markets = {}
for site, (locale, slugs) in SITES.items():
    public = Path("artifacts") / site / "public"
    registry = json.loads((public / "images/category-scenes/assets.json").read_text())
    metadata = next(iter(registry.values()))
    folder = public / "images/job-board-scenes"
    folder.mkdir(parents=True, exist_ok=True)
    scenes = []
    for i, slug in enumerate(slugs):
        source = Image.open(f"generated-artifacts/job-board-five-scenes/scene-{i + 1}.png").convert("RGB")
        market_name = {"hu": "munkaborze", "de": "arbeitsboerse", "sr-Latn": "berza-poslova", "ro": "bursa-lucrari", "pl": "gielda-zlecen", "nl": "klussenmarkt"}[locale]
        stem = f"{metadata['brand']}-{metadata['country']}-{market_name}-{i + 1:02d}-{slug}"
        files = {}
        for width in (1024, 640):
            target_width = min(width, source.width)
            size = (target_width, round(source.height * target_width / source.width))
            resized = source.resize(size, Image.Resampling.LANCZOS) if size != source.size else source
            name = f"{stem}-{width}.webp"
            resized.save(folder / name, "WEBP", quality=84, method=6)
            files[width] = f"job-board-scenes/{name}"
        scenes.append({"file": files[1024], "small": files[640], "alt": ALTS[locale][i]})
    manifest = {"brand": metadata["brand"], "country": metadata["country"], "scenes": scenes}
    (folder / "assets.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n")
    all_markets[locale] = scenes
    if locale == "sr-Latn":
        all_markets["sr-Cyrl"] = [dict(scene, alt=ALTS["sr-Cyrl"][i]) for i, scene in enumerate(scenes)]
    print(f"{site}: five separate scenes, ten optimized WebP variants")

# The React component supports all currently active markets.
destination = Path("artifacts/szakmester/src/components/munkaborze/JobBoardSceneAssets.json")
destination.write_text(json.dumps(all_markets, ensure_ascii=False, indent=2) + "\n")
