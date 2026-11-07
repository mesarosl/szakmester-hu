#!/usr/bin/env python3
"""Preserve valid load timings while replacing legacy shift sums with verified CLS."""
import json
import math
from pathlib import Path
from urllib.parse import urlsplit

ROOT = Path("generated-artifacts/szakmester-category-full-audit")


def records(name):
    return [json.loads(s) for s in (ROOT / name).read_text().splitlines() if s]


def key(row):
    return (urlsplit(row["href"]).path.rstrip("/"), row["viewport"])


def maximum_session(entries):
    score = current = 0
    first = last = None
    for entry in sorted(entries, key=lambda e: e["startTime"]):
        if entry.get("hadRecentInput"):
            continue
        t, value = entry["startTime"], entry["value"]
        if last is not None and t-last < 1000 and t-first < 5000:
            current += value
        else:
            first, current = t, value
        last = t
        score = max(score, current)
    return score


latest = {key(r): r for r in records("browser-audit-after.jsonl")}
recovery = {key(r): r for r in records("browser-cls-after.jsonl") if r.get("success")}
merged = []
for k, original in latest.items():
    if not original.get("success"):
        raise RuntimeError(f"Unsuccessful final load: {k}")
    row = dict(original)
    data = dict(original["data"])
    correction = recovery.get(k) if data.get("clsMethod") != "max-session-window" else None
    if correction:
        if not correction.get("layoutShiftObserverSupported") or urlsplit(correction["actualURL"]).path.rstrip("/") != k[0]:
            raise RuntimeError(f"Invalid recovery identity: {k}")
        data["legacyClsSum"] = data.get("cls")
        data["cls"] = correction["officialMaxSessionCLS"]
        data["clsMethod"] = "max-session-window"
        data["layoutShiftEntries"] = correction["layoutShiftEntries"]
        data["clsWindows"] = correction["windows"]
        data["layoutShiftObserverSupported"] = True
        data["layoutShiftObservationMs"] = correction["observationMs"]
    score = data.get("cls")
    if data.get("clsMethod") != "max-session-window" or not isinstance(score, (int,float)) or not math.isfinite(score):
        raise RuntimeError(f"No verified official CLS: {k}")
    if not math.isclose(score, maximum_session(data["layoutShiftEntries"]), rel_tol=1e-9, abs_tol=1e-10):
        raise RuntimeError(f"CLS disagrees with raw layout-shift entries: {k}")
    row["data"] = data
    row["metricProvenance"] = {
        "lcpAndTtfb": {"file":"browser-audit-after.jsonl", "measuredAt": original["measuredAt"]},
        "cls": {"file":"browser-cls-after.jsonl" if correction else "browser-audit-after.jsonl",
                "measuredAt": (correction or original)["measuredAt"],
                "method":"max-session-window", "rawEntriesRecomputed":True},
    }
    merged.append(row)
if len(merged) != 776 or any(sum(r["viewport"] == v for r in merged) != 388 for v in ("desktop","mobile")):
    raise RuntimeError("Expected exactly 388 desktop and 388 mobile rows")
target = ROOT / "browser-vitals-final.jsonl"
target.write_text("".join(json.dumps(r, ensure_ascii=False)+"\n" for r in merged))
print(f"PASS {len(merged)} official CLS values recomputed from raw entries; valid LCP/TTFB retained: {target}")
