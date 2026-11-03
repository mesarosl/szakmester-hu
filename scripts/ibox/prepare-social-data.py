"""Prepare small, licensed, local lookup tables; no visitor geocoding API."""
import gzip
import io
import json
import unicodedata
import urllib.request
import zipfile
from pathlib import Path

OUT = Path("artifacts/szakmester/public/data")


def download(url):
    req = urllib.request.Request(url, headers={"User-Agent": "Szakmester.hu data preparation"})
    with urllib.request.urlopen(req, timeout=90) as response:
        return response.read()


def normalize(value):
    return "".join(c for c in unicodedata.normalize("NFD", value.lower()) if not unicodedata.combining(c))


places = {}
for archive in ["cities15000", "HU"]:
    data = zipfile.ZipFile(io.BytesIO(download(f"https://download.geonames.org/export/dump/{archive}.zip")))
    for line in data.read(archive + ".txt").decode("utf-8").splitlines():
        p = line.split("\t")
        if p[6] != "P" or p[7] not in {"PPL", "PPLA", "PPLA2", "PPLA3", "PPLA4", "PPLC"}:
            continue
        places[p[0]] = [p[1], p[8], round(float(p[4]), 4), round(float(p[5]), 4), int(p[14] or 0), p[17]]
assert len(places) > 20000
OUT.mkdir(parents=True, exist_ok=True)
encoded = json.dumps(list(places.values()), ensure_ascii=False, separators=(",", ":")).encode()
(OUT / "ibox-places.json.gz").write_bytes(gzip.compress(encoded, mtime=0))

repo = "https://raw.githubusercontent.com/nevadavid/nevnap/master/"
namedays = json.loads(download(repo + "src/namedays.json"))
assert len(namedays) == 12 and len(namedays[1]) == 28
assert "Győző" in namedays[10][2]
(OUT / "ibox-namedays.json").write_text(json.dumps(namedays, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
license_text = download(repo + "LICENSE").decode()
(OUT / "ibox-social-data-LICENSE.txt").write_text(
    "Local settlement lookup: GeoNames, https://www.geonames.org/\n"
    "Source: HU.zip and cities15000.zip, https://download.geonames.org/export/dump/\n"
    "Modified: only settlement names, countries, approximate city centres, populations and time zones retained.\n"
    "License: Creative Commons Attribution 4.0, https://creativecommons.org/licenses/by/4.0/\n\n"
    "Hungarian name days: https://github.com/nevadavid/nevnap (unmodified calendar data)\n" + license_text,
    encoding="utf-8",
)
print(f"Prepared {len(places)} settlements ({len(gzip.compress(encoded))} compressed bytes), 365 name-day entries (leap-day adjustment in PHP).")
