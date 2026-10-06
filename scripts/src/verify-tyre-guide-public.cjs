const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const path = require("node:path");
const {SITES, ROOT} = require("./build-country-tips-theme.cjs");
const {sha} = require("./build-tyre-guide.cjs");
const routes={szakmester:"tippek-trukkok",fachmeister:"de/tipps-tricks",mojmajstor:"hrvatska/savjeti",werkbijons:"tips/",masterbun:"sfaturi/",dobrymistrz:"porady/"};
async function get(url) {
  const r=await fetch(url,{signal:AbortSignal.timeout(30000)});
  assert.equal(r.status,200,url);
  return Buffer.from(await r.arrayBuffer());
}
(async()=>{
  for(const [site,route] of Object.entries(routes)) {
    const domain=SITES[site],base="https://www."+domain+"/";
    const dir=path.join(ROOT,"artifacts",site,"public");
    const refs=JSON.parse(await fs.readFile(path.join(dir,"tyre-guide-manifest.json")));
    for(const file of [...refs.images,refs.js,refs.css]) {
      assert.equal(sha(await get(base+file)),sha(await fs.readFile(path.join(dir,file))),domain+"/"+file);
    }
    const html=(await get(base+route)).toString();
    assert.ok(html.includes(refs.js),domain+" tips route missing guide loader");
    assert.ok(html.includes(refs.css),domain+" tips route missing guide CSS");
    console.log("PUBLIC PASS:",domain,"3 images, translated script, CSS and tips route");
  }
  const articles=JSON.parse(await get("https://www.szakmester.hu/php/articles.php"));
  const a=articles.find(a=>a.id===23);
  assert.ok(a.image.includes("tyre-guide-season"));
  for(const image of ["season","repair","damage"])assert.ok(a.contentHtml.includes("tyre-guide-"+image));
  assert.ok(a.contentHtml.includes("DOT 2423"));
  assert.ok(a.contentHtml.includes("nincs általános november 1"));
  assert.ok(!a.contentHtml.includes("A legjobb, G legrosszabb"));
  assert.ok(!a.contentHtml.includes("gumicsere után MINDIG"));
  console.log("PUBLIC PASS: HU published article has all 3 figures and corrected advice.");
})().catch(e=>{console.error(e.message);process.exitCode=1;});
