"""Validate all real document exports without touching applicant data."""
from pathlib import Path
from zipfile import ZipFile
import json
import pymupdf

root = Path("artifacts/szakmester/public/job-seeker-resources")
manifest = json.loads((root / "manifest.json").read_text())
assert len(manifest["cv"]) == 10 and len(manifest["letters"]) == 5
results = []
for item in manifest["cv"]:
    def file(field):
        return Path("artifacts/szakmester/public") / item[field]
    for field in ["docx", "doc", "rtf", "pdf", "preview", "legacyPdf"]:
        assert file(field).is_file(), (item["id"], field)
    with ZipFile(file("docx")) as package:
        assert not any("vba" in name.lower() for name in package.namelist())
        document = package.read("word/document.xml").decode()
        for label in ["Kezdés", "Befejezés", "Munkahely", "Helyszín", "Munkakör", "Feladatok és eredmények"]:
            assert document.count(label) >= 2, (item["id"], label)
        assert "example.invalid" in document
        assert any(name.startswith("word/media/") for name in package.namelist())
        assert "Arial" in document
        footer = "".join(package.read(name).decode() for name in package.namelist() if name.startswith("word/footer") and name.endswith(".xml"))
        assert "Dolgozzunk együtt! www.szakmester.hu" in footer
    assert file("doc").read_bytes()[:8] == bytes.fromhex("d0cf11e0a1b11ae1")
    assert file("rtf").read_bytes().startswith(b"{\\rtf")
    pdf = pymupdf.open(file("pdf"))
    assert 1 <= len(pdf) <= 2, item["id"]
    text = "".join(page.get_text() for page in pdf)
    for label in ["Kezdés", "Befejezés", "Munkahely", "Helyszín", "Munkakör"]:
        assert text.count(label) >= 2, (item["id"], label)
    assert "Dolgozzunk együtt! www.szakmester.hu" in text
    assert sum(len(page.get_images()) for page in pdf) >= 1
    assert "JavaScript" not in str(pdf.get_page_xobjects(0))
    for page in pdf:
        for block in page.get_text("blocks"):
            assert -1 <= block[0] < block[2] <= page.rect.width + 1
            assert -1 <= block[1] < block[3] <= page.rect.height + 1
    legacy = pymupdf.open(file("legacyPdf"))
    assert sum(len(list(page.widgets() or [])) for page in legacy) >= 10
    results.append({"id": item["id"], "pages": len(pdf), "editableFormats": ["docx", "doc", "rtf"], "photoEmbedded": True})
for letter in manifest["letters"]:
    assert (Path("artifacts/szakmester/public") / letter["pdf"]).is_file()
report = Path("artifacts/szakmester/review/professional-cvs-validation.json")
report.parent.mkdir(parents=True, exist_ok=True)
report.write_text(json.dumps({"passed": True, "samples": results, "legacyAndLettersPreserved": True}, ensure_ascii=False, indent=2))
print("All 10 CVs: genuine DOCX/DOC/RTF, complete editable work history, images, branding, page bounds and preserved legacy PDFs verified.")
