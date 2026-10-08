"""Retain original artwork while replacing editable text with real PDF fields."""
from pathlib import Path
import json
import statistics
import pymupdf as pdf

root = Path("artifacts/szakmester/public/job-seeker-resources")
work = Path(".local/matching-cv-build")
work.mkdir(parents=True, exist_ok=True)
labels = {"Munkahely", "Munkakör", "Helyszín", "Feladatok és eredmények", "Kezdés", "Befejezés"}
for index in range(1, 11):
    stem = f"oneletrajz-{index:02}-profi"
    document = pdf.open(root / (stem + ".pdf"))
    fields = []
    for page_number, page in enumerate(document):
        original_lines = [line for block in page.get_text("dict")["blocks"] if "lines" in block for line in block["lines"]]
        canvas = page.get_pixmap(matrix=pdf.Matrix(2, 2), alpha=False)
        for block in page.get_text("dict")["blocks"]:
            if "lines" not in block:
                continue
            group = None
            lines = []
            for original in block["lines"]:
                if original["bbox"][1] > page.rect.height - 65:
                    # Branding remains fixed; the fictional-use warning is clearable.
                    lines.extend({**original, "spans": [s], "bbox": s["bbox"]} for s in original["spans"])
                else:
                    lines.append(original)
            for line in lines:
                spans = line["spans"]
                text = "".join(span["text"] for span in spans)
                if not text.strip():
                    continue
                span = spans[0]
                # Keep section titles, labels, page numbers and the permanent brand.
                readonly = (text.strip() in labels or
                            "Dolgozzunk együtt!" in text or
                            (line["bbox"][1] > page.rect.height - 65 and
                             "Kitalált minta" not in text) or
                            (text.isupper() and span["size"] >= 8))
                if readonly:
                    group = None
                    continue
                signature = (round(span["size"], 2), span["font"], span["color"])
                if (group and group["signature"] == signature and
                        abs(group["lines"][-1]["origin"][0] - span["origin"][0]) < 5 and
                        line["bbox"][1] - group["bbox"][3] < 7):
                    group["lines"].append({"text": text, "origin": span["origin"]})
                    group["bbox"] = list(pdf.Rect(group["bbox"]) | pdf.Rect(line["bbox"]))
                else:
                    group = {"page": page_number, "signature": signature,
                             "size": span["size"], "font": span["font"], "color": span["color"],
                             "bbox": list(line["bbox"]),
                             "lines": [{"text": text, "origin": span["origin"]}]}
                    fields.append(group)
                for s in spans:
                    # Remove just the original letters; retain colored panels/images.
                    page.add_redact_annot(pdf.Rect(s["bbox"]), fill=False, cross_out=False)
        for field in [f for f in fields if f["page"] == page_number]:
            rect = pdf.Rect(field["bbox"])
            pixels = [canvas.pixel(max(0, round((rect.x0 - 1) * 2)), max(0, round((rect.y0 + offset) * 2)))
                      for offset in [0, 1, 2]]
            background = [int(statistics.median(pixel[c] for pixel in pixels)) for c in range(3)]
            field["background"] = background
            # Leave room for real names/dates/text, without crossing another column
            # or the original color panel. A PDF still has fixed-size fields.
            right = page.rect.width - 42
            for other in original_lines:
                other_rect = pdf.Rect(other["bbox"])
                if (other_rect.x0 > rect.x1 + 2 and
                        other_rect.y0 < rect.y1 + 2 and other_rect.y1 > rect.y0 - 2):
                    right = min(right, other_rect.x0 - 7)
            for position in range(round(rect.x1 * 2) + 1, round(right * 2)):
                sample = canvas.pixel(position, max(0, round((rect.y0 - 1) * 2)))
                if max(abs(sample[c] - background[c]) for c in range(3)) > 35:
                    right = min(right, position / 2 - 1)
                    break
            field["fieldRight"] = max(rect.x1, right)
        page.apply_redactions(images=0, graphics=0, text=0)
    document.save(work / (stem + "-artwork.pdf"), garbage=4, deflate=True)
    (work / (stem + "-fields.json")).write_text(json.dumps(fields, ensure_ascii=False))
    print(stem, len(fields), "editable text fields")
