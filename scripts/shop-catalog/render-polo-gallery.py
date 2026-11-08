"""Four individually photographed views for each color; never a color collage."""
import json
import runpy
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[2]
SOURCE = ROOT / "generated-artifacts/hu-shop-polos"
OUT = ROOT / "artifacts/szakmester/public/images/webshop/gallery"
wordmark = runpy.run_path(str(ROOT / "scripts/shop-catalog/render-polo-branding.py"))["wordmark"]
FONT = ROOT / "scripts/logo-factory/fonts/Inter-Black.ttf"
COLORS = [("Fehér", "feher"), ("Fekete", "fekete"), ("Sötétkék", "sotetkek"), ("Narancssárga", "narancssarga")]
VIEWS = {"front": "Elölnézet", "side": "Oldalnézet", "back": "Hátulnézet", "detail": "Melllogó részlete"}


def crop_color(path, index):
    image = Image.open(path).convert("RGB").resize((1024, 1024), Image.Resampling.LANCZOS)
    x, y = index % 2 * 512, index // 2 * 512
    return image.crop((x, y, x+512, y+512))


def mark(image, index, view, style):
    overlay = wordmark(180 if view == "back" else 38 if view == "side" else 56, index in (1, 2), index == 3)
    if view == "back":
        at = (256-overlay.width//2, 166)
    elif view == "side":
        overlay = overlay.rotate(-4 if style == "galleros" else 4, Image.Resampling.BICUBIC, expand=True)
        at = (264, 182) if style == "galleros" else (329, 182)
    else:
        at = (309, 198 if style == "galleros" else 190)
    image.paste(overlay, at, overlay)
    return image


if __name__ == "__main__":
    manifest = {}
    for style in ("kereknyaku", "galleros"):
        target = OUT / style
        target.mkdir(parents=True, exist_ok=True)
        images = []
        for i, (color, slug) in enumerate(COLORS):
            front = mark(crop_color(SOURCE / f"original-{style}.png", i), i, "front", style)
            sources = {
                "front": front,
                "side": mark(crop_color(SOURCE / f"side-blank-{style}.png", i), i, "side", style),
                "back": mark(crop_color(SOURCE / f"back-blank-{style}.png", i), i, "back", style),
                "detail": front.crop((184, 126, 416, 358)),
            }
            for view, photo in sources.items():
                canvas = Image.new("RGB", (768, 810), "#f5f5f4")
                canvas.paste(photo.resize((768, 768), Image.Resampling.LANCZOS), (0, 0))
                draw = ImageDraw.Draw(canvas)
                draw.text((384, 790), "TERMÉK-LÁTVÁNYKÉP", anchor="mm", fill="#68717b",
                          font=ImageFont.truetype(str(FONT), 13))
                name = f"{slug}-{view}.webp"
                canvas.save(target / name, "WEBP", quality=88, method=6)
                images.append({"file": f"{style}/{name}", "color": color, "view": view,
                               "alt": f"Szakmester {'galléros' if style == 'galleros' else 'kereknyakú'} póló – {color.lower()} – {VIEWS[view].lower()}"})
        manifest[style] = images
    (SOURCE / "gallery-manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2))
    print("Rendered 32 WebP photos: two shirts, four colors, four different views.")
