"""Public, read-only HTTPS download verification after the guarded release."""
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from urllib.request import Request, urlopen
import hashlib
import json

base = "https://www.szakmester.hu/"
local = Path("artifacts/szakmester/public")
manifest = json.loads((local / "job-seeker-resources/manifest.json").read_text())
files = ["js/job-seeker-toolkit-v1.js", "css/job-seeker-toolkit-v1.css", "job-seeker-resources/manifest.json"]
for item in manifest["cv"]:
    files.extend(item[field] for field in ["pdf", "preview", "docx", "doc", "rtf", "legacyPdf"])
for letter in manifest["letters"]:
    files.extend(letter[field] for field in ["pdf", "preview"])

def check(name):
    request = Request(base + name + "?cv-release=3", headers={"User-Agent": "Szakmester-Release-Verification/1.0"})
    with urlopen(request, timeout=40) as response:
        actual = response.read()
        assert response.status == 200, name
        mime = response.headers.get("Content-Type", "")
        assert not mime.startswith("text/html"), (name, mime)
        assert hashlib.sha256(actual).digest() == hashlib.sha256((local / name).read_bytes()).digest(), name
        return {"name": name, "status": 200, "bytes": len(actual), "contentType": mime, "sha256Matches": True}

with ThreadPoolExecutor(max_workers=3) as workers:
    results = list(workers.map(check, dict.fromkeys(files)))
with urlopen(Request(base, headers={"User-Agent": "Szakmester-Release-Verification/1.0"}), timeout=40) as response:
    entry = response.read().decode()
    assert any("/js/job-seeker-toolkit-v1.js?v=" + version in entry for version in ["matching-cvs-3", "career-hub-levels-2"])
    assert any("/css/job-seeker-toolkit-v1.css?v=" + version in entry for version in ["matching-cvs-3", "career-hub-levels-2"])
report = Path("artifacts/szakmester/review/professional-cvs-https-check.json")
report.write_text(json.dumps({"site": base, "passed": True, "checkedPublicFiles": len(results), "entryCacheBusting": True, "files": results}, ensure_ascii=False, indent=2))
print(f"HTTPS verified: {len(results)} public files are 200 and byte-identical, including all original PDFs and letters; live entry loads the new version.")
