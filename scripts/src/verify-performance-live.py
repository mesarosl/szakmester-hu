from pathlib import Path
from urllib.request import Request, urlopen
import json, hashlib, time, re, sys

domains = {"szakmester":"szakmester.hu","fachmeister":"fachmeister.eu","mojmajstor":"mojmajstor.eu",
           "werkbijons":"werkbijons.eu","dobrymistrz":"dobrymistrz.pl","masterbun":"masterbun.ro","mastrolavoro":"mastrolavoro.it"}
report = []
for site, domain in ([] if "--timer-only" in sys.argv else domains.items()):
    release = json.loads(Path(f"artifacts/{site}/notes/performance-release.json").read_text())
    record = {"site":site,"protectedUnchanged":release["protectedUnchanged"]}
    if "admin/category-manager/CategoryStore.php" not in release["files"]:
        record["categoryCache"] = "No live controller; no new backend installed"
    else:
        samples = []
        bodies = []
        for _ in range(3):
            request = Request(f"https://www.{domain}/php/category-manager-public.php?feed=1",
                              headers={"User-Agent":"Szakmester-Release-Verification/1.0"})
            start = time.perf_counter()
            with urlopen(request, timeout=40) as response:
                body = response.read()
                data = json.loads(body)
                assert response.status == 200 and data["ok"] is True and len(data["nodes"]) > 0
                samples.append({"httpMs":round((time.perf_counter()-start)*1000,2),
                                "cache":response.headers.get("X-Category-Cache"),"nodes":len(data["nodes"])})
                bodies.append(hashlib.sha256(body).hexdigest())
        assert len(set(bodies)) == 1, "Public feed content changed between reads"
        assert all(s["cache"] == "HIT" for s in samples[1:]), "Cache not reused"
        record["samples"] = samples
    report.append(record)
    print(json.dumps(record))

request = Request("https://www.szakmester.hu/js/job-seeker-tests-ui-v1.js?v=performance-1s-1")
with urlopen(request, timeout=40) as response:
    code = response.read()
    assert code == Path("artifacts/szakmester/public/js/job-seeker-tests-ui-v1.js").read_bytes()
    ticker = re.search(rb"function startTicker\(\)[\s\S]*?\n  \}", code).group(0)
    assert b"}, 1000);" in ticker and b"}, 100);" not in ticker
    assert b"data-quiz-time-gauge" in code
if report:
    Path("artifacts/szakmester/review/performance-https-validation.json").write_text(
        json.dumps({"sites":report,"timerOneSecondVerified":True,"latencyIsMeasuredNotGuaranteed":True},indent=2))
print("PASS: targeted one-second countdown ticker and live source match.")
