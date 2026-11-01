import copy, json, re, unicodedata
from pathlib import Path
import xml.etree.ElementTree as ET

BASE = Path("generated-artifacts/hu-category-icons-seo/before")
PUBLIC = Path("artifacts/szakmester/public")
NS = "http://www.w3.org/2000/svg"
ET.register_namespace("", NS)
categories = json.loads((BASE / "data/categories.json").read_text())
sprite = ET.parse(BASE / "images/category-extension/catalogue.svg").getroot()
views = {node.attrib["id"]: node.attrib["viewBox"] for node in sprite.findall(f"{{{NS}}}view")}
groups = {}
for group in sprite.findall(f"{{{NS}}}g"):
    m = re.fullmatch(r"translate\(\s*([-\d.]+)[ ,]+([-\d.]+)\s*\)", group.get("transform", ""))
    if m:
        groups[(float(m[1]), float(m[2]))] = group

destination = PUBLIC / "ikonok/szakmak"
destination.mkdir(parents=True, exist_ok=True)
icons = []
for category in categories:
    if category.get("isActive", True) is False:
        continue
    source = category["icon"]
    if re.fullmatch(r"icons/categories/\d+\.svg", source):
        svg = ET.parse(BASE / source).getroot()
    elif source.startswith("/images/category-extension/catalogue.svg#"):
        fragment = source.split("#", 1)[1]
        box = views[fragment]
        values = [float(x) for x in box.split()]
        group = copy.deepcopy(groups[(values[0], values[1])])
        svg = ET.Element(f"{{{NS}}}svg", {"viewBox": box, "width": "64", "height": "80"})
        svg.append(group)
    else:
        raise ValueError(f"Unreviewed category icon: {source}")
    for node in list(svg):
        if node.tag in (f"{{{NS}}}title", f"{{{NS}}}desc"):
            svg.remove(node)
    svg.attrib.pop("aria-hidden", None)
    svg.attrib.pop("class", None)
    svg.set("role", "img")
    svg.set("aria-labelledby", "szakmaikon-cim")
    title = ET.Element(f"{{{NS}}}title", {"id": "szakmaikon-cim"})
    title.text = category["name"] + " szakmaikon"
    svg.insert(0, title)
    name = re.sub(r"\([^)]*\)", "", category["name"])
    name = "".join(c for c in unicodedata.normalize("NFD", name) if unicodedata.category(c) != "Mn")
    name = re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-")[:130].rstrip("-")
    filename = f"szakmester-magyarorszag-{name}-szakmaikon-{category['id']}.svg"
    src = "/ikonok/szakmak/" + filename
    ET.ElementTree(svg).write(destination / filename, encoding="utf-8", xml_declaration=True)
    icons.append({key: category[key] for key in ("id", "name", "slug")})
    icons[-1].update({"source": source, "src": src})

manifest = {"icons": icons}
(PUBLIC / "data").mkdir(parents=True, exist_ok=True)
(PUBLIC / "data/hu-category-icons.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n")
assert len(icons) == len({x["src"] for x in icons})
print(f"Built {len(icons)} standalone SVG icons with Hungarian filenames and titles from the existing live artwork.")
