"use strict";
const fs = require("node:fs");
const vm = require("node:vm");
const assert = require("node:assert/strict");
const os = require("node:os");
const path = require("node:path");
const { spawnSync } = require("node:child_process");
const publicRoot = "artifacts/szakmester/public";
const source = fs.readFileSync(publicRoot + "/js/hu-category-public.js", "utf8");
const helper = source.match(/function finderLink\(anchor\)\{[\s\S]*?\n  \}/)?.[0];
assert.ok(helper);
const origin = "https://www.szakmester.hu";
const parent = "belsoepitesz", child = "3d-latvanytervezes-es-fotorealisztikus-kepek";
const context = { URL, config: { page: { categorySlug: parent, subcategorySlug: child,
  finder: `/szakmesterek/${parent}?subcategory=${child}` } },
  location: { origin, href: `${origin}/szakember-kategoria-mester-kategoriak-mestersegek-leirasai/${parent}/${child}` } };
vm.createContext(context);
vm.runInContext(helper + "; globalThis.repairFinder=finderLink;", context);
for (const href of [
  `${origin}/szakmesterek/${parent}`,
  `${origin}/szakmesterek_mesterek_szakemberek_szakik_jomesterek_joszakember_ugyes-mester/${parent}`,
  `${origin}/#/szakmesterek_mesterek_szakemberek_szakik_jomesterek_joszakember_ugyes-mester?category=${parent}&county=Pest`,
]) {
  const anchor = { href, setAttribute(k, v) { this[k] = v; } };
  assert.equal(context.repairFinder(anchor), true);
  assert.equal(new URL(anchor.href).searchParams.get("subcategory"), child);
  if (href.includes("county")) assert.equal(new URL(anchor.href).searchParams.get("county"), "Pest");
  assert.equal(anchor["data-hu-category-finder"], "");
}
for (const href of [`${origin}/szakmesterek`, `${origin}/szakmesterek/masik`, "https://example.com/szakmesterek/belsoepitesz"]) {
  assert.equal(context.repairFinder({ href }), false, "Unrelated navigation must remain intact.");
}
const inventory = JSON.parse(fs.readFileSync("generated-artifacts/szakmester-category-full-audit/inventory.json", "utf8"));
const root = fs.mkdtempSync(path.join(os.tmpdir(), "hu-category-identities-"));
try {
  fs.mkdirSync(root + "/data"); fs.mkdirSync(root + "/admin-data");
  fs.writeFileSync(root + "/data/categories.json", JSON.stringify(inventory.categories));
  fs.writeFileSync(root + "/admin-data/category-pages.json", JSON.stringify(inventory.pages));
  fs.writeFileSync(root + "/admin-data/subcategories.json", JSON.stringify(inventory.subcategories.map(s => ({ ...s,
    description: `${s.name}: fixture description for identity verification. No production catalogue data is written.` }))));
  const routes = inventory.categories.map(c => [c.slug, null]).concat(inventory.subcategories.map(s => [s.parentSlug, s.slug]));
  const php = `require ${JSON.stringify(path.resolve(publicRoot + "/php/hu-route-integrity.php"))};
    $routes=json_decode(${JSON.stringify(JSON.stringify(routes))},true);
    foreach($routes as [$parent,$child]){
      $path="/szakember-kategoria-mester-kategoriak-mestersegek-leirasai/".$parent.($child?"/".$child:"");
      $m=huAuditCategoryMetadata($path,${JSON.stringify(root)});
      if(!$m||$m["categorySlug"]!==$parent||($m["subcategorySlug"]??null)!==$child)throw new RuntimeException("Wrong identity");
    } echo count($routes)." exact parent/child identities passed";`;
  const result = spawnSync("php", ["-r", php], { encoding: "utf8" });
  assert.equal(result.status, 0, result.stderr);
  console.log("PASS", result.stdout);
} finally { fs.rmSync(root, { recursive: true, force: true }); }
console.log("PASS child finder links retain subcategory and county; unrelated links untouched.");
