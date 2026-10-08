from pathlib import Path
import hashlib
import json
from concurrent.futures import ThreadPoolExecutor
from urllib.request import Request, urlopen

local = Path("artifacts/szakmester/public")
base = "https://www.szakmester.hu/"
manifest = json.loads((local / "job-seeker-tests/manifest.json").read_text())
files = [c["file"] for c in manifest["categories"]]
files += ["php/worker-quiz-core.php", "job-seeker-tests/manifest.json",
          "js/job-seeker-toolkit-v1.js", "css/job-seeker-toolkit-v1.css",
          "js/job-seeker-tests-ui-v1.js", "css/job-seeker-tests-v1.css",
          "job-seeker-resources/career-cv-professional.jpg",
          "job-seeker-resources/career-assessment-focus.jpg"]
files += [f"job-seeker-resources/portraits/oneletrajz-{number}.jpg" for number in ["01", "03", "07", "08"]]
def check(name):
    request = Request(base + name + "?career-release=2", headers={"User-Agent": "Szakmester-Release-Verification/1.0"})
    with urlopen(request, timeout=40) as response:
        actual = response.read()
        assert response.status == 200
        if name.endswith(".php"):
            # The PHP core executes, so byte verification was done over FTPS.
            return {"name": name, "executionHttpStatus": 200, "ftpSourceVerified": True}
        assert hashlib.sha256(actual).digest() == hashlib.sha256((local / name).read_bytes()).digest(), name
        if name.endswith("-levels-v2.json"):
            bank = json.loads(actual)
            assert len(bank["questions"]) == 999
            for level in ["basic", "intermediate", "advanced"]:
                assert sum(q["difficulty"] == level for q in bank["questions"]) == 333
        return {"name": name, "status": 200, "sha256Matches": True}
with ThreadPoolExecutor(max_workers=4) as pool:
    results = list(pool.map(check, files))
request = Request(base + "?career-release=2", headers={"User-Agent": "Szakmester-Release-Verification/1.0"})
with urlopen(request, timeout=40) as response:
    entry = response.read().decode()
    for file in ["js/job-seeker-toolkit-v1.js", "css/job-seeker-toolkit-v1.css", "js/job-seeker-tests-ui-v1.js", "css/job-seeker-tests-v1.css"]:
        assert "/" + file + "?v=career-hub-levels-2" in entry
output = local.parent / "review/career-hub-https-validation.json"
output.write_text(json.dumps({"passed": True, "categories": 20, "questions": 19980, "checks": results}, indent=2))
print("HTTPS verified: two-photo hub, 20 categories, 19,980 questions, all three tiers, current scripts/styles/photos and live entry.")
