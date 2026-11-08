"""Reproducible shirt mockups: small left-chest mark, larger rear mark."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageOps

ROOT = Path(__file__).resolve().parents[2]
FONT = ROOT / "scripts/logo-factory/fonts/Inter-Black.ttf"
SOURCE = ROOT / "generated-artifacts/hu-shop-polos"
DEST = ROOT / "artifacts/szakmester/public/images/webshop"
NAVY = "#142344"
ORANGE = "#ff781c"


def wordmark(width, dark, orange_shirt):
    mark = Image.new("RGBA", (1700, 380))
    draw = ImageDraw.Draw(mark)
    font = ImageFont.truetype(str(FONT), 170)
    color = "#ffffff" if dark else NAVY
    draw.text((12, 0), "SZAK", font=font, fill=color, stroke_width=0)
    split = 12 + draw.textlength("SZAK", font=font)
    draw.text((split, 0), "MESTER", font=font,
              fill=NAVY if orange_shirt else ORANGE)
    end = split + draw.textlength("MESTER", font=font)
    draw.text((end + 10, 5), "®", font=ImageFont.truetype(str(FONT), 58), fill=color)
    draw.text((14, 179), ".HU", font=ImageFont.truetype(str(FONT), 78), fill=color)
    mark = mark.crop(mark.getbbox())
    return mark.resize((width, round(mark.height * width / mark.width)), Image.Resampling.LANCZOS)


def render(style, back):
    source = SOURCE / (f"back-blank-{style}.png" if back else f"original-{style}.png")
    photo = Image.open(source).convert("RGB")
    photo = ImageOps.contain(photo, (1024, 1024), Image.Resampling.LANCZOS)
    canvas = Image.new("RGB", (1024, 1080), "#f8f8f7")
    canvas.paste(photo, ((1024-photo.width)//2, (1024-photo.height)//2))
    for i in range(4):
        col, row = i % 2, i // 2
        mark = wordmark(180 if back else 56, i in (1, 2), i == 3)
        if back:
            x, y = col * 512 + 256 - mark.width // 2, row * 512 + 166
        else:
            x, y = col * 512 + 309, row * 512 + (198 if style == "galleros" else 190)
        canvas.paste(mark, (x, y), mark)
    draw = ImageDraw.Draw(canvas)
    label = "HÁTULNÉZET · NAGYOBB HÁTFELIRAT" if back else "ELÖLNÉZET · KISMÉRETŰ MELLLOGÓ"
    draw.text((512, 1036), label, anchor="mm", fill=NAVY,
              font=ImageFont.truetype(str(FONT), 17))
    draw.text((512, 1061), "TERMÉK-LÁTVÁNYKÉP · A részletek egyeztetendők", anchor="mm",
              fill="#5b626b", font=ImageFont.truetype(str(FONT), 12))
    suffix = "hatulnezet-nagyobb-logo" if back else "negy-szin"
    target = DEST / f"szakmester-magyarorszag-{style}-polo-{suffix}.webp"
    canvas.save(target, "WEBP", quality=87, method=6)
    print(target.relative_to(ROOT), target.stat().st_size)
    return canvas


if __name__ == "__main__":
    DEST.mkdir(parents=True, exist_ok=True)
    for style in ("kereknyaku", "galleros"):
        front, back = render(style, False), render(style, True)
        comparison = Image.new("RGB", (2048, 1080), "#f8f8f7")
        comparison.paste(front, (0, 0))
        comparison.paste(back, (1024, 0))
        comparison.save(SOURCE / f"{style}-elol-hatul.jpg", quality=92)
