#!/usr/bin/env python3
"""An honest before/after lab report; incomplete runs remain visibly incomplete."""
import csv
import html
import json
import math
import statistics
from pathlib import Path

ROOT = Path("generated-artifacts/szakmester-cls-repair")
BASE = Path("generated-artifacts/szakmester-category-full-audit/browser-vitals-final.jsonl")


def read(path):
    return [json.loads(line) for line in path.read_text().splitlines() if line.strip()]


def identity(row):
    return row["href"], row["viewport"]


def cls(entries):
    best = current = 0.0
    first = last = None
    for entry in sorted(entries, key=lambda e: e["startTime"]):
        if entry.get("hadRecentInput"):
            continue
        t = entry["startTime"]
        if last is None or t - last >= 1000 or t - first >= 5000:
            first, current = t, 0.0
        current += entry["value"]
        last = t
        best = max(best, current)
    return best


before = {identity(row): row for row in read(BASE)}
after = {identity(row): row for row in read(ROOT / "full-after.jsonl")}
assert len(before) == 776
for key, row in after.items():
    assert key in before
    if row.get("success"):
        assert math.isclose(row["cls"], cls(row["entries"]), abs_tol=1e-10)
        assert row["clsMethod"] == "max-session-window"

complete = len(after) == 776 and all(row.get("success") for row in after.values())
summary = {"expected": 776, "captured": len(after), "passed": sum(bool(r.get("success")) for r in after.values()), "complete": complete}
for viewport in ("desktop", "mobile"):
    rows = [r for (_, v), r in after.items() if v == viewport and r.get("success")]
    prior = [before[identity(r)]["data"]["cls"] for r in rows]
    current = [r["cls"] for r in rows]
    summary[viewport] = {
        "rows": len(rows),
        "medianBefore": statistics.median(prior) if prior else None,
        "medianAfter": statistics.median(current) if current else None,
        "goodBefore": sum(x <= .1 for x in prior),
        "goodAfter": sum(x <= .1 for x in current),
        "poorBefore": sum(x > .25 for x in prior),
        "poorAfter": sum(x > .25 for x in current),
    }

records = []
for href in sorted({k[0] for k in before}):
    source = before[(href, "desktop")]
    record = {"Oldal": source["data"]["h1"][0], "URL": href}
    for viewport, label in (("desktop", "Asztali"), ("mobile", "Mobil")):
        original, final = before[(href, viewport)], after.get((href, viewport))
        record[label + " CLS előtte"] = original["data"]["cls"]
        record[label + " CLS utána"] = final["cls"] if final and final.get("success") else ""
        record[label + " állapot"] = "Ellenőrizve" if final and final.get("success") else final.get("failure", "Még nincs mérés") if final else "Még nincs mérés"
        record[label + " LCP utána ms"] = final.get("lcp", "") if final and final.get("success") else ""
        record[label + " megfigyelés ms"] = final.get("observationMs", "") if final else ""
        record[label + " mérés ideje"] = final.get("measuredAt", "") if final else ""
    records.append(record)

with (ROOT / "szakmester-cls-elotte-utana.csv").open("w", encoding="utf-8-sig", newline="") as stream:
    writer = csv.DictWriter(stream, fieldnames=list(records[0]), delimiter=";")
    writer.writeheader()
    writer.writerows(records)

escape = lambda v: html.escape(str(v), quote=True)
fmt = lambda v: f"{v:.4f}" if isinstance(v, float) else escape(v)
cards = []
for viewport, label in (("desktop", "Asztali nézet"), ("mobile", "Mobilnézet")):
    s = summary[viewport]
    cards.append(f'<section><h2>{label}</h2><p>Mérések: {s["rows"]}/388</p><p>CLS-medián: <strong>{fmt(s["medianBefore"])} → {fmt(s["medianAfter"])}</strong></p><p>Jó (≤ 0,1): {s["goodBefore"]} → {s["goodAfter"]}</p><p>Rossz (&gt; 0,25): {s["poorBefore"]} → {s["poorAfter"]}</p></section>')
table = []
for r in records:
    values = [escape(r["Oldal"]), f'<a href="{escape(r["URL"])}" target="_blank" rel="noopener noreferrer">{escape(r["URL"].split("/")[-1])}</a>']
    for label in ("Asztali", "Mobil"):
        values.extend(fmt(r[label + suffix]) for suffix in (" CLS előtte", " CLS utána", " állapot"))
    table.append("<tr>" + "".join(f"<td>{value}</td>" for value in values) + "</tr>")

document = f"""<!doctype html><html lang="hu"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Szakmester.hu – CLS javítás és teljes újramérés</title>
<style>body{{margin:0;background:#f3f5f8;color:#172b4d;font:16px/1.5 system-ui,sans-serif}}main{{max-width:1400px;margin:auto;padding:28px}}h1{{line-height:1.15}}.cards{{display:flex;gap:18px;flex-wrap:wrap}}section{{flex:1;min-width:240px;background:white;padding:18px;border:1px solid #ccd5e1}}.notice{{padding:14px;border-left:5px solid #f97316;background:#fff}}.table{{overflow:auto;background:white}}table{{border-collapse:collapse;width:100%;font-size:14px}}th,td{{padding:10px;text-align:left;vertical-align:top;border:1px solid #d7dfe9}}th{{background:#132b50;color:white}}input{{padding:12px;max-width:90%;width:500px;margin:18px 0}}a{{color:#184b90}}footer{{margin-top:24px;color:#52657b}}</style>
<main><h1>Szakmester.hu – CLS javítás</h1><p class="notice"><strong>{"TELJES ÚJRAMÉRÉS" if complete else "FOLYAMATBAN – NEM VÉGLEGES JELENTÉS"}</strong><br>388 oldal; {summary["passed"]}/776 sikeres asztali és mobilos betöltés.</p>
<div class="cards">{''.join(cards)}</div><h2>Mi változott?</h2><ul><li>A leírás és a kategóriaválasztó kezdeti állapota a friss, nyilvános szerveradatokból indul, nem egy rövid, később kicserélődő betöltőnézetből.</li><li>A már meglévő megjelenési szabályok az első kirajzolás előtt betöltődnek.</li><li>A meglévő első reklám helye a megjelenése előtt rendelkezésre áll; a letiltott vagy elmaradó reklám nem hagy végleges üres területet.</li></ul>
<p>Nem történt kategória-összevonás, átnevezés, leírástörlés vagy újratervezés. A korábbi működési audit külön eredmény; a keresési kattintásokat ez a CLS-mérés nem ismétli meg.</p>
<h2>Módszer és korlátok</h2><p>A CLS a legnagyobb munkamenetablak értéke: 1 másodpercnél rövidebb szünetekkel legfeljebb 5 másodperces ablak; a friss felhasználói bevitelhez tartozó elmozdulások nélkül. Minden utána-érték a nyers elmozdulásokból újraszámolva ellenőrzött. A javítás utáni mérések kikapcsolt böngésző-gyorsítótárral, legalább 16 másodperces megfigyeléssel, két elkülönített böngészőkörnyezetben készülnek, 1365×900 és 390×844 képponton.</p><p>Az előtte-oszlop a korábbi teljes audit laboreredménye. A betöltési és megfigyelési körülmények eltérhetnek; ez nem ellenőrzött A/B kísérlet és nem valós felhasználói CrUX-mutató. INP és SQL-idő ebben a próbában nincs mérve. A reklám- és hálózati hibákból adódó elmozdulásokat a mérés nem szűri ki. A 0,1 fölötti értékeket nem minősíti jónak.</p>
<label>Szűrés: <input id="search" placeholder="Oldalnév vagy URL-részlet"></label><div class="table"><table><thead><tr><th>Oldal</th><th>URL</th><th>Asztali előtte</th><th>Asztali utána</th><th>Állapot</th><th>Mobil előtte</th><th>Mobil utána</th><th>Állapot</th></tr></thead><tbody>{''.join(table)}</tbody></table></div>
<footer>A részletes mérési időpontok és megfigyelési idők a 388 soros CSV-ben szerepelnek.</footer></main>
<script>document.getElementById('search').addEventListener('input',function(){{const q=this.value.toLocaleLowerCase('hu');document.querySelectorAll('tbody tr').forEach(r=>r.hidden=!r.textContent.toLocaleLowerCase('hu').includes(q));}});</script></html>"""
(ROOT / "szakmester-cls-jelentes.html").write_text(document, encoding="utf-8")
(ROOT / "report-summary.json").write_text(json.dumps(summary, ensure_ascii=False, indent=2))
print(json.dumps(summary, ensure_ascii=False))
