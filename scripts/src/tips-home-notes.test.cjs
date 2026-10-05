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
for (const route of ["/admin", "/tips/example", "/at/tipps-tricks/example"]) test(`not an eligible guide: ${route}`, () => {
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
  assert.equal(document.querySelectorAll("[data-country-tip-notes] > article").length, 6);
  assert.equal(document.querySelector("[data-country-tips-created]").dataset.notesRoute, "/tips");
});
for (const [host, route, lang] of [
  ["szakmester.hu", "/tippek-trukkok", "hu"], ["fachmeister.eu", "/at/tipps-tricks", "de"],
  ["fachmeister.eu", "/de/tipps-tricks", "de"], ["mojmajstor.eu", "/savjeti", "hr"],
  ["mojmajstor.eu", "/srbija/saveti", "sr"], ["mojmajstor.eu", "/slovenija/nasveti", "sl"],
  ["mojmajstor.eu", "/bosna/savjeti", "bs"], ["mojmajstor.eu", "/makedonija/soveti", "mk"],
  ["werkbijons.eu", "/tips", "nl"], ["masterbun.ro", "/sfaturi", "ro"],
  ["dobrymistrz.pl", "/porady", "pl"], ["mastrolavoro.it", "/consigli", "it"]
]) test(`${host}${route}: homepage snippets also visible on the tips list, articles preserved`, () => {
  const { document, run } = mount(host, route, '<main><header><h1>Tips</h1></header><article data-published-article>Existing article</article></main>');
  assert.equal(document.querySelectorAll("[data-country-tip-notes] > article").length, 6);
  assert.equal(document.querySelector("[data-country-tip-notes]").lang, lang);
  assert.equal(document.querySelector("[data-published-article]").textContent, "Existing article");
  run();assert.equal(document.querySelectorAll("[data-country-tip-notes]").length, 1);
});
test("German article hub without a main element also gets the guide", () => {
  const {document} = mount("fachmeister.eu","/at/tipps-tricks",'<section class="country-public-hero"><h1>Tipps</h1></section><section class="country-article-hub"><h2>Existing tips</h2><a href="#/at/tipps-tricks/example">Existing link</a></section>');
  assert.equal(document.querySelectorAll("[data-country-tip-notes] > article").length,6);
  assert.equal(document.querySelector(".country-article-hub a").textContent,"Existing link");
});
test("static preview route keeps its existing informational guide", () => {
  const cards = Array.from({length:6}, (_,i)=>`<article>Tip ${i+1}</article>`).join("");
  const {document} = mount("masterbun.ro","/sfaturi/index.html",`<main><h1>Sfaturi</h1><div data-country-tip-notes="true" data-notes-route="/sfaturi" lang="ro">${cards}</div></main>`);
  assert.equal(document.querySelectorAll("[data-country-tip-notes] > article").length,6);
});
