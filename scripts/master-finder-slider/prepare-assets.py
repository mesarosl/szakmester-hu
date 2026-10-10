"""Optimize new illustrative montages; preserve every depicted work operation."""
from pathlib import Path
from PIL import Image, ImageChops
import json

ROOT = Path(__file__).resolve().parents[2]
SITES = {
    "szakmester": "szakmester-magyarorszag",
    "fachmeister": "fachmeister-deutschland-oesterreich",
    "mojmajstor": "mojmajstor-srbija-hrvatska",
    "masterbun": "masterbun-romania",
    "dobrymistrz": "dobrymistrz-polska",
    "werkbijons": "werkbijons-nederland",
    "mastrolavoro": "mastrolavoro-italia",
}
SCENE_NAMES = {
    "szakmester": ("haz-es-lakas-tiz-gyakori-munka", "autodiagnosztika-szelvedo-karosszeria", "viragbolt-festekbolt-apolas"),
    "fachmeister": ("haus-wohnung-zehn-handwerksarbeiten", "autodiagnose-autoglas-karosserie", "blumenladen-farbenladen-pflege"),
    "mojmajstor": ("kuca-stan-deset-zanatskih-radova", "autodijagnostika-staklo-karoserija", "cvecara-prodavnice-boja-nega"),
    "masterbun": ("casa-locuinta-zece-lucrari", "diagnostic-auto-parbriz-caroserie", "florarie-magazin-vopsele-ingrijire"),
    "dobrymistrz": ("dom-mieszkanie-dziesiec-prac", "diagnostyka-auto-szyby-karoseria", "kwiaciarnia-sklep-farby-opieka"),
    "werkbijons": ("huis-woning-tien-klussen", "autodiagnose-autoruit-carrosserie", "bloemenwinkel-verfwinkel-zorg"),
    "mastrolavoro": ("casa-dieci-lavori", "diagnosi-auto-parabrezza-carrozzeria", "fioraio-colorificio-assistenza"),
}


def prepare():
    optimized = ROOT / "generated-artifacts/master-finder-optimized"
    optimized.mkdir(parents=True, exist_ok=True)
    variants = {}
    for scene in ("home", "auto", "services"):
        image = Image.open(ROOT / f"generated-artifacts/master-finder-sources/{scene}.png").convert("RGB")
        if scene != "home":
            # Trim generated white letterboxing, never a professional or a task.
            difference = ImageChops.difference(image, Image.new("RGB", image.size, (255, 255, 255)))
            visible = difference.convert("L").point(lambda value: 255 if value > 40 else 0).getbbox()
            if visible:
                left, top, right, bottom = visible
                image = image.crop((max(0, left - 3), max(0, top - 3),
                                    min(image.width, right + 3), min(image.height, bottom + 3)))
        for maximum in (640, 1536):
            resized = image.copy()
            resized.thumbnail((maximum, maximum), Image.Resampling.LANCZOS)
            file = optimized / f"{scene}-{maximum}.webp"
            resized.save(file, "WEBP", quality=83, method=6)
            variants[(scene, maximum)] = (file.read_bytes(), resized.size)
    for site, prefix in SITES.items():
        target = ROOT / f"artifacts/{site}/public/images/master-finder-scenes"
        target.mkdir(parents=True, exist_ok=True)
        manifest = {}
        for index, scene in enumerate(("home", "auto", "services")):
            entry = {}
            for maximum, field in ((1536, "image"), (640, "small")):
                file = f"{prefix}-{SCENE_NAMES[site][index]}-{maximum}.webp"
                content, size = variants[(scene, maximum)]
                (target / file).write_bytes(content)
                entry[field] = file
                if field == "image":
                    entry["width"], entry["height"] = size
            manifest[scene] = entry
        (target / "assets.json").write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
        # Remove only this run's temporary generic-named derivatives, not old site content.
        for scene in ("home", "auto", "services"):
            for maximum in (640, 1536):
                for temporary in target.glob(f"*-{scene}-{maximum}.webp"):
                    temporary.unlink()
        print(f"{site}: six optimized WebP images, native filenames, no upscaling")


if __name__ == "__main__":
    prepare()
