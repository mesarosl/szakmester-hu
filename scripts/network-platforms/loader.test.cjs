"use strict";
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const {parseHTML} = require("linkedom");
const source = fs.readFileSync("scripts/network-platforms/current-loader.js", "utf8");
for (const hostname of ["www.fachmeister.eu","www.mojmajstor.eu","www.werkbijons.eu","www.masterbun.ro","www.dobrymistrz.pl","unrelated.invalid"]) {
  const {document} = parseHTML(`<html><head><script src="https://${hostname}/js/platform-shell-v1.js?v=content-hash"></script><script src="https://${hostname}/js/community-forms.js?v=old"></script></head><body><main>Native country content</main></body></html>`);
  Object.defineProperty(document, "currentScript", {value:document.querySelector("script")});
  const context = {document, location:{hostname}, window:{}, URL};
  vm.runInNewContext(source, context);
  const scripts = [...document.querySelectorAll("[data-country-current-loader]")];
  if (hostname === "unrelated.invalid") {
    assert.equal(scripts.length, 0);
    assert.equal(document.querySelector("link"), null);
    continue;
  }
  assert.equal(scripts.length, 8);
  assert(document.querySelector('script[src*="registration-loader.js"]'));
  assert(scripts.every(script => script.src.endsWith("?v=content-hash")));
  assert.equal(document.querySelectorAll('script[src*="community-forms.js"]').length, 1);
  assert(document.querySelector('link[data-country-surface-parity]').href.endsWith("?v=content-hash"));
  vm.runInNewContext(source, context);
  assert.equal(document.querySelectorAll("[data-country-current-loader]").length, 8);
  assert.equal(document.querySelector("main").textContent, "Native country content");
}
console.log("PASS: five country deep-link loaders, existing script preservation, inherited cache versions, duplicate guards, unrelated-host isolation and native DOM preservation.");
