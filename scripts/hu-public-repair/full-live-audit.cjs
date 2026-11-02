"use strict";
// Read-only public audit. No form submissions, authentication or remote writes.
const fs = require("node:fs/promises");
const { parseHTML } = require("../node_modules/linkedom");
const origin = "https://www.szakmester.hu";
const out = "generated-artifacts/hu-audit-crosscheck";
const pause = ms => new Promise(resolve => setTimeout(resolve, ms));
const observations = [], assets = new Set();
const extraPages = [
  "/", "/kontakt", "/arjegyzek", "/rolunk", "/impresszum", "/aszf",
  "/adatvedelem", "/cookie-kezeles", "/szabalyzat", "/mesterek-hirdetesei",
  "/munkat-keresok", "/tippek-trukkok", "/hirdetes-feladasa", "/webshop",
  "/premium-shop/index.php?type=sale", "/premium-shop/index.php?type=rental",
  "/registration.php?country=hu&role=master", "/master/dashboard.php", "/sos-mentoszolgalat.php", "/admin/index.php",
];
const endpoints = [
  "/api/banners.php", "/api/content.php", "/php/news.php", "/php/pricing.php",
  "/data/categories.json", "/php/category-pages.php", "/php/public-catalog-summary.php",
  "/php/hu-public-masters.php?limit=20", "/php/public-workers.php", "/php/worker-professions.php",
  "/php/subcategories.php?parent=asztalos-beepitett-butor", "/php/master-ads.php",
  "/php/master-ads.php?action=categories", "/php/master-ads.php?action=context",
  "/php/master-suite.php?action=context", "/php/master-suite.php?action=categories&transaction_type=SALE",
  "/php/master-suite.php?action=categories&transaction_type=RENTAL",
  "/php/master-suite.php?action=products", "/php/sos.php?action=context",
  "/php/contact.php", "/php/szakmester_favorit_motor.php", "/php/daily-tips.php?country=hu",
  "/php/articles.php", "/php/ad-slider.php?market=hu", "/php/ad-surface.php?market=hu",
  "/php/platform-category-ads.php", "/site.webmanifest",
];
async function get(path) {
  const start = Date.now();
  const response = await fetch(new URL(path, origin), { redirect: "manual", signal: AbortSignal.timeout(25000) });
  const initialStatus = response.status;
  let final = response;
  for (let hop = 0; hop < 6 && [301, 302, 303, 307, 308].includes(final.status); hop++) {
    const location = final.headers.get("location");
    if (!location) break;
    const target = new URL(location, final.url);
    // Trace legacy HTTP redirects too, but never leave the approved Hungarian product.
    if (!["www.szakmester.hu", "szakmester.hu"].includes(target.hostname) ||
        !["http:", "https:"].includes(target.protocol)) break;
    final = await fetch(target, { redirect: "manual", signal: AbortSignal.timeout(25000) });
  }
  const text = await final.text();
  return { initialStatus, response: final, text, milliseconds: Date.now() - start };
}
function jsonShape(value) {
  if (Array.isArray(value)) return { count: value.length };
  if (!value || typeof value !== "object") return { kind: typeof value };
  return {
    keys: Object.keys(value).filter(key => !/csrf|token|session/i.test(key)),
    arrays: Object.fromEntries(Object.entries(value).filter(([, v]) => Array.isArray(v)).map(([key, v]) => [key, v.length])),
    ...typeof value.ok === "boolean" ? { ok: value.ok } : {},
    ...typeof value.authenticated === "boolean" ? { authenticated: value.authenticated } : {},
  };
}
async function inspect(path, kind) {
  try {
    const { initialStatus, response: r, text, milliseconds } = await get(path);
    const row = { path, kind, initialStatus, status: r.status, final: r.url, milliseconds, bytes: Buffer.byteLength(text), type: r.headers.get("content-type") || "" };
    if (kind === "page") {
      const { document: d } = parseHTML(text);
      const meta = name => d.head.querySelector(`meta[name="${name}"],meta[property="${name}"]`)?.getAttribute("content") || "";
      Object.assign(row, {
        title: d.title, titleCount: d.head.querySelectorAll("title").length,
        description: meta("description"), descriptionCount: d.head.querySelectorAll('meta[name="description"]').length,
        canonical: [...d.head.querySelectorAll('link[rel="canonical"]')].map(n => n.getAttribute("href")),
        robots: meta("robots"), xRobots: r.headers.get("x-robots-tag"),
        ogTitle: meta("og:title"), ogUrl: meta("og:url"), ogImage: meta("og:image"),
        twitterCard: meta("twitter:card"), language: d.documentElement.lang,
        h1: [...d.querySelectorAll("h1")].map(n => n.textContent.trim()).slice(0, 5),
        unresolvedPlaceholders: /__SZ_(?:TITLE|DESC|CANON|ROBOTS|NOSCRIPT)__/.test(text),
        jsonLdCount: 0, invalidJsonLd: 0,
        imageCatalogs: d.querySelectorAll("#hu-slider-image-catalog").length,
        sliderFallbacks: d.querySelectorAll("[data-hu-slider-fallback]").length,
      });
      for (const script of d.querySelectorAll('script[type="application/ld+json"]')) {
        row.jsonLdCount++;
        try { JSON.parse(script.textContent); } catch { row.invalidJsonLd++; }
      }
      const base = new URL(d.head.querySelector("base[href]")?.getAttribute("href") || r.url, r.url);
      for (const n of r.status === 200 ? d.querySelectorAll('script[src],link[rel="stylesheet"][href]') : []) {
        const raw = n.getAttribute("src") || n.getAttribute("href");
        try {
          const url = new URL(raw, base);
          if (url.origin === origin) assets.add(url.pathname + url.search);
        } catch {}
      }
    } else {
      try { row.json = jsonShape(JSON.parse(text)); } catch { row.validJSON = false; }
    }
    observations.push(row);
  } catch (error) { observations.push({ path, kind, error: error.name }); }
}
function duplicates(key, rows) {
  const groups = new Map();
  const seen = new Set();
  for (const row of rows) {
    // Two routes ending at the same canonical document are aliases, not duplicates.
    const identity = row.canonical?.[0] || row.final || row.path;
    if (seen.has(identity)) continue;
    seen.add(identity);
    if (!row[key]) continue;
    if (!groups.has(row[key])) groups.set(row[key], []);
    groups.get(row[key]).push(row.path);
  }
  return [...groups].filter(([, paths]) => paths.length > 1).map(([value, paths]) => ({ value, paths }));
}
(async () => {
  await fs.mkdir(out, { recursive: true });
  const sitemap = await get("/sitemap.xml");
  const paths = new Set(extraPages);
  const sitemapPaths = [];
  for (const match of sitemap.text.matchAll(/<loc>([^<]+)<\/loc>/g)) {
    const url = new URL(match[1].replaceAll("&amp;", "&"));
    if (url.origin !== origin) continue;
    const path = url.pathname + url.search;
    paths.add(path); sitemapPaths.push(path);
  }
  const queue = [...paths].map(path => [path, "page"]).concat(endpoints.map(path => [path, "json"]));
  let cursor = 0;
  async function worker() {
    while (cursor < queue.length) {
      const [path, kind] = queue[cursor++];
      await inspect(path, kind);
      if (observations.length % 30 === 0) {
        console.log(`Checked ${observations.length}/${queue.length}`);
        await fs.writeFile(out + "/full-http-progress.json", JSON.stringify(observations, null, 2));
      }
      await pause(180);
    }
  }
  await Promise.all([worker(), worker()]);
  const assetResults = [];
  for (const path of assets) {
    try {
      const r = await fetch(origin + path, { method: "HEAD", signal: AbortSignal.timeout(15000) });
      assetResults.push({ path, status: r.status, type: r.headers.get("content-type") });
    } catch (error) { assetResults.push({ path, error: error.name }); }
    await pause(70);
  }
  const indexable = observations.filter(r => r.kind === "page" && r.status === 200 && !/noindex/i.test(r.robots || "") &&
    r.canonical?.length === 1 && r.canonical[0] === r.final);
  const report = {
    at: new Date().toISOString(), scope: "Public live HTTP GET and asset HEAD only. No submissions, authentication or application data changes.",
    sitemapCount: sitemapPaths.length, checked: observations.length,
    statusCounts: observations.reduce((a, r) => (a[r.status || r.error] = (a[r.status || r.error] || 0) + 1, a), {}),
    sitemapFailures: observations.filter(r => sitemapPaths.includes(r.path) && (r.error || r.status !== 200 || /noindex/i.test(r.robots || ""))),
    invalidHead: indexable.filter(r => r.titleCount !== 1 || r.descriptionCount !== 1 || !r.description || !r.ogTitle || !r.ogImage || r.unresolvedPlaceholders),
    duplicateTitles: duplicates("title", indexable), duplicateDescriptions: duplicates("description", indexable),
    invalidJsonLd: observations.filter(r => r.invalidJsonLd > 0),
    duplicateRender: observations.filter(r => r.imageCatalogs > 1 || r.sliderFallbacks > 1),
    assetCount: assetResults.length, failedAssets: assetResults.filter(r => r.error || r.status >= 400),
    unexpectedAssetTypes: assetResults.filter(r => r.status === 200 &&
      (/\.css(?:\?|$)/.test(r.path) ? !r.type?.includes("text/css") :
        /\.js(?:\?|$)/.test(r.path) && !/javascript/.test(r.type || ""))),
    results: observations, assets: assetResults,
  };
  await fs.writeFile(out + "/full-http.json", JSON.stringify(report, null, 2));
  console.log(JSON.stringify({ checked: report.checked, sitemapCount: report.sitemapCount, statusCounts: report.statusCounts,
    sitemapFailures: report.sitemapFailures.length, invalidHead: report.invalidHead.length,
    duplicateTitles: report.duplicateTitles.length, duplicateDescriptions: report.duplicateDescriptions.length,
    invalidJsonLd: report.invalidJsonLd.length, duplicateRender: report.duplicateRender.length,
    assetCount: report.assetCount, failedAssets: report.failedAssets.length }));
})().catch(error => { console.error("Read-only audit stopped:", error.name, error.message); process.exitCode = 1; });
