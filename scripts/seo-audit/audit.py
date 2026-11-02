#!/usr/bin/env python3
"""Szakmester public audit v2. GET only; no FTP, credentials, forms or SQL."""
import argparse
import csv
import hashlib
import json
import re
import time
import urllib.error
import urllib.request
import xml.etree.ElementTree as ET
from collections import Counter, defaultdict, deque
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone
from pathlib import Path
from urllib.parse import unquote, urljoin, urlsplit, urlunsplit

from html_checks import finding, inspect_html

ORIGIN = "https://www.szakmester.hu"
HOSTS = {"szakmester.hu", "www.szakmester.hu"}
UA = "SzakmesterSEOAudit/2.0 (+read-only public audit)"
MAX_BYTES = 8_000_000
UNSAFE = re.compile(r"(?:^|/)(?:admin|moderator|account|auth|private|private-data|tmp|logout|delete|unsubscribe)(?:/|[.?#]|$)", re.I)
PAGES = ["/", "/kontakt", "/arjegyzek", "/rolunk", "/impresszum", "/aszf", "/adatvedelem",
         "/cookie-kezeles", "/szabalyzat", "/mesterek-hirdetesei", "/munkat-keresok",
         "/tippek-trukkok", "/webshop", "/premium-shop/index.php?type=sale",
         "/premium-shop/index.php?type=rental", "/sos-mentoszolgalat.php"]


def normalized(url):
    p = urlsplit(url)
    return urlunsplit((p.scheme.lower(), p.netloc.lower(), p.path or "/", p.query, ""))


def in_scope(url):
    try:
        p = urlsplit(url)
        return p.hostname in HOSTS and p.scheme in ("https", "http") and not p.username and not p.password and p.port in (None, 80, 443)
    except ValueError:
        return False


def safe_url(url):
    return in_scope(url) and not UNSAFE.search(unquote(unquote(urlsplit(url).path))) and not re.search(
        r"(?:[?&])(?:action|mode)=(?:delete|remove|logout|unsubscribe|activate|send|save|publish)(?:&|$)", url, re.I)


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None


def fetch(url, limit=MAX_BYTES):
    started, chain, current = time.monotonic(), [], url
    result = {"url": url, "final_url": url, "status": 0, "chain": chain}
    opener = urllib.request.build_opener(NoRedirect())
    try:
        for _ in range(7):
            if not safe_url(current):
                result["error"] = "OUT_OF_SCOPE_OR_PRIVATE_REDIRECT"
                break
            request = urllib.request.Request(current, headers={"User-Agent": UA, "Accept-Encoding": "identity"})
            try:
                response = opener.open(request, timeout=18)
            except urllib.error.HTTPError as error:
                response = error
            with response:
                result.update(status=response.code, final_url=current,
                              content_type=response.headers.get("Content-Type", ""),
                              x_robots=response.headers.get("X-Robots-Tag", ""))
                location = response.headers.get("Location")
                if response.code in (301, 302, 303, 307, 308) and location:
                    target = urljoin(current, location)
                    chain.append({"from": current, "status": response.code, "to": target})
                    if not safe_url(target):
                        result["error"] = "OUT_OF_SCOPE_OR_PRIVATE_REDIRECT"
                        break
                    current = target
                    continue
                body = response.read(limit + 1)
                result.update(body=body[:limit], truncated=len(body) > limit)
                break
        else:
            result["error"] = "REDIRECT_LIMIT"
    except Exception as error:
        result["error"] = type(error).__name__ + ": " + str(error)
    result["milliseconds"] = round((time.monotonic() - started) * 1000)
    return result


class Robots:
    """Specific agent groups and longest matching rule; Allow wins equal length."""
    def __init__(self, text):
        self.groups, self.sitemaps = [], []
        agents, rules = [], []
        for raw in text.splitlines() + ["User-agent: __END__"]:
            line = raw.split("#", 1)[0].strip()
            if ":" not in line:
                continue
            key, value = (x.strip() for x in line.split(":", 1))
            key = key.lower()
            if key == "sitemap":
                self.sitemaps.append(value)
            elif key == "user-agent":
                if rules:
                    self.groups.append((agents, rules))
                    agents, rules = [], []
                agents.append(value.lower())
            elif key in ("allow", "disallow") and agents:
                rules.append((key == "allow", value))

    def allowed(self, url, agent=UA):
        selected, strength = [], -1
        for agents, rules in self.groups:
            lengths = [0 if a == "*" else len(a) for a in agents if a == "*" or a in agent.lower()]
            if not lengths:
                continue
            score = max(lengths)
            if score > strength:
                selected, strength = list(rules), score
            elif score == strength:
                selected.extend(rules)
        path = urlsplit(url).path + ("?" + urlsplit(url).query if urlsplit(url).query else "")
        matches = []
        for allow, value in selected:
            if not value:
                continue
            anchored = value.endswith("$")
            pattern = value[:-1] if anchored else value
            regex = "^" + ".*".join(re.escape(x) for x in pattern.split("*")) + ("$" if anchored else "")
            if re.search(regex, path):
                matches.append((len(pattern.replace("*", "")), allow))
        return not matches or max(matches)[1]


def sitemap_entries(body):
    root = ET.fromstring(body)
    if root.tag.rsplit("}", 1)[-1] == "sitemapindex":
        return "index", [x.text.strip() for x in root.findall("./{*}sitemap/{*}loc") if x.text]
    if root.tag.rsplit("}", 1)[-1] != "urlset":
        raise ValueError("Not a sitemap urlset/index")
    return "pages", [x.text.strip() for x in root.findall("./{*}url/{*}loc") if x.text]


def audit_page(item):
    url, listed = item
    response = fetch(url)
    row = {k: v for k, v in response.items() if k != "body"}
    row["in_sitemap"], row["issues"] = listed, []
    if response.get("error"):
        row["issues"].append(finding("FETCH_ERROR", response["error"], "high"))
    if response["status"] == 429:
        row["issues"].append(finding("RATE_LIMITED", "Kiszolgálói korlátozás; nem tartalmi SEO-hiba.", "warning", "inconclusive"))
    elif response["status"] != 200:
        row["issues"].append(finding("HTTP_STATUS", "HTTP " + str(response["status"]), "high"))
    for hop in response["chain"]:
        if hop["to"].startswith("http://"):
            row["issues"].append(finding("HTTPS_DOWNGRADE", "HTTPS helyett HTTP-cél: " + hop["to"], "high"))
    if listed and response["chain"]:
        row["issues"].append(finding("SITEMAP_REDIRECT", "Az oldaltérkép átirányító URL-t tartalmaz."))
    if response.get("truncated"):
        row["issues"].append(finding("TRUNCATED_RESPONSE", "Méretkorlát miatt részleges HTML-elemzés.", "warning", "inconclusive"))
    if response["status"] == 200 and "html" in response.get("content_type", "").lower():
        data = inspect_html(url, response)
        row["issues"].extend(data.pop("issues"))
        row.update(data)
        if listed and not row["indexable"]:
            row["issues"].append(finding("SITEMAP_NOINDEX", "Nem indexelhető URL szerepel az oldaltérképben."))
    time.sleep(0.3)
    return row, response.get("body", b"")


def run(args):
    out = Path(args.output)
    out.mkdir(parents=True, exist_ok=True)
    rows, global_issues, assets, skipped = [], [], set(), []
    robots_response = fetch(ORIGIN + "/robots.txt")
    robots_text = robots_response.get("body", b"").decode("utf-8", errors="replace")
    robots = Robots(robots_text)
    if robots_response["status"] != 200:
        raise RuntimeError("robots.txt unavailable: stopped rather than crawling without its rules")
    if "html" in robots_response.get("content_type", "").lower() or re.match(r"\s*<(?:!doctype|html)", robots_text, re.I):
        raise RuntimeError("robots.txt returned an HTML fallback; stopped instead of treating it as allow-all")
    llms = fetch(ORIGIN + "/llms.txt")
    llms_text = llms.get("body", b"").decode("utf-8", errors="replace")
    if llms["status"] != 200 or "text/plain" not in llms.get("content_type", ""):
        global_issues.append(finding("LLMS_RESPONSE", "Az llms.txt nem 200 text/plain válasz.", "warning"))
    local = Path("artifacts/szakmester/public/llms.txt")
    llms_matches_local = local.exists() and local.read_bytes() == llms.get("body")
    if not llms_matches_local:
        global_issues.append(finding("LLMS_LOCAL_LIVE_DIFFERENCE", "Az éles, paraméter nélküli llms.txt eltér a jóváhagyott helyi fájltól; önmagában nem bizonyít hibás feltöltést."))
    sm_queue = deque(dict.fromkeys([ORIGIN + "/sitemap.xml"] + robots.sitemaps))
    seen_sm, listed, primary, sitemap_results = set(), set(), set(), []
    while sm_queue and len(seen_sm) < 16:
        url = normalized(sm_queue.popleft())
        if url in seen_sm or not safe_url(url):
            continue
        seen_sm.add(url)
        response = fetch(url)
        result = {k: v for k, v in response.items() if k != "body"}
        try:
            kind, entries = sitemap_entries(response.get("body", b""))
            if response["status"] != 200:
                raise ValueError("Sitemap HTTP " + str(response["status"]))
            result.update(kind=kind, entries=len(entries))
            if kind == "index":
                sm_queue.extend(entries)
            else:
                urls = {normalized(x) for x in entries if in_scope(x)}
                listed.update(urls)
                if url == ORIGIN + "/sitemap.xml":
                    primary.update(urls)
        except (ET.ParseError, ValueError) as error:
            global_issues.append(finding("SITEMAP_PARSE", url + ": " + str(error), "high"))
            result["parse_error"] = str(error)
        sitemap_results.append(result)
    candidates = list(dict.fromkeys([ORIGIN + p for p in PAGES] + sorted(primary) + sorted(listed - primary)))
    work = []
    for url in candidates:
        if not safe_url(url) or not robots.allowed(url):
            skipped.append({"url": url, "reason": "private_or_robots_disallowed"})
        elif len(work) < args.max_pages:
            work.append((url, url in listed))
    print(f"DRY-RUN: {len(work)} public pages; {len(listed)} unique sitemap URLs; {len(skipped)} skipped.", flush=True)
    previous, previous_assets = {}, {}
    report_path = out / "seo-audit-report.json"
    if args.resume_existing and report_path.exists():
        saved = json.loads(report_path.read_text(encoding="utf-8"))
        age = datetime.now(timezone.utc) - datetime.fromisoformat(saved["created_at"])
        if age.total_seconds() <= 3600 and saved.get("mode") == "READ_ONLY_GET":
            previous = {row["url"]: row for row in saved.get("pages", [])}
            previous_assets = {(row["kind"], row["url"]): row for row in saved.get("assets", [])}
            assets.update(previous_assets)
    missing = [item for item in work if item[0] not in previous]
    if previous:
        print(f"Reusing {len(work) - len(missing)} recent public observations; {len(missing)} new requests.", flush=True)
    with ThreadPoolExecutor(max_workers=2) as pool:
        fresh = iter(pool.map(audit_page, missing))
        for index, item in enumerate(work):
            row, body = (previous[item[0]], b"") if item[0] in previous else next(fresh)
            # Duplicate findings are recalculated for this run's complete selected set.
            row["issues"] = [issue for issue in row["issues"] if not issue["code"].startswith("DUPLICATE_")]
            rows.append(row)
            assets.update(tuple(asset) for asset in row.get("assets", []) if safe_url(asset[1]))
            row.pop("links", None)
            row.pop("assets", None)
            if index < args.snapshots and body:
                directory = out / "snapshots"
                directory.mkdir(exist_ok=True)
                (directory / (hashlib.sha256(row["url"].encode()).hexdigest()[:16] + ".html")).write_bytes(body)
            if index % 40 == 0:
                print(f"Checked {index + 1}/{len(work)}", flush=True)
    groups = {key: defaultdict(list) for key in ("title", "description")}
    for row in rows:
        if row.get("indexable") and row["status"] == 200:
            for key in groups:
                if row.get(key):
                    groups[key][row[key].strip().casefold()].append(row)
    for key, values in groups.items():
        for matches in values.values():
            identities = {normalized(row.get("canonical") or row["final_url"]) for row in matches}
            if len(identities) > 1:
                for row in matches:
                    row["issues"].append(finding("DUPLICATE_" + key.upper(), f"{len(identities)} eltérő kanonikus oldalon azonos {key}."))
    asset_rows = []
    for kind, url in sorted(assets)[:args.max_assets]:
        if (kind, url) in previous_assets:
            asset_rows.append(previous_assets[(kind, url)])
            continue
        response = fetch(url, 2048)
        type_ = response.get("content_type", "").lower()
        bad = response["status"] != 200 or ("javascript" not in type_ and kind == "js") or ("text/css" not in type_ and kind == "css")
        asset_rows.append({"url": url, "kind": kind, "status": response["status"], "type": type_, "bad": bad})
        time.sleep(0.1)
    for asset in asset_rows:
        if asset["bad"]:
            global_issues.append(finding("ASSET_HTTP_OR_MIME", f"{asset['url']}: {asset['status']} {asset['type']}", "high"))
    bots = ["Googlebot", "bingbot", "OAI-SearchBot", "ChatGPT-User", "ClaudeBot", "PerplexityBot", "Applebot"]
    report = {
        "version": "2.0", "created_at": datetime.now(timezone.utc).isoformat(), "mode": "READ_ONLY_GET",
        "origin": ORIGIN, "pages_checked": len(rows), "unique_sitemap_urls": len(listed),
        "primary_sitemap_urls": len(primary), "primary_sitemap_checked": sum(row["url"] in primary for row in rows),
        "coverage_truncated": len(work) < len(candidates) - len(skipped),
        "robots": {"status": robots_response["status"], "text": robots_text,
                   "bots": {bot: {p: robots.allowed(ORIGIN + p, bot) for p in ["/", "/private/x", "/tmp/x", "/admin/", "/php/hu-master-media.php?id=1"]} for bot in bots}},
        "llms": {"status": llms["status"], "matches_local": llms_matches_local, "text": llms_text},
        "sitemaps": sitemap_results, "skipped": skipped, "pages": rows,
        "assets": asset_rows, "assets_discovered": len(assets), "global_issues": global_issues,
        "limitations": ["No login, form submission, email, payment, account or database write tested.",
                         "No Search Console, real-user Core Web Vitals or search-ranking data.",
                         "Raw HTML H1 absence is not a proven rendered-page failure.",
                         "Assets are checked by HTTP/MIME, not executed by this Python module.",
                         "llms.txt does not guarantee AI indexing; robots.txt is not access control."],
    }
    report["issue_counts"] = dict(Counter(i["severity"] for r in rows for i in r["issues"]))
    (out / "seo-audit-report.json").write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")
    with (out / "findings.csv").open("w", newline="", encoding="utf-8-sig") as file:
        writer = csv.writer(file)
        writer.writerow(["URL", "Severity", "Code", "Evidence", "Message"])
        for row in rows:
            for item in row["issues"]:
                writer.writerow([row["url"], item["severity"], item["code"], item["evidence"], item["message"]])
        for item in global_issues:
            writer.writerow([ORIGIN, item["severity"], item["code"], item["evidence"], item["message"]])
    print(json.dumps({"pages": len(rows), "assets": len(asset_rows), "issues": report["issue_counts"],
                      "global_issues": global_issues, "output": str(out)}, ensure_ascii=False), flush=True)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--max-pages", type=int, default=800)
    parser.add_argument("--max-assets", type=int, default=240)
    parser.add_argument("--snapshots", type=int, default=8)
    parser.add_argument("--resume-existing", action="store_true", help="Reuse this output's observations up to one hour old")
    parser.add_argument("--output", default="generated-artifacts/hu-seo-ai-audit")
    args = parser.parse_args()
    if not 1 <= args.max_pages <= 10000 or not 0 <= args.max_assets <= 500 or not 0 <= args.snapshots <= 32:
        parser.error("Bounded limits: pages 1..10000, assets 0..500, snapshots 0..32")
    run(args)
