"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const { inspect, publicAsset, bundleDependencies } = require("./country-source-parity-audit.cjs");

test("entry references do not claim functioning behavior or complete parity", () => {
  const report = inspect('<html lang="pl"><script src="/js/job-search-live-v1.js"></script></html>', "https://www.dobrymistrz.pl");
  assert.equal(report.language, "pl");
  assert.equal(report.features.jobSearch.status, "entry-reference");
  assert.equal(report.features.jobSearch.functionalVerification, "not-verified");
  assert.equal(report.completeParity, false);
});
test("lazy original-source references are not mislabeled as missing", () => {
  const report = inspect("<html></html>", "https://www.masterbun.ro", ['const scripts=["job-seeker-toolkit-v1.js","primary-unified-map-search.js"]']);
  assert.equal(report.features.jobSeekerResources.status, "bundle-reference");
  assert.equal(report.features.nationalMap.status, "source-reference");
  assert.equal(report.completeParity, false);
});
test("private, cross-origin and non-asset references are excluded", () => {
  const origin = "https://www.szakmester.hu";
  for (const uri of ["/admin/private.js", "/uploads/a.js", "/php/member.php", "https://other.test/public.js"]) {
    assert.equal(publicAsset(uri, origin), null);
  }
  assert.equal(publicAsset("/php/category-extension/glyphs.js", origin).pathname, "/php/category-extension/glyphs.js");
});
test("an inline multilingual map is recognized without copying its data", () => {
  const result = inspect('<html lang="de"><script data-unified-map-search="v1">networkMapFinder()</script></html>', "https://www.fachmeister.eu");
  assert.equal(result.features.nationalMap.status, "source-reference");
});

test("public split chunks are discovered without crawling APIs or same-name scripts", () => {
  const source = 'import("./AppStatic-Ab123456.js");const deps=["assets/index-XY123456.js",'
    + '"/assets/lib-Zz123456.js","./job-search-live-v1.js","/php/member.php"];';
  assert.deepEqual(bundleDependencies(source, "https://www.masterbun.ro/assets/index-Start123.js"), [
    "https://www.masterbun.ro/assets/AppStatic-Ab123456.js",
    "https://www.masterbun.ro/assets/index-XY123456.js",
    "https://www.masterbun.ro/assets/lib-Zz123456.js",
  ]);
});
