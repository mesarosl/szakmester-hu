"""Complete, bounded read-only crawl of the live HU category inventory."""
import concurrent.futures
import difflib
import hashlib
import json
import re
import time
import unicodedata
import urllib.error
import urllib.request
from collections import Counter, defaultdict
from html.parser import HTMLParser
from pathlib import Path

OUT = Path("generated-artifacts/szakmester-category-full-audit")
INVENTORY = json.loads((OUT / "inventory.json").read_text())
ORIGIN = INVENTORY["origin"]
BASE = INVENTORY["base"]


class Document(HTMLParser):
    def __init__(self):
        super().__init__()
        self.title = ""
        self.meta = []
        self.canonicals = []
        self.headings = []
        self.links = []
        self.paragraphs = []
        self.article = []
        self.stack = []
        self.active_h1 = None
        self.active_p = None
        self.active_link = None
        self.in_title = False
        self.ignored = 0
        self.in_article = 0

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag in ("script", "style", "noscript"):
            self.ignored += 1
        if self.ignored:
            return
        if tag == "title":
            self.in_title = True
        if tag == "meta" and a.get("name", "").lower() == "description":
            self.meta.append(a.get("content", ""))
        if tag == "link" and a.get("rel", "").lower() == "canonical":
            self.canonicals.append(a.get("href", ""))
        if tag == "h1":
            self.active_h1 = ""
        if tag == "article":
            self.in_article += 1
        if tag == "p":
            self.active_p = ""
        if tag == "a":
            self.active_link = {"href": a.get("href", ""), "text": ""}

    def handle_endtag(self, tag):
        if tag in ("script", "style", "noscript"):
            self.ignored = max(0, self.ignored - 1)
            return
        if self.ignored:
            return
        if tag == "title":
            self.in_title = False
        if tag == "h1" and self.active_h1 is not None:
            self.headings.append(self.active_h1.strip())
            self.active_h1 = None
        if tag == "p" and self.active_p is not None:
            text = " ".join(self.active_p.split())
            self.paragraphs.append(text)
            if self.in_article:
                self.article.append(text)
            self.active_p = None
        if tag == "article":
            self.in_article = max(0, self.in_article - 1)
        if tag == "a" and self.active_link is not None:
            self.links.append(self.active_link)
            self.active_link = None

    def handle_data(self, value):
        if self.ignored:
            return
        if self.in_title:
            self.title += value
        if self.active_h1 is not None:
            self.active_h1 += value
        if self.active_p is not None:
            self.active_p += value
        if self.active_link is not None:
            self.active_link["text"] += value


def fetch(path):
    url = ORIGIN + path
    start = time.perf_counter()
    try:
        req = urllib.request.Request(url, headers={"User-Agent": "Szakmester-Owner-Category-Audit/1.0", "Accept": "text/html,application/json"})
        redirects = []
        class Redirects(urllib.request.HTTPRedirectHandler):
            def redirect_request(self, request, response, code, message, headers, newurl):
                redirects.append(dict(status=code, source=request.full_url, destination=newurl))
                return super().redirect_request(request, response, code, message, headers, newurl)
        with urllib.request.build_opener(Redirects()).open(req, timeout=35) as r:
            ttfb = (time.perf_counter() - start) * 1000
            body = r.read()
            return {"url": url, "final_url": r.url, "http": r.status, "request_ttfb_ms": round(ttfb, 1),
                    "http_download_ms": round((time.perf_counter() - start) * 1000, 1),
                    "initial_http": redirects[0]["status"] if redirects else r.status, "redirects": redirects,
                    "bytes": len(body), "content_type": r.headers.get("Content-Type"), "body": body.decode("utf-8", "replace")}
    except (urllib.error.URLError, TimeoutError) as e:
        return {"url": url, "http": getattr(e, "code", None), "error": str(e),
                "http_download_ms": round((time.perf_counter() - start) * 1000, 1)}


def audit(item):
    result = fetch(item["path"])
    raw = result.pop("body", "")
    doc = Document()
    doc.feed(raw)
    result.update(item)
    result.update(title=doc.title.strip(), descriptions=doc.meta, canonical=doc.canonicals,
                  h1=doc.headings, description_links=doc.links, article=doc.article,
                  article_sha=hashlib.sha256(" ".join(doc.article).encode()).hexdigest() if doc.article else None,
                  html_sha=hashlib.sha256(raw.encode()).hexdigest() if raw else None)
    expected = ORIGIN + item["path"]
    issues = []
    if result["http"] != 200:
        issues.append("HTTP_" + str(result["http"]))
    if not doc.title.strip():
        issues.append("HIANYZO_TITLE")
    if len(doc.meta) != 1 or not doc.meta[0].strip():
        issues.append("META_DESCRIPTION_DARABSZAM_" + str(len(doc.meta)))
    if doc.canonicals != [expected]:
        issues.append("ELTERO_VAGY_DUPLA_CANONICAL")
    if len(doc.headings) != 1:
        issues.append("H1_DARABSZAM_" + str(len(doc.headings)))
    finder = [link for link in doc.links if "szakember" in link["text"].lower() and "keres" in link["text"].lower()]
    result["finder_links"] = finder
    if not finder:
        issues.append("HIANYZO_KERESO_LINK")
    if item["kind"] == "subcategory" and finder and not any(item["slug"] in link["href"] for link in finder):
        issues.append("ALKATEGORIA_KERESO_LINK_NEM_TARTALMAZ_ALKATEGORIAT")
    if not doc.article or len(" ".join(doc.article)) < 80:
        issues.append("HIANYZO_VAGY_ROVID_LEIRAS")
    repeated = [text for text, n in Counter(doc.article).items() if n > 1 and len(text) > 40]
    if repeated:
        issues.append("ISMÉTLODO_BEKEZDES")
    result["issues"] = issues
    result["repeated_article_paragraphs"] = repeated
    return result


def main():
    cats, subs = INVENTORY["categories"], INVENTORY["subcategories"]
    catmap = {str(c["slug"]): c for c in cats}
    jobs = [dict(kind="category", id=c["id"], name=c["name"], slug=c["slug"], parent_slug=None,
                 path=BASE + "/" + c["slug"]) for c in cats]
    jobs += [dict(kind="subcategory", id=s["id"], name=s["name"], slug=s["slug"], parent_slug=s["parentSlug"],
                  parent_id=catmap.get(s["parentSlug"], {}).get("id"),
                  path=BASE + "/" + s["parentSlug"] + "/" + s["slug"]) for s in subs]
    suffix = "final" if "--final" in __import__("sys").argv else "after" if "--after" in __import__("sys").argv else "before"
    target = OUT / f"http-{suffix}.jsonl"
    done = {json.loads(line)["path"] for line in target.read_text().splitlines()} if target.exists() else set()
    todo = [j for j in jobs if j["path"] not in done]
    # Two workers cap the load on the owner's production server.
    with target.open("a") as f, concurrent.futures.ThreadPoolExecutor(max_workers=2) as pool:
        for n, row in enumerate(pool.map(audit, todo), 1):
            f.write(json.dumps(row, ensure_ascii=False) + "\n")
            f.flush()
            if n % 20 == 0 or n == len(todo):
                print(f"HTTP {len(done)+n}/{len(jobs)}", flush=True)
    rows = [json.loads(line) for line in target.read_text().splitlines()]
    duplicates = {}
    for key in ("title", "descriptions", "article_sha"):
        groups = defaultdict(list)
        for row in rows:
            val = json.dumps(row.get(key), ensure_ascii=False)
            if val not in ("null", "[]", '""'):
                groups[val].append(row["path"])
        duplicates[key] = [dict(value=k, paths=v) for k, v in groups.items() if len(v) > 1]
    normalized = lambda name: " ".join(unicodedata.normalize("NFKD", name.casefold()).encode("ascii", "ignore").decode().split())
    similar = []
    for i, cat in enumerate(cats):
        for other in cats[i+1:]:
            score = difflib.SequenceMatcher(None, normalized(cat["name"]), normalized(other["name"])).ratio()
            if score >= .78:
                similar.append(dict(first_id=cat["id"], first_name=cat["name"], second_id=other["id"], second_name=other["name"], similarity=round(score, 3), decision="Tulajdonosi átbeszélés szükséges; nincs automatikus összevonás."))
    summary = dict(planned=len(jobs), completed=len(rows), categories=len(cats), subcategories=len(subs),
                   missing=[j["path"] for j in jobs if j["path"] not in {r["path"] for r in rows}],
                   http=dict(Counter(str(r["http"]) for r in rows)),
                   issues=dict(Counter(issue for row in rows for issue in row["issues"])),
                   duplicates=duplicates, similar_categories=similar,
                   orphan_subcategories=[s for s in subs if s["parentSlug"] not in catmap],
                   duplicate_category_ids=[k for k, n in Counter(c["id"] for c in cats).items() if n > 1],
                   note="HTTP timings are server/request measurements, NOT LCP/INP/CLS or mobile/desktop browser timings.")
    (OUT / f"http-summary-{suffix}.json").write_text(json.dumps(summary, ensure_ascii=False, indent=2))
    print(json.dumps({k: v for k, v in summary.items() if k not in ("duplicates", "similar_categories")}, ensure_ascii=False))


if __name__ == "__main__":
    main()
