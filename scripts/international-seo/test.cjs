const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),{execFileSync}=require("node:child_process");
const {build}=require("./model.cjs"),{patchGuard,patchDocumentGuard}=require("./release.cjs");
const model=build(JSON.parse(fs.readFileSync("generated-artifacts/international-seo/baseline.json")));
const fixture=`<!doctype html><html><head><title>Original</title><title>Duplicate</title>
<meta content="A vakman's original description" name="description"><meta name="description" content="duplicate">
<meta property="og:url" content="https://wrong.invalid/">
<link href="https://wrong.invalid/" rel='canonical'><link rel="canonical" href="https://wrong.invalid/2">
<link href="https://wrong.invalid/" hreflang="de-DE" rel="alternate">
<link rel="stylesheet" href="/keep.css"></head><body><h1>Approved content</h1><a href="/existing">Existing menu</a></body></html>`;
function render(site,uri,html=fixture){
 const config={...model,site:site.site,domain:site.domain,script:"/js/international-seo-test.js"};
 const input=JSON.stringify({config,uri,html});
 return execFileSync("php",["-r",'require $argv[1];$v=json_decode(stream_get_contents(STDIN),true); echo \\Szakmester\\InternationalSeo\\render($v["html"],$v["config"],$v["uri"]);',__dirname+"/render.php"],{input,encoding:"utf8",maxBuffer:2*1024*1024});
}
function canonical(html){return html.match(/<link rel="canonical" href="([^"]+)"/)[1].replaceAll("&amp;","&");}
test("all twelve countries and both Serbian scripts have reciprocal core-page clusters",()=>{
 for(const language of new Set(model.rows.map(r=>r.language))){
  const rows=model.rows.filter(r=>r.language===language);
  assert.equal(new Set(rows.map(r=>r.title)).size,rows.length,language+" duplicate page titles");
 }
 for(const f of ["home","categories","masters","jobs","seeking","tips","about","contact","masterAds"]){
  const rows=model.rows.filter(r=>r.family===f);assert.equal(rows.length,13,f);
  for(const r of rows){assert.equal(r.alternates.length,13);assert.equal(new Set(r.alternates.map(a=>a.language)).size,13);
   assert(r.alternates.some(a=>a.language===r.language&&a.url==="https://www."+r.domain+r.path));
   for(const a of r.alternates){const other=rows.find(x=>x.language===a.language);assert(other.alternates.some(x=>x.language===r.language&&x.url==="https://www."+r.domain+r.path));}
  }
 }
 assert(!model.rows.some(r=>r.domain==="mastrolavoro.it"));
});
test("every known page has one canonical, title and description; body is unchanged",()=>{
 for(const row of model.rows){
  const html=render(row,row.path);
  assert.equal((html.match(/rel="canonical"/g)||[]).length,1,row.path);
  assert.equal((html.match(/<title>/g)||[]).length,1);
  assert.equal((html.match(/name="description"/g)||[]).length,1);
  assert.equal(canonical(html),"https://www."+row.domain+row.path);
  assert.equal(html.split("</head>")[1],fixture.split("</head>")[1]);
  assert(html.includes('/keep.css'));
  assert(html.includes(row.name));
 }
});
test("idempotent renderer and public-guard integration",()=>{
 const m=model.markets[0],once=render(m,"/tippek-trukkok");
 assert.equal(render(m,"/tippek-trukkok",once),once);
 const g="function protectHtml(string $html): string\n{\n return $html;\n}";
 assert.equal(patchGuard(patchGuard(g)),patchGuard(g));
 assert.throws(()=>patchGuard("unreviewed format"));
 const doc="function guardPublicDocument(): Middleware\n{\n return new Middleware();\n}";
 assert.equal(patchDocumentGuard(patchDocumentGuard(doc)),patchDocumentGuard(doc));
 for(const site of new Set(model.markets.map(m=>m.site))){
  const source=fs.readFileSync("artifacts/"+site+"/public/php/content-protection/guard.php","utf8");
  execFileSync("php",["-l"],{input:patchDocumentGuard(patchGuard(source)),encoding:"utf8"});
 }
});
test("tracking and secrets excluded; public identity and safe city preserved",()=>{
 const m=model.markets[0];
 const html=render(m,"/munkaborze?id=42&city=Budapest&utm_source=ads&token=NEVERPUBLISH&next=https://evil.invalid");
 assert.equal(canonical(html),"https://www.szakmester.hu/munkaborze?city=Budapest&id=42");
 assert(!html.includes("NEVERPUBLISH"));assert(html.includes("Budapest"));
 assert(!html.includes('<link rel="alternate"'));
 assert.equal(canonical(render(m,"/belepes?token=secret&id=42")),"https://www.szakmester.hu/belepes");
 assert(!render(m,"/belepes").includes('<link rel="alternate"'));
 assert.equal(canonical(render(m,"/php/master-profile-view.php?country=hu&slug=example&utm_source=mail")),"https://www.szakmester.hu/php/master-profile-view.php?country=hu&slug=example");
});
test("unverified leaf records are not matched to foreign homepages",()=>{
 const m=model.markets[0],html=render(m,"/szakmesterek/example-profile");
 assert(!html.includes('<link rel="alternate"'));
 assert.equal(canonical(html),"https://www.szakmester.hu/szakmesterek/example-profile");
});
test("selected category and geography preserve record-specific renderer metadata",()=>{
 const m=model.markets[0],html=render(m,"/munkaborze?category=Villanyszerelő&city=New%20York");
 assert(html.includes("Villanyszerelő"));assert(html.includes("New York"));
 assert.equal(canonical(html),"https://www.szakmester.hu/munkaborze?category=Villanyszerel%C5%91&city=New%20York");
 const detail=render(m,"/munkaborze?categoryId=1",fixture.replace("Original","Villanyszerelő állások Budapesten"));
 assert(detail.includes("Villanyszerelő állások Budapesten — Magyarország"));
});
test("non-HTML data and approved noscript/body content remain untouched",()=>{
 assert.equal(render(model.markets[0],"/","{\"published\":true}"),"{\"published\":true}");
 const original=fixture.replace("Original","A &amp; B").replace("<h1>","<noscript>Important existing content</noscript><h1>");
 const html=render(model.markets[0],"/unpaired",original);
 assert(html.includes("A &amp; B — Magyarország"));
 assert(html.includes("vakman&#039;s original description"));
});
test("runtime source handles client-side navigation and has no location-based redirects",()=>{
 const code=fs.readFileSync(__dirname+"/client.js","utf8");
 execFileSync("node",["--check",__dirname+"/client.js"]);
 assert(code.includes('addEventListener("hashchange"'));
 assert(code.includes('addEventListener("popstate"'));
 assert(!code.includes("location.href="));
 assert(!code.includes("innerHTML"));
});
