const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs/promises"),os=require("node:os"),path=require("node:path");
const sharp=require("../node_modules/sharp"),{execFileSync}=require("node:child_process");
const {markets,quota,localDate}=require("./markets.cjs"),{adminPatch}=require("./bootstrap.cjs");
test("one-a-day phase rotates through all topics, not only every third topic",()=>{
 const {topicIndex}=require("./run.cjs");
 assert.deepEqual([1,2,3].map(s=>topicIndex("2026-10-06",s)),[0,1,2]);
 assert.deepEqual([1,2,3].map(s=>topicIndex("2026-10-07",s)),[3,4,5]);
 assert.equal(new Set(["09","10","11","12","13","14"].map(d=>topicIndex("2026-10-"+d,1))).size,6);
});
test("all 12 public routes, encoded Cyrillic and country aliases select the right archive",async()=>{
 const vm=require("node:vm");
 const source=(await fs.readFile(__dirname+"/client.js","utf8"))
  .replace("/*__MARKETS__*/[]",JSON.stringify(markets))
  .replace("new MutationObserver(queue)","window.testContext=context;return;new MutationObserver(queue)");
 function route(m,pathname){
  const window={},location={pathname:new URL("https://www."+m.domain+pathname).pathname,hash:"",search:"",hostname:"www."+m.domain};
  vm.runInNewContext(source,{URL,window,location,document:{currentScript:{src:"https://www."+m.domain+"/js/archive.js"},querySelector:()=>null,addEventListener:()=>{}}});
  return window.testContext();
 }
 for(const m of markets){
   const c=route(m,"/"+m.route);
   assert.equal(c.country,m.country);
   const labels=JSON.parse(await fs.readFile(__dirname+"/labels.json"));
   assert(labels[c.locale]?.[0],"Missing native title for "+m.country);
   const home="/"+(m.route.includes("/")&&!["nl","ro","pl"].includes(m.country)?m.route.split("/")[0]:"");
   assert.equal(route(m,home).country,m.country,"Wrong home country for "+m.country);
 }
 const rs=markets.find(m=>m.country==="rs");
 assert.equal(route(rs,"/srbija/савети").locale,"sr-Cyrl");
 assert.equal(route(rs,"/rs/saveti").country,"rs");
 const mk=markets.find(m=>m.country==="mk");assert.equal(route(mk,"/mk/совети").country,"mk");
});
test("tips open accessible dialogs instead of expanding cards",async()=>{
 const source=await fs.readFile(__dirname+"/client.js","utf8");
 assert(!source.includes('el("details")'));
 assert(source.includes('el("dialog"'));
 assert(source.includes('dialog.showModal()'));
 assert(source.includes('dialog.addEventListener("cancel"'));
 assert(source.includes('aria-haspopup'));
 assert(source.includes('content.cloneNode(true)'));
});
test("daily archive is mounted in page content, not next to a footer-mounted guide",async()=>{
 const source=await fs.readFile(__dirname+"/client.js","utf8");
 assert(source.includes('heading?.closest("main")'));
 assert(source.includes('heading?.closest(".country-home-notes-section")'));
 assert(source.includes('querySelectorAll("h1,h2")'));
 assert(source.includes('style.flexDirection==="row"'));
 assert(source.includes('removeAttribute("data-daily-tips-page-layout")'));
 assert(source.includes("mountArchive(section)"));
 assert(!source.includes("anchor.after(section)"));
 assert(!source.includes("main.after(n)"));
});
test("rejected generated images are regenerated, never accepted as a fallback",async()=>{
 const {batchProcess}=require("./batch.cjs");let attempts=0;
 const images=await batchProcess([1],async()=>{
   attempts++;if(attempts===1)throw new Error("IMAGE_REVIEW_FAILED");return "approved-image";
 },{retries:1,retryable:e=>e.message==="IMAGE_REVIEW_FAILED"});
 assert.equal(attempts,2);assert.deepEqual(images,["approved-image"]);
 await assert.rejects(batchProcess([1],async()=>{throw new Error("IMAGE_REVIEW_FAILED");},
   {retries:0,retryable:()=>true}),/IMAGE_REVIEW_FAILED/);
});
test("Hungarian illustrated tyre headings say gumiabroncs",async()=>{
 const copy=JSON.parse(await fs.readFile(__dirname+"/../templates/tyre-guide/copy.json","utf8")).hu;
 assert.match(copy.title,/Gumiabroncsok/);
 assert.match(copy.sections[0][0],/gumiabroncs/);
 assert.match(copy.sections[2][0],/gumiabroncs/);
 assert(!/\bgumi\b/.test(copy.sections.map(s=>s[0]).join(" ")));
});
test("each functioning country has its own quota and timezone",()=>{
 assert.equal(markets.length,12);assert.equal(new Set(markets.map(m=>m.country)).size,12);
 assert.equal(quota("2026-10-05"),0);for(const date of["2026-10-06","2026-10-07","2026-10-08"])assert.equal(quota(date),3);
 assert.equal(quota("2026-10-09"),1);assert.equal(quota("2027-04-01"),1);
 assert.equal(localDate(new Date("2026-10-06T22:30:00Z"),"Europe/Budapest"),"2026-10-07");
});
test("admin hook is additive, idempotent and requires the actual Articles tab",()=>{
 const source="<?php elseif ($tab === 'articles'):\n $articles=[];\n?>Preserved existing editor";
 const patched=adminPatch(source);assert.equal(adminPatch(patched),patched);
 assert.equal(patched.replace("\nrequire __DIR__ . '/daily-tips-admin.php';",""),source);
 assert.throws(()=>adminPatch("Unknown legacy layout"));
});
test("isolated PHP storage rejects stale writes and preserves edits and deleted slots",async()=>{
 const dir=await fs.mkdtemp(path.join(os.tmpdir(),"daily-tips-test-"));
 try{
  for(const folder of["php","media/daily-tips","admin-data/daily-tips-private"])await fs.mkdir(dir+"/"+folder,{recursive:true});
  await fs.copyFile(__dirname+"/store.php",dir+"/php/daily-tips-store.php");
  await fs.writeFile(dir+"/php/daily-tips-markets.json",JSON.stringify(markets));
  await fs.writeFile(dir+"/media/daily-tips/11111111111111111111111111111111.webp",
   await sharp({create:{width:200,height:100,channels:3,background:"#1e3a8a"}}).webp().toBuffer());
  const output=execFileSync("php",[__dirname+"/test-store.php",dir],{encoding:"utf8"});
  assert.match(output,/PASS:/);
 }finally{await fs.rm(dir,{recursive:true,force:true});}
});
