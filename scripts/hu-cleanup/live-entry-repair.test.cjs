"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const { eligible } = require("./live-source-inventory.cjs");
const { repairPhp, repairHtml, repairHtaccess, OLD_PAUSE_NOTICE, CURRENT_REGISTRATION_NOTICE } = require("./live-entry-repair.cjs");

test("only known versioned code and named legacy entries are cleanup candidates", () => {
  for (const name of ["assets/index-oldHASH.js", "assets/index.oldHASH.css", "js/daily-tips-0123456789ab.js", "test.php", "index.static.html"]) assert.ok(eligible(name));
  for (const name of ["images/member.jpg", "data/profiles.json", "admin/index.php", "js/map-finder.js", "php/master-onboarding.php"]) assert.equal(eligible(name), false);
});
test("removes placeholder analytics but preserves real analytics and unrelated inline code", () => {
  const fake = '<script async src="https://www.googletagmanager.com/gtag/js?id=G-XXXXXXXXXX"></script>';
  const invalid = "<script>gtag('config', 'G-XXXXXXXXXX');gtag('config', 'AW-XXXXXXXXXX');</script>";
  const real = "<script>gtag('config', 'G-VALID123');</script>";
  const other = '<script src="/js/analytics-tracker-v2.js"></script>';
  assert.equal(repairHtml(fake + invalid + real + other), real + other);
});
test("does not remove a mixed block containing a real configured ID", () => {
  const source = "<script>gtag('config', 'G-XXXXXXXXXX');gtag('config', 'AW-XXXXXXXXXX');gtag('config', 'G-REAL123');</script>";
  assert.equal(repairHtml(source), source);
});
test("removes only the overwritten fallback and stale scripts in the 503 branch", () => {
  const source = `<?php
$htmlFile = __DIR__.'/index.html';
if (!file_exists($htmlFile)) { echo '<script src="obsolete.js"></script>'; exit; }

$html = file_get_contents($htmlFile);
// ─── Noscript blokk
$ns = 'Szakma kategoriak Szakemberek varosonkent';
$ns = 'live fallback';
require 'active.php';
echo $html;`;
  const result = repairPhp(source);
  assert.equal(result.includes("obsolete.js"), false);
  assert.equal(result.includes("Szakma kategoriak"), false);
  assert.ok(result.includes("$ns = 'live fallback'"));
  assert.ok(result.includes("require 'active.php'"));
  assert.ok(result.includes("echo $html;"));
  assert.ok(result.includes("<p>Telefon: +36 30 654 7123</p>"));
});
test("refuses unknown PHP structure", () => assert.throws(() => repairPhp("<?php echo 1;")));
test("no-JS notice matches the existing live info strip without changing account guards", () => {
  const source = `<?php
require 'account-guard.php';
if (!file_exists($htmlFile)) { echo 'old'; exit; }

$html = file_get_contents($htmlFile);
// ─── Noscript blokk
$ns = 'Szakma kategoriak Szakemberek varosonkent';
$ns = '${OLD_PAUSE_NOTICE}';
require 'approval-guard.php';`;
  const result = repairPhp(source);
  assert.ok(result.includes(CURRENT_REGISTRATION_NOTICE));
  assert.equal(result.includes(OLD_PAUSE_NOTICE), false);
  assert.ok(result.includes("require 'account-guard.php'"));
  assert.ok(result.includes("require 'approval-guard.php'"));
});
test("retirement preserves all original rewrite rules and security prefix", () => {
  const security = "# BEGIN MANAGED SECURITY BASELINE\nHeader always set X-Content-Type-Options nosniff\n# END MANAGED SECURITY BASELINE\n";
  const routes = "RewriteRule ^admin admin/index.php [L]\n";
  const output = repairHtaccess(security + routes, ["index.static.html", "test.php"]);
  assert.ok(output.startsWith(security));
  assert.ok(output.endsWith(routes));
  assert.ok(output.includes("https://www.szakmester.hu/ [R=301,L]"));
  assert.ok(output.includes("^test[.]php$ - [R=404,L]"));
  assert.throws(() => repairHtaccess(output, []));
  assert.throws(() => repairHtaccess(security, ["admin/index.php"]));
});
