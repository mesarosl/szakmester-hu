"use strict";
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const { parseHTML } = require("../node_modules/linkedom");
const catalog = require("./catalog.cjs");
const wait = () => new Promise(resolve => setTimeout(resolve, 25));

async function fixture(source, address, markup) {
  const { window } = parseHTML("<html><head></head><body>" + markup + "</body></html>");
  const document = window.document, events = new Map(), url = new URL(address);
  const localWindow = {
    __probaTestAdsInstalled: false,
    addEventListener(type, fn) { events.set(type, fn); },
  };
  Object.defineProperty(document, "currentScript", { value: { src: url.origin + "/js/proba-test-ads.js" } });
  // Only the canonical HU renderer uses its existing native layout owner.
  if (url.hostname === "www.szakmester.hu") localWindow.HuHomeMastersStrip = {
    parent: () => document.querySelector("[data-hu-map-react]"),
    prepare: section => section.setAttribute("data-hu-home-masters-strip", "true"),
  };
  const requests = [];
  vm.runInNewContext(source, {
    window: localWindow, document, Element: window.Element, URL, URLSearchParams,
    location: url, history: { replaceState() {}, state: {} }, console,
    fetch: async (input, options) => {
      requests.push({ input: String(input), options });
      return { ok: true, json: async () => structuredClone(catalog) };
    },
    requestAnimationFrame: fn => setTimeout(fn, 0),
    MutationObserver: window.MutationObserver, setTimeout,
    getComputedStyle: element => ({ order: element.dataset.testOrder || "0" }),
  });
  await wait();
  return { document, events, requests };
}

(async () => {
  const source = fs.readFileSync("artifacts/fachmeister/public/js/proba-test-ads.js", "utf8");
  for (const address of [
    "https://www.fachmeister.eu/#/at", "https://www.fachmeister.eu/at/#/at/",
    "https://www.fachmeister.eu/de/", "https://www.fachmeister.eu/#/de",
  ]) {
    const { document, requests } = await fixture(source, address,
      '<main><h1 id="hero">Hero</h1><section class="fach-home-browse" id="map" data-test-order="4">Map and search</section><section id="news">News</section></main><footer>Footer</footer>');
    const map = document.getElementById("map"), hero = document.getElementById("hero");
    const section = document.querySelector("[data-proba-test-ads]");
    assert.equal(map.nextElementSibling, section, address);
    assert.equal(section.nextElementSibling.id, "news");
    assert.equal(section.style.order, "4", "Native cards must follow the map's visual flex/grid order");
    assert.equal(document.querySelectorAll("[data-proba-kind]").length, 6);
    assert.equal(hero.parentElement.firstElementChild, hero);
    assert.equal(document.body.lastElementChild.tagName, "FOOTER");
    assert(requests.every(request => request.options.credentials === "omit" && !request.options.method));
    // Keep the same native cards when the map is asynchronously replaced.
    const newMap = document.createElement("section");
    newMap.className = "fach-home-browse"; newMap.id = "new-map";
    document.getElementById("news").after(newMap);
    map.remove();
    await wait();
    assert.equal(newMap.nextElementSibling, section);
    assert.equal(section.style.order, "0", "Replacement map may belong to another layout order");
    assert.equal(document.querySelectorAll("[data-proba-test-ads]").length, 1);
  }
  const late = await fixture(source, "https://www.fachmeister.eu/at",
    '<main><h1 id="hero">Hero</h1><p id="original">Original</p></main><footer>Footer</footer>');
  const original = late.document.getElementById("original");
  const section = late.document.querySelector("[data-proba-test-ads]");
  assert.equal(late.document.querySelector("main").firstElementChild.id, "hero");
  const map = late.document.createElement("section"); map.className = "fach-home-browse";
  original.after(map);
  await wait();
  assert.equal(map.nextElementSibling, section);
  assert.equal(late.document.getElementById("original"), original);

  const canonical = fs.readFileSync(__dirname + "/public.js", "utf8");
  const hu = await fixture(canonical, "https://www.szakmester.hu/",
    '<main><h1>Hero</h1><div data-hu-map-react>HU map</div><section id="news">News</section></main><footer>Footer</footer>');
  assert.equal(hu.document.querySelector("[data-proba-test-ads]").parentElement,
    hu.document.querySelector("[data-hu-map-react]"));
  assert(hu.document.querySelector("[data-hu-home-masters-strip]"));
  console.log("PASS: AT/DE clean and hash home placement, late/replaced map, original nodes, six cards, read-only requests and unchanged HU layout owner.");
})().catch(error => { console.error(error); process.exitCode = 1; });
