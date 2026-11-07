"use strict";
const assert = require("node:assert/strict"), fs = require("node:fs"), os = require("node:os"), path = require("node:path");
const { spawnSync } = require("node:child_process");
const inventory = JSON.parse(fs.readFileSync("generated-artifacts/szakmester-category-full-audit/inventory.json", "utf8"));
const root = fs.mkdtempSync(path.join(os.tmpdir(), "hu-category-queries-"));
try {
  for (const folder of ["php", "data", "admin-data"]) fs.mkdirSync(root + "/" + folder);
  fs.copyFileSync("artifacts/szakmester/public/php/category-pages.php", root + "/php/category-pages.php");
  fs.writeFileSync(root + "/data/categories.json", JSON.stringify(inventory.categories));
  fs.writeFileSync(root + "/admin-data/category-pages.json", JSON.stringify(inventory.pages));
  function query(params) {
    const code = `$_GET=json_decode(${JSON.stringify(JSON.stringify(params))},true);require ${JSON.stringify(root + "/php/category-pages.php")};`;
    const run = spawnSync("php", ["-r", code], { encoding: "utf8", maxBuffer: 8 * 1024 * 1024 });
    assert.equal(run.status, 0, run.stderr); assert.equal(run.stderr, "");
    return { data: JSON.parse(run.stdout), bytes: Buffer.byteLength(run.stdout) };
  }
  const all = query({}), summary = query({ view: "summary" });
  assert.equal(all.data.length, inventory.categories.length);
  assert.equal(summary.data.length, all.data.length);
  assert.deepEqual(summary.data.map(p => p.slug), all.data.map(p => p.slug));
  assert.ok(summary.bytes < all.bytes / 4, "The list view must not download unused long bodies and international dictionaries.");
  for (const row of all.data) {
    const selected = query({ slug: row.slug });
    assert.deepEqual(selected.data, row, "A focused query must preserve all fields of the matching approved page.");
  }
  assert.ok(query({ slug: "not-an-approved-category" }).data.error);
  assert.ok(query({ slug: ["invalid"] }).data.error);
  console.log(`PASS all ${all.data.length} focused public descriptions; default API unchanged; summary ${summary.bytes}/${all.bytes} bytes.`);
} finally { fs.rmSync(root, { recursive: true, force: true }); }
