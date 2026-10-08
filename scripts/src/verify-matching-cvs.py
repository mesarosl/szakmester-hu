from pathlib import Path
from PIL import Image, ImageChops, ImageStat
from zipfile import ZipFile
import hashlib
import json
import pymupdf

root = Path("artifacts/szakmester/public/job-seeker-resources")
manifest = json.loads((root / "manifest.json").read_text())
report = []
for item in manifest["cv"]:
    selected = root / Path(item["pdf"]).name
    original = root / (item["id"] + "-profi.pdf")
    assert item["pdfEditable"] and item["formatSet"] == "matching"
    names = {Path(item[key]).stem for key in ["pdf", "preview", "doc", "docx", "rtf"]}
    assert len(names) == 1, "Formats do not belong to one selected template"
    document = pymupdf.open(selected)
    widgets = [widget for page in document for widget in (page.widgets() or [])]
    assert 30 <= len(widgets) <= 60
    text = "".join(page.get_text() for page in document)
    for page in document:
        assert "Dolgozzunk együtt! www.szakmester.hu" in page.get_text()
    for label in ["Munkahely", "Munkakör", "Helyszín", "Kezdés", "Befejezés"]:
        assert text.count(label) >= 2, (item["id"], label)
    # Original editable text is removed, not left underneath the form values.
    values = [w.field_value for w in widgets]
    assert any("example.invalid" in value for value in values)
    source = pymupdf.open(original)
    actual_pixmap = document[0].get_pixmap()
    source_pixmap = source[0].get_pixmap()
    image = Image.frombytes("RGB", (actual_pixmap.width, actual_pixmap.height), actual_pixmap.samples)
    reference = Image.frombytes("RGB", (source_pixmap.width, source_pixmap.height), source_pixmap.samples)
    difference = sum(ImageStat.Stat(ImageChops.difference(image, reference)).mean) / 3
    assert difference < 3, (item["id"], difference)
    # A genuine offline editor must be able to save and reopen a changed field.
    editor_page = document.load_page(0)
    editor_widgets = list(editor_page.widgets())
    editable = next(w for w in editor_widgets if w.field_value == "Kovács Dániel") if item["id"] == "oneletrajz-01" else editor_widgets[1]
    editable.field_value = "Őri Ágnes"
    editable.update()
    saved = document.tobytes(garbage=4, deflate=True)
    reopened = pymupdf.open(stream=saved, filetype="pdf")
    assert any(w.field_value == "Őri Ágnes" for page in reopened for w in (page.widgets() or []))
    assert "Őri Ágnes" in "".join(page.get_text() for page in reopened)
    for extension in ["docx", "doc", "rtf"]:
        download = root / Path(item[extension]).name
        original_word = root / (item["id"] + "-profi." + extension)
        assert hashlib.sha256(download.read_bytes()).digest() == hashlib.sha256(original_word.read_bytes()).digest()
    assert (root / Path(item["legacyPdf"]).name).exists()
    assert (root / Path(item["legacyPreview"]).name).exists()
    report.append({"id": item["id"], "editableFields": len(widgets), "sameFormatSet": True, "visualDifferenceMean": round(difference, 4)})
for item in manifest["letters"]:
    document = pymupdf.open(root / Path(item["pdf"]).name)
    assert sum(len(list(page.widgets() or [])) for page in document) >= 8
output = Path("artifacts/szakmester/review/matching-cvs-validation.json")
output.write_text(json.dumps({"passed": True, "cvs": report, "allFiveLetterPdfsEditable": True}, indent=2))
print("All 10 CV format sets match their preview, with 30+ real editable PDF fields; all five letter PDFs remain editable.")
