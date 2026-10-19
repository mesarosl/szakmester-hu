"use strict";
const fs = require("node:fs"), vm = require("node:vm"), assert = require("node:assert/strict");
const { execFileSync } = require("node:child_process");
const { parseHTML } = require("../node_modules/linkedom");
const { patchTrialRuntime } = require("./hu-trial-runtime.cjs");
async function main() {
  const payload = JSON.parse(fs.readFileSync(process.argv[2] || "/tmp/hu-trial-projection.json", "utf8"));
  payload.ok = true;
  const foreignRows = payload.records.filter(row => row.originCountry !== "HU");
  const domesticRows = payload.records.filter(row => row.originCountry === "HU");
  payload.records = [...foreignRows.slice(0,3), ...domesticRows.slice(0,3), ...foreignRows.slice(3), ...domesticRows.slice(3)];
  const source = fs.readFileSync("scripts/hu-public-repair/public.js", "utf8");
  const { document, window } = parseHTML('<html><head></head><body><main class="master-search" data-independent-master-filter></main></body></html>');
  const location = new URL("https://www.szakmester.hu/szakmesterek");
  window.location = location; window.setInterval = () => 0; window.setTimeout = () => 0;
  window.HTMLElement.prototype.focus = function () {};
  window.HTMLElement.prototype.showModal = function () { this.open = true; };
  window.HTMLElement.prototype.close = function () { this.open = false; };
  Object.defineProperty(document, "currentScript", { value: { src: "https://www.szakmester.hu/js/hu-public-repair.js", dataset: {} } });
  const marker = "  lastContext = contextSignature();\n  load();";
  assert(source.includes(marker));
  vm.runInNewContext(source.replace(marker, "  window.trialProof={filterRecords,makeCard,openMaster,closeDialog,paintSearch};\n" + marker), {
    window, document, location, navigator: {}, history: { replaceState() {} }, URL, URLSearchParams,
    HTMLElement: window.HTMLElement, Element: window.Element, MutationObserver: class { observe() {} },
    requestAnimationFrame: () => {}, AbortController,
    fetch: async () => ({ ok: true, json: async () => payload }),
  });
  await new Promise(resolve => setImmediate(resolve));
  const proof = window.trialProof;
  proof.paintSearch();
  const firstPage = [...document.querySelectorAll(".hu-public-results .hu-master-card")];
  assert.equal(firstPage.length, 24);
  assert(firstPage.some(card => card.textContent.includes("Ausztria")));
  assert(firstPage.some(card => card.textContent.includes("Hirdető országa: Magyarország")));
  console.log("PASS actual search renderer preserves foreign AND domestic trials on its first 24-card page");
  const fields = { category: "", subcategory: "", county: "", postcode: "", city: "", search: "" };
  const counties = new Set();
  for (const row of payload.records) {
    if (row.originCountry !== "HU" || counties.has(row.county)) continue;
    counties.add(row.county);
    const selected = proof.filterRecords(payload.records, { ...fields, city: row.city, category: "1" });
    assert(selected.some(item => item.id === row.id), "City and existing category ID match: " + row.city);
    const byPostcode = proof.filterRecords(payload.records, { ...fields, postcode: row.zipCodes.at(-1) });
    assert(byPostcode.some(item => item.id === row.id), "Postal-code aliases match: " + row.city);
  }
  assert.equal(counties.size, 20);
  const foreign = payload.records.find(row => row.originCountry === "AT");
  const card = proof.makeCard(foreign);
  assert(card.textContent.includes("Próba — nem valódi szakember"));
  assert(card.textContent.includes("Ausztria"));
  assert(card.textContent.includes("Bécs"));
  assert(!card.textContent.includes("Jóváhagyott szakember"));
  assert.equal(card.dataset.isTest, "true");
  proof.openMaster(foreign);
  const dialog = document.querySelector("dialog");
  assert(dialog.open && dialog.textContent.includes("Ausztria") && dialog.textContent.includes("Nem hoz létre valódi regisztrációt"));
  assert(!dialog.querySelector('a[href^="tel:"],a[href^="mailto:"],form'));
  proof.closeDialog();
  assert(!document.querySelector("dialog"));
  console.log("PASS all 20 county/capital samples: city + existing category ID and alternate postcode match");
  console.log("PASS foreign card and detail show country/city, explicit trial labels, and no operational contact/order form");
  const base = execFileSync("git", ["show", "HEAD:artifacts/szakmester/public/js/hu-public-repair.js"], { encoding: "utf8", maxBuffer: 2000000 });
  const built = fs.readFileSync("artifacts/szakmester/public/js/hu-public-repair.js", "utf8");
  assert.equal(built, patchTrialRuntime(base, source));
  const followingModule = 'if (typeof renderer === "function" && renderer !== premiumMount)';
  assert(base.includes(followingModule) && built.includes(followingModule));
  console.log("PASS existing runtime modules before AND after public search remain intact");
}
main().catch(error => { console.error(error.stack); process.exitCode = 1; });
