const assert=require("node:assert/strict"),fs=require("node:fs"),p=require("./policy.cjs");
const base='<html><head><title>Existing title</title><meta name="description" content="Existing content"><meta name="robots" content="noindex,follow"></head><body><main>Original content</main></body></html>';
for(const site of Object.keys(p.markets)){
  const output=p.html(base,site,[{label:"Public page",url:"https://www."+p.markets[site]+"/public/"}]);
  assert(output.includes("<main>Original content</main>"));
  assert(output.includes("<title>Existing title</title>"));
  assert(!output.includes("noindex"));
  assert(!output.includes("data-public-crawl-navigation"));
  assert(output.includes("data-public-navigation-schema"));
  assert(output.includes('"name":"Public page"'));
  assert(output.includes('"url":"https://www.'+p.markets[site]+'/public/"'));
  assert(output.includes("js/public-launch-v1.js"));
  assert(!output.includes("data-public-launch-notice"));
  assert.equal(p.html(output,site,[{label:"Public page",url:"https://www."+p.markets[site]+"/public/"}]),output);
  assert(p.robots(site).includes("Allow: /"));
  assert(p.robots(site).includes("Disallow: /admin\n"));
  const map=p.sitemap(site,["https://www."+p.markets[site]+"/#/public","https://www."+p.markets[site]+"/admin/"]);
  assert(!map.includes("#"));assert(!map.includes("/admin/"));
}
assert(p.publicEntry("vakmensen/index.html"));
assert(!p.publicEntry("admin/index.html"));assert(!p.publicEntry("php/video/preview/index.html"));
assert(!p.publicEntry("index.html.stage-old"));
assert.equal(p.config("'enabled' => true, 'frontendEnabled' => true"),"'enabled' => false, 'frontendEnabled' => true");
assert(!require("../content-protection/integration.cjs").activatedConfig("'enabled' => false, 'frontendEnabled' => false","szakmester").includes("'enabled' => true"));
const nl=fs.readFileSync("artifacts/werkbijons/public/categorieen/index.php","utf8");
const after=p.dutchController(nl);
assert(!after.includes("root entry noindex"));
assert(after.includes("(?:noindex|index)\\b"));
assert(after.includes("$html = wbo_meta_tag($html, 'name', 'robots', 'index, follow');"));
assert(after.includes("header('X-Robots-Tag: index, follow');"));
assert(after.includes("header('X-Robots-Tag: noindex, follow');")); // Error documents stay non-indexable.
assert.equal(p.dutchController(after),after);
const hu=fs.readFileSync("artifacts/szakmester/public/index.php","utf8");
const huAfter=p.hungarianController(hu);
assert(!huAfter.includes("elseif (trim((string)($categoryPage['description']"));
assert(!huAfter.includes("elseif (trim((string)($subcategoryItem['description']"));
assert(huAfter.includes("http_response_code(404)"));assert(huAfter.includes("noindex, follow")); // Missing profiles/errors.
console.log("PASS: public crawl/meta policy, announcements, stable content, clean sitemap links, private exclusions, idempotence and error-page protection");
