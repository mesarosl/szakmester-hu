"""Crop fictional sample portraits without stretching faces."""
from pathlib import Path
from PIL import Image

source = Image.open("attached_assets/generated_images/cv-fictional-portraits.jpg").convert("RGB")
destination = Path("artifacts/szakmester/public/job-seeker-resources/portraits")
destination.mkdir(parents=True, exist_ok=True)
width, height = source.size
for index in range(10):
    column, row = index % 5, index // 5
    x0, x1 = round(column * width / 5), round((column + 1) * width / 5)
    y0 = round(row * height / 2)
    tile = source.crop((x0, y0 + round(height * .015), x1, y0 + round(height * .395)))
    canvas_width = round(tile.height * 92 / 112)
    background = tile.getpixel((2, 2))
    canvas = Image.new("RGB", (canvas_width, tile.height), background)
    canvas.paste(tile, ((canvas_width - tile.width) // 2, 0))
    canvas.save(destination / f"oneletrajz-{index + 1:02}.jpg", quality=94)
print("10 fictional portraits prepared with natural proportions")
