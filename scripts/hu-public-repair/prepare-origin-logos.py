"""Compact copies of existing approved logos; no redrawing or brand changes."""
from pathlib import Path
from PIL import Image

root = Path("artifacts/szakmester/public")
target = root / "images/ad-origin"
target.mkdir(parents=True, exist_ok=True)
for brand in ("fachmeister", "masterbun", "dobrymistrz", "werkbijons", "mastrolavoro", "mojmajstor"):
    image = Image.open(root / f"assets/logos/{brand}_dark.png").convert("RGBA")
    image = image.crop(image.getbbox())
    image.thumbnail((256, 40), Image.Resampling.LANCZOS)
    destination = target / f"{brand}-kis-logo.webp"
    image.save(destination, "WEBP", quality=92, method=6)
    print(destination, image.size)
