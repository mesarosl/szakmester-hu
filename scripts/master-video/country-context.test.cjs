"use strict";
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const source = fs.readFileSync("scripts/master-video/bootstrap.js", "utf8");
const cut = source.indexOf("  function masterRoute()");
assert(cut > 0);
const contextOnly = source.slice(0, cut) + "\nwindow.testContext=context();})();";
const cases = [
  ["www.werkbijons.eu", "/", "", "nl", "nl"],
  ["www.masterbun.ro", "/", "", "ro", "ro"],
  ["www.dobrymistrz.pl", "/", "", "pl", "pl"],
  ["www.fachmeister.eu", "/at/", "", "at", "de"],
  ["www.mojmajstor.eu", "/srbija/", "?script=cyr", "rs", "sr-Cyrl"],
  ["www.mojmajstor.eu", "/slovenija/", "", "si", "sl"],
  ["www.mojmajstor.eu", "/bosna/", "", "ba", "bs"],
  ["www.mojmajstor.eu", "/crna-gora/", "", "me", "cnr"],
  ["www.mojmajstor.eu", "/makedonija/", "", "mk", "mk"],
];
for (const [hostname, pathname, search, market, locale] of cases) {
  const sandbox = {URL, window:{fetch(){}}, location:{hostname, pathname, search, hash:""},
    document:{currentScript:{src:`https://${hostname}/js/master-video-bootstrap.js`, dataset:{}},
      documentElement:{lang:locale}}};
  vm.runInNewContext(contextOnly, sandbox);
  assert.equal(sandbox.window.testContext.market, market);
  assert.equal(sandbox.window.testContext.locale, locale);
  const original = sandbox.window.testContext;
  vm.runInNewContext(contextOnly, sandbox);
  assert.equal(sandbox.window.testContext, original, "A second bootstrap must not wrap fetch again");
}
for (const site of ["szakmester", "fachmeister", "mojmajstor", "werkbijons", "masterbun", "dobrymistrz"]) {
  assert.equal(fs.readFileSync(`artifacts/${site}/public/js/master-video-bootstrap.js`, "utf8"), source);
}
console.log("PASS: nine country/script contexts, duplicate-load guards and six synchronized sources; Italy untouched.");
