#!/usr/bin/env python3
"""A bounded, low-memory watcher. It does not drive another browser."""
import json
import pathlib
import subprocess
import sys
import time

root = pathlib.Path("generated-artifacts/szakmester-category-full-audit")
started = time.monotonic()
prior = None
metrics_announced = False
limit_minutes = float(sys.argv[1]) if len(sys.argv) > 1 else 180
if not 0 < limit_minutes <= 180:
    raise ValueError("The watch limit must be between 0 and 180 minutes")


def rows(name):
    path = root / name
    if not path.exists():
        return []
    result = []
    for line in path.read_text().splitlines():
        try:
            result.append(json.loads(line))
        except json.JSONDecodeError:
            pass  # Ignore only a concurrent, unfinished trailing record.
    return result


while time.monotonic() - started < limit_minutes * 60:
    metrics = {}
    for row in rows("browser-audit-after.jsonl"):
        metrics[(row.get("href"),row.get("viewport"))] = row
    functions = {row.get("key"):row for row in rows("browser-functional-after.jsonl")}
    cls_keys = {key for key,row in metrics.items() if row.get("success") and row.get("data",{}).get("clsMethod")=="max-session-window"}
    for row in rows("browser-cls-after.jsonl"):
        if row.get("success") and row.get("layoutShiftObserverSupported"):
            cls_keys.add((row.get("href"),row.get("viewport")))
    desktop = sum(v.get("success",False) for (u,w),v in metrics.items() if w=="desktop")
    mobile = sum(v.get("success",False) for (u,w),v in metrics.items() if w=="mobile")
    state = (len(metrics), desktop, mobile, len(functions), sum(bool(v.get("ok")) for v in functions.values()), len(cls_keys))
    if state != prior:
        print(json.dumps(dict(zip(["metricRows","desktopPassed","mobilePassed","functionalRows","functionalPassed","officialCLSRows"],state))),flush=True)
        subprocess.run([sys.executable,"scripts/hu-public-repair/category-audit-report.py"],stdout=subprocess.DEVNULL,check=True)
        prior = state
    if len(metrics)>=776 and not metrics_announced:
        print("METRICS_ROWS_CAPTURED",flush=True)
        metrics_announced = True
    if len(metrics)>=776 and len(functions)>=388 and len(cls_keys)>=776:
        print("ALL_ROWS_CAPTURED_REVIEW_REQUIRED",flush=True)
        sys.exit(0)
    time.sleep(60)
print("WATCH_LIMIT_REACHED_REVIEW_PARTIAL_COVERAGE",flush=True)
sys.exit(2)
