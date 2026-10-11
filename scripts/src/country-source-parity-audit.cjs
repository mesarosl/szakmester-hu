/* Public, read-only inventory. Asset presence is NOT proof of functional parity. */
"use strict";
const crypto = require("node:crypto");
const fs = require("node:fs/promises");
const path = require("node:path");
const { parseHTML } = require("linkedom");

const sites = {
  szakmester: "szakmester.hu",
  dobrymistrz: "dobrymistrz.pl",
  masterbun: "masterbun.ro",
  fachmeister: "fachmeister.eu",
  mojmajstor: "mojmajstor.eu",
  werkbijons: "werkbijons.eu",
};
const features = {
  categoryScenes: /category-scenes-slider/,
  masterFinder: /master-finder-slider/,
  jobBoardPresentation: /munkaborze-presentation-live/,
  registrationPresentation: /master-registration-presentation-live/,
  informationHub: /information-hub-live/,
  homeEditorial: /home-middle-live/,
  jobSearch: /job-search-live/,
  workerSearch: /worker-search-live/,
  jobSeekerResources: /job-seeker-toolkit/,
  jobSeekerTests: /job-seeker-tests-(?:engine|ui)/,
  privateTestResults: /job-seeker-quiz-account/,
  memberServices: /master-suite-integration/,
  subcategorySelection: /master-subcategory-live/,
  masterAdvertisements: /master-b2b/,
  partnerFlags: /network-partner-flags/,
  insuranceInformation: /insurance-bottom-live/,
};
const sha = value => crypto.createHash("sha256").update(value).digest("hex");

function publicAsset(uri, origin) {
  const url = new URL(uri, origin);
  if (url.origin !== origin || !/\.(?:js|css)$/.test(url.pathname)) return null;
  if (/(?:^|\/)(?:admin|admin-data|_private|uploads|paid-uploads)(?:\/|$)/i.test(url.pathname)) return null;
  return url;
}

function inspect(html, origin, bundleSources = []) {
  const { document } = parseHTML(html);
  const references = [];
  for (const node of document.querySelectorAll("script[src],link[rel=stylesheet][href]")) {
    const url = publicAsset(node.getAttribute("src") || node.getAttribute("href"), origin);
    if (url) references.push(url);
  }
  const inlineScripts = [...document.querySelectorAll("script:not([src])")].map(node => node.textContent);
  const linked = references.map(url => url.pathname);
  const deferred = bundleSources.join("\n");
  const inventory = Object.fromEntries(Object.entries(features).map(([name, pattern]) => [
    name,
    {
      status: linked.some(uri => pattern.test(uri)) ? "entry-reference"
        : pattern.test(deferred) ? "bundle-reference" : "not-found",
      functionalVerification: "not-verified",
    },
  ]));
  inventory.nationalMap = {
    status: inlineScripts.some(code => code.includes("networkMapFinder"))
      || /primary-unified-map-search|networkMapFinder/.test(deferred) ? "source-reference" : "not-found",
    functionalVerification: "not-verified",
  };
  return {
    language: document.documentElement.getAttribute("lang"),
    entrySha256: sha(html),
    references: [...new Set(linked)],
    features: inventory,
    completeParity: false,
    scope: "Public source-reference discovery only; routes, rendered text, controls, admin and country isolation require separate verification.",
  };
}

async function fetchText(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(30000), redirect: "error" });
  if (!response.ok) throw Error(`Public reference unavailable (${response.status}): ${url}`);
  const text = await response.text();
  if (Buffer.byteLength(text) > 8 * 1024 * 1024) throw Error("Unexpectedly large public reference");
  return text;
}

function bundleDependencies(source, bundleUrl) {
  const dependencies = new Set();
  for (const match of source.matchAll(/["']((?:\.\/|\/assets\/|assets\/)[\w./-]+\.js)["']/g)) {
    const uri = match[1];
    const url = new URL(uri, uri.startsWith("assets/") ? new URL("/", bundleUrl) : bundleUrl);
    if (url.origin === new URL(bundleUrl).origin
        && /^\/assets\/[\w.-]+-[\w-]{8}\.js$/.test(url.pathname)) {
      dependencies.add(url.href);
    }
  }
  return [...dependencies];
}

async function publicBundleSources(entryReferences, origin) {
  const pending = entryReferences.filter(uri => /^\/assets\/[\w.-]+\.js$/.test(uri))
    .map(uri => `${origin}${uri}`);
  const seen = new Set(), sources = [];
  let totalBytes = 0;
  while (pending.length) {
    const url = pending.shift();
    if (seen.has(url)) continue;
    if (seen.size >= 64) throw Error("Public bundle graph exceeds its safe inventory limit");
    seen.add(url);
    const source = await fetchText(url);
    totalBytes += Buffer.byteLength(source);
    if (totalBytes > 24 * 1024 * 1024) throw Error("Public bundle graph is unexpectedly large");
    sources.push(source);
    pending.push(...bundleDependencies(source, url));
  }
  return sources;
}

async function audit() {
  const results = await Promise.all(Object.entries(sites).map(async ([site, domain]) => {
    const origin = `https://www.${domain}`;
    const html = await fetchText(`${origin}/`);
    const initial = inspect(html, origin);
    // Follow public split chunks too: a lazy AppStatic component must not be
    // called "missing" just because it isn't embedded in the first bundle.
    // Never crawl APIs/private records or execute downloaded code.
    const sources = await publicBundleSources(initial.references, origin);
    return [site, { domain, ...inspect(html, origin, sources) }];
  }));
  return { version: 1, checkedAt: new Date().toISOString(), countries: Object.fromEntries(results) };
}

module.exports = { audit, inspect, publicAsset, bundleDependencies, features, sites };
if (require.main === module) audit().then(async report => {
  const output = process.argv[2];
  if (output) {
    const destination = path.resolve(output);
    if (!destination.startsWith("/tmp/")) throw Error("Audit output must be under /tmp");
    await fs.writeFile(destination, JSON.stringify(report, null, 2) + "\n");
  }
  for (const [site, result] of Object.entries(report.countries)) {
    console.log(JSON.stringify({
      site, language: result.language,
      missingSourceReferences: Object.entries(result.features)
        .filter(([, feature]) => feature.status === "not-found").map(([name]) => name),
      completeParity: false,
    }));
  }
}).catch(error => { console.error(error.message); process.exitCode = 1; });
