"""Generate the small, attributed top-five reference from the official KSH XLSX."""
import json
import sys
import xml.etree.ElementTree as ET
from pathlib import Path
from zipfile import ZipFile

ns = {"x": "http://schemas.openxmlformats.org/spreadsheetml/2006/main"}
with ZipFile(sys.argv[1]) as workbook:
    strings = ["".join(row.itertext()) for row in ET.fromstring(workbook.read("xl/sharedStrings.xml")).findall("x:si", ns)]
    sheet = ET.fromstring(workbook.read("xl/worksheets/sheet1.xml"))
    rows = []
    for row in sheet.findall("x:sheetData/x:row", ns):
        values = {}
        for cell in row:
            value = cell.findtext("x:v", default="", namespaces=ns)
            values["".join(c for c in cell.get("r") if c.isalpha())] = strings[int(value)] if cell.get("t") == "s" else value
        rows.append(values)
    assert "2026" in rows[0]["A"]
    assert "népesség" in rows[2]["K"].lower().replace("\n", "").replace("-", "")
    counties = {}
    for row in rows[3:]:
        if row.get("A") == "Budapest":
            row["D"] = "Budapest"
        if not row.get("A") or not row.get("D") or not row.get("K", "").isdigit():
            continue
        if row["D"] == "főváros":
            continue  # Budapest districts are not independent settlements.
        county = row["D"].replace("Csongrád", "Csongrád-Csanád") if row["D"] == "Csongrád" else row["D"]
        counties.setdefault(county, []).append({"city": row["A"], "population": int(row["K"])})
    assert len(counties) == 20
    top = {county: sorted(items, key=lambda item: (-item["population"], item["city"]))[:5] for county, items in counties.items()}
    assert len(top["Budapest"]) == 1
    result = {"source": {"name": "KSH Magyarország helységnévtára", "date": "2026-01-01", "url": "https://www.ksh.hu/docs/helysegnevtar/hnt_letoltes_2026.xlsx"}, "counties": top}
    Path("artifacts/szakmester/public/data/hu-largest-settlements.json").write_text(json.dumps(result, ensure_ascii=False, indent=2) + "\n")
    print(f"KSH 2026: {len(counties)} counties, {sum(map(len, top.values()))} largest settlements")
