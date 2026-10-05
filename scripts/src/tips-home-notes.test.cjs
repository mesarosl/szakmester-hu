const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const { parseHTML } = require("../node_modules/linkedom");
const source = fs.readFileSync("scripts/templates/tips-home-notes.js", "utf8");
function mount(host, route, html = "<main><h1>Home</h1><section><h2>News</h2><p>Keep this content</p></section></main>") {
  const { document } = parseHTML(`<html><head></head><body>${html}</body></html>`);
  let scan;
  const context = vm.createContext({ document, URL, location: { hostname: host, pathname: "/", hash: `#${route}` },
    setTimeout: fn => { scan = fn; }, addEventListener() {}, MutationObserver: class { observe() {} } });
  vm.runInContext(source, context);
  document.dispatchEvent(new (document.defaultView.Event)("DOMContentLoaded"));
  const run = () => scan?.();
  run();
  return { document, context, run };
}
for (const [host, route, lang] of [
  ["fachmeister.eu", "/at", "de"], ["fachmeister.eu", "/de", "de"],
  ["mojmajstor.eu", "/hrvatska", "hr"], ["mojmajstor.eu", "/srbija", "sr"],
  ["mojmajstor.eu", "/slovenija", "sl"], ["mojmajstor.eu", "/bosna", "bs"],
  ["mojmajstor.eu", "/crna-gora", "bs"], ["mojmajstor.eu", "/makedonija", "mk"],
  ["werkbijons.eu", "/", "nl"], ["masterbun.ro", "/", "ro"],
  ["dobrymistrz.pl", "/", "pl"], ["mastrolavoro.it", "/", "it"],
]) test(`${host}${route}: six localized notes, existing content preserved`, () => {
  const { document, run } = mount(host, route);
  assert.equal(document.querySelectorAll("[data-country-home-notes] > article").length, 6);
  assert.equal(document.querySelector("[data-country-home-notes]").lang, lang);
  assert.ok(document.body.textContent.includes("Keep this content"));
  run();
  assert.equal(document.querySelectorAll("[data-country-home-notes]").length, 1);
});
test("existing country promo and its navigation remain intact", () => {
  const { document } = mount("fachmeister.eu", "/de", '<main><h1>Home</h1><section class="country-home-tips"><h2>Existing title</h2><a href="#/de/tipps-tricks">Existing link</a></section></main>');
  assert.equal(document.querySelectorAll(".country-home-tips").length, 1);
  assert.equal(document.querySelector(".country-home-tips a").getAttribute("href"), "#/de/tipps-tricks");
  assert.equal(document.querySelector("h2").textContent, "Existing title");
});
for (const route of ["/admin", "/tips", "/tips/example", "/at/tipps-tricks"]) test(`not a homepage: ${route}`, () => {
  assert.equal(mount("fachmeister.eu", route).document.querySelectorAll("[data-country-home-notes]").length, 0);
});
test("Hungarian reference is not duplicated", () => {
  assert.equal(mount("szakmester.hu", "/").document.querySelectorAll("[data-country-home-notes]").length, 0);
});
test("navigation removes generated sections instead of leaving stale headings", () => {
  const { document, context, run } = mount("werkbijons.eu", "/");
  context.location.hash = "#/tips";
  run();
  assert.equal(document.querySelectorAll("[data-country-home-created]").length, 0);
  assert.equal(document.querySelectorAll("[data-country-home-notes]").length, 0);
});
