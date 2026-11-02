"""Read-only HTML inspection; raw HTML findings are not browser-runtime findings."""
import json
from html.parser import HTMLParser
from urllib.parse import urljoin, urlsplit


class PageParser(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.titles, self.h1, self.links, self.assets, self.images = [], [], [], [], []
        self.meta, self.canonicals, self.schemas, self.invalid_schema = {}, [], [], []
        self.base = ""
        self.language = ""
        self.active = None
        self.buffer = []

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "html":
            self.language = a.get("lang", "")
        if tag == "base" and not self.base:
            self.base = a.get("href", "")
        if tag == "title" or tag == "h1":
            self.active, self.buffer = tag, []
        if tag == "meta":
            key = (a.get("name") or a.get("property") or "").lower()
            self.meta.setdefault(key, []).append(a.get("content", ""))
        if tag == "link":
            rel = (a.get("rel") or "").lower().split()
            if "canonical" in rel:
                self.canonicals.append(a.get("href", ""))
            if "stylesheet" in rel and a.get("href"):
                self.assets.append(("css", a["href"]))
        if tag == "a" and a.get("href"):
            self.links.append(a["href"])
        if tag == "img":
            self.images.append({"src": a.get("src", ""), "alt": a.get("alt")})
        if tag == "script":
            if a.get("src"):
                self.assets.append(("js", a["src"]))
            if (a.get("type") or "").lower() == "application/ld+json":
                self.active, self.buffer = "jsonld", []

    def handle_data(self, text):
        if self.active:
            self.buffer.append(text)

    def handle_endtag(self, tag):
        if tag == self.active or (tag == "script" and self.active == "jsonld"):
            text = "".join(self.buffer).strip()
            if self.active == "title":
                self.titles.append(text)
            elif self.active == "h1":
                self.h1.append(text)
            else:
                try:
                    self.schemas.append(json.loads(text))
                except (ValueError, TypeError) as error:
                    self.invalid_schema.append(str(error))
            self.active, self.buffer = None, []

    def first(self, key):
        return next(iter(self.meta.get(key, [])), "")


def finding(code, message, severity="warning", evidence="http"):
    return {"code": code, "message": message, "severity": severity, "evidence": evidence}


def inspect_html(url, response):
    p = PageParser()
    p.feed(response.get("body", b"").decode("utf-8-sig", errors="replace"))
    issues = []
    final = response["final_url"]
    description = p.first("description")
    robots = (p.first("robots") + "," + response.get("x_robots", "")).lower()
    indexable = response["status"] == 200 and "noindex" not in robots
    canonical = urljoin(final, p.canonicals[0]) if p.canonicals else ""
    for values, name in [(p.titles, "TITLE"), (p.meta.get("description", []), "DESCRIPTION"),
                         (p.canonicals, "CANONICAL")]:
        if not values or not values[0].strip():
            issues.append(finding("MISSING_" + name, "Hiányzó szerveroldali " + name, "high" if name != "CANONICAL" else "warning"))
        elif len(values) > 1:
            issues.append(finding("MULTIPLE_" + name, "Többszörös szerveroldali " + name))
    if canonical and urlsplit(canonical).hostname not in ("szakmester.hu", "www.szakmester.hu"):
        issues.append(finding("EXTERNAL_CANONICAL", "Más termékre mutató kanonikus cím: " + canonical, "high"))
    if canonical and urlsplit(canonical).scheme != "https":
        issues.append(finding("HTTP_CANONICAL", "Nem HTTPS kanonikus cím", "high"))
    if p.invalid_schema:
        issues.append(finding("INVALID_JSONLD", "; ".join(p.invalid_schema), "high"))
    if not p.schemas and indexable:
        issues.append(finding("MISSING_JSONLD", "Nem található JSON-LD; szükségessége oldaltípustól függ.", "info"))
    if not p.h1 and indexable:
        issues.append(finding("RAW_H1_NOT_FOUND", "A nyers HTML-ben nincs H1; böngészős vizsgálat szükséges.", "info", "requires_browser"))
    if len(p.h1) > 1:
        issues.append(finding("MULTIPLE_RAW_H1", "Több H1 a nyers HTML-ben; láthatóságuk ellenőrizendő.", "info", "requires_browser"))
    for key in ("og:title", "og:description", "og:url", "og:image", "twitter:card"):
        if not p.first(key) and indexable:
            issues.append(finding("MISSING_" + key.upper().replace(":", "_"), "Hiányzó megosztási mező: " + key))
    if not p.language:
        issues.append(finding("MISSING_LANG", "Hiányzó HTML lang attribútum"))
    missing_alt = sum(image["alt"] is None for image in p.images)
    if missing_alt:
        issues.append(finding("IMAGE_ALT_ABSENT", f"{missing_alt} img elemről hiányzik az alt attribútum.", "info"))
    base = urljoin(final, p.base or final)
    return {
        "title": p.titles[0] if p.titles else "", "description": description,
        "canonical": canonical, "robots": robots, "indexable": indexable,
        "h1": p.h1[:8], "raw_h1_count": len(p.h1), "language": p.language,
        "og": {key: p.first(key) for key in ("og:title", "og:description", "og:url", "og:image")},
        "schema_blocks": len(p.schemas), "invalid_schema_blocks": len(p.invalid_schema),
        "images_without_alt": missing_alt, "issues": issues,
        "assets": [(kind, urljoin(base, path)) for kind, path in p.assets],
        "links": [urljoin(base, link) for link in p.links],
    }
