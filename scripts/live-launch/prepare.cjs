"use strict";
const fs=require("node:fs/promises"),path=require("node:path"),{execFileSync}=require("node:child_process");
const {connect,read,sha}=require("../daily-tips/remote.cjs");
const out="generated-artifacts/hu-live-launch",root="/szakmester.hu/public_html";
const notice="A szakmester.hu élesben működik, a regisztráció nyitva áll. A nyilvános profilok és hirdetések adminisztrátori jóváhagyás után jelennek meg.";
function copy(s){
 return s.replaceAll("Novemberben kezdünk. E-mailes regisztráció már elérhető; a nyilvános profilokhoz és hirdetésekhez külön jóváhagyás szükséges.",notice)
 .replaceAll("Az új mesterregisztráció jelenleg szünetel. A tervezett három fizetős csomag időtartama 12 hónap; az adatok és a kért csomag beküldése később sem jelent automatikus aktiválást vagy azonnali megjelenést. A kérelmet a","A mesterregisztráció nyitva áll. A három fizetős csomag időtartama 12 hónap; a beküldés nem jelent automatikus aktiválást vagy azonnali nyilvános megjelenést. A kérelmet a")
 .replace(/<script\b[^>]*src=["']?[^"'\s>]*\/proba-test-ads[^"'\s>]*["']?[^>]*>\s*<\/script>/gi,"")
 .replace(/<link\b[^>]*href=["'][^"']*\/proba-test-ads[^"']*["'][^>]*>/gi,"");
}
async function main(){
 const inventory=JSON.parse(await fs.readFile("generated-artifacts/szakmester-source-inventory/inventory.json"));
 const baseline=JSON.parse(await fs.readFile(out+"/baseline.json"));
 const names=new Set([...baseline.map(f=>f.path),...inventory.files.filter(f=>/\.html$/.test(f.path)||/^js\/worker-promo-ads[^/]*\.js$/.test(f.path)).map(f=>f.path),"js/platform-shell-v1.js","php/platform-ad-page-shell.php","php/master-suite-market-view.php","php/templates/market-site-info-strip.html","data/worker-promo-ads.json"]);
 let c=await connect(),n=0;const before=new Map();
 try{for(const file of names){
  let b=await fs.readFile(out+"/before/"+file).catch(()=>null);
  if(!b){if(n++&&n%20===0){c.close();c=await connect();}b=await read(c,root+"/"+file);if(!b)continue;await fs.mkdir(path.dirname(out+"/before/"+file),{recursive:true,mode:0o700});await fs.writeFile(out+"/before/"+file,b,{mode:0o600});}
  before.set(file,b);
 }}finally{c.close();}
 const changes=new Map(),remove=[];
 const set=(file,b)=>{if(!Buffer.isBuffer(b))b=Buffer.from(b);if(!before.get(file)?.equals(b))changes.set(file,b);};
 for(const[file,b]of before){
  if(/\.(?:html|php|js)$/.test(file))set(file,copy(b.toString()));
 }
 const settlements=JSON.parse(before.get("data/hu-master-trial-settlements.json"));
 if(settlements.isTest!==true||settlements.enabled!==true||!Array.isArray(settlements.settlements))throw Error("Synthetic settlement catalog contract changed");
 // Keep the real geographic directory: job validation depends on it.
 set("data/hu-settlements.json",JSON.stringify({version:1,source:"Hungarian public settlement directory",sources:settlements.sources||[],settlements:settlements.settlements}));
 const job=before.get("php/hu-job-board-core.php").toString();
 if(!job.includes("/data/hu-master-trial-settlements.json"))throw Error("Geographic dependency missing");
 set("php/hu-job-board-core.php",job.replaceAll("/data/hu-master-trial-settlements.json","/data/hu-settlements.json"));
 const map=before.get("php/map-master-search.php").toString();
 const withoutTrials=map.replace(/^require_once __DIR__\.'\/hu-master-trial-listings\.php';\s*\n\$items=array_merge\(\$items,huMasterTrialRows\(dirname\(__DIR__\)\)\);\s*\n/m,"");
 if(withoutTrials===map)throw Error("Live trial join contract changed");
 set("php/map-master-search.php",withoutTrials);
 set("php/map-activity-demos.php","<?php\ndeclare(strict_types=1);\n/** Live HU statistics contain no synthetic listings. Kept for existing callers. */\nfunction huMapPublicDemoRows(string $root): array { return ['masters'=>[], 'workers'=>[]]; }\n");
 const demo=JSON.parse(before.get("data/proba-test-ads.json"));
 if(demo.items?.length!==6||demo.items.some(r=>r.isTest!==true))throw Error("Campaign includes non-test records; refusing deletion");
 const workers=JSON.parse(before.get("data/worker-promo-ads.json"));
 const isSynthetic=r=>r?.isTest===true||r?.isFictional===true||r?.status==="demo";
 const originalWorkerCount=workers.records.length;
 workers.records=workers.records.filter(r=>!isSynthetic(r));
 if(workers.anonymousExample&&isSynthetic(workers.anonymousExample))delete workers.anonymousExample;
 workers.live=true;
 set("data/worker-promo-ads.json",JSON.stringify(workers));
 for(const[file,b]of before)if(/^js\/worker-promo-ads[^/]*\.js$/.test(file)){
  let s=b.toString();
  if(!s.includes("function internationalRows(data,locale)"))throw Error("Worker renderer contract changed");
  s=s.replace("function internationalRows(data,locale) {","function internationalRows(data,locale) {\n    if (data.live === true) return [];");
  s=s.replace("const data = await response.json();","const data = await response.json();\n          if (Array.isArray(data.records)) { data.records = data.records.filter(r => r?.isTest !== true && r?.isFictional !== true && r?.status !== 'demo'); data.live = true; delete data.anonymousExample; }");
  s=s.replace("Array.isArray(data.categories) && data.anonymousExample","Array.isArray(data.categories) && (data.live === true || data.anonymousExample)");
  s=s.replace('safeHref(record?.registrationUrl)||null','safeHref(record?.registrationUrl)||(country==="hu"?"/registration.php?country=hu&role=worker":null)');
  set(file,s);
 }
 // Retain inert compatibility endpoints for old cached HTML, but remove all data.
 for(const file of before.keys())if(/^js\/proba-test-ads[^/]*\.js$/.test(file))set(file,'"use strict";/* Retired synthetic campaign. No data, listeners or network requests. */\n');
 let index=changes.get("index.php")?.toString()||before.get("index.php").toString();
 index=index.replace(/^ if\(!str_contains\(\$html,"data-proba-loader"\)\).*\n/m,"");
 index=index.replaceAll("A szakmesterprofilok nyilvános megjelenítése jelenleg szünetel.","A jóváhagyott szakmesterhirdetések a szakemberkeresőben és saját nyilvános adatlapjukon érhetők el.")
 .replaceAll("A munkahirdetések nyilvános megjelenítése jelenleg szünetel.","A jóváhagyott munkahirdetések a Munkabörzén érhetők el.");
 set("index.php",index);
 // Fresh URLs prevent old browser/CDN copies restoring retired examples or notices.
 const revision=sha(Buffer.concat([...changes.values()])).slice(0,12);
 for(const[file,b]of before)if(/\.(?:html|php)$/.test(file)){
  let s=(changes.get(file)||b).toString();
  s=s.replace(/((?:src|href)=["']?\/js\/(?:public-launch-v1|worker-promo-ads)[^"'\s?<>]*\.js)(?:\?[^"'\s<>]*)?/g,"$1?live="+revision);
  set(file,s);
 }
 remove.push("data/proba-test-ads.json","data/hu-master-trial-settlements.json","php/hu-master-trial-listings.php","css/proba-test-ads.css");
 for(const[file,b]of changes){
  const dest=out+"/after/"+file;await fs.mkdir(path.dirname(dest),{recursive:true,mode:0o700});await fs.writeFile(dest,b,{mode:0o600});
  if(file.endsWith(".php"))execFileSync("php",["-l",dest],{stdio:"pipe"});
  if(file.endsWith(".js"))execFileSync("node",["--check",dest],{stdio:"pipe"});
  if(file.endsWith(".json"))JSON.parse(b);
 }
 const plan={at:new Date().toISOString(),changes:[...changes].map(([file,b])=>({file,before:before.has(file)?sha(before.get(file)):null,after:sha(b)})),remove:remove.map(file=>({file,before:sha(before.get(file))})),deletedSynthetic:{settlementProfiles:settlements.settlements.length+11,campaignAds:demo.items.length,workerAds:originalWorkerCount-workers.records.length,anonymousWorker:!!JSON.parse(before.get("data/worker-promo-ads.json")).anonymousExample&&!workers.anonymousExample},realStoresTouched:false};
 await fs.writeFile(out+"/plan.json",JSON.stringify(plan,null,2),{mode:0o600});
 console.log(JSON.stringify({changes:plan.changes.length,remove,deletedSynthetic:plan.deletedSynthetic}));
}
if(require.main===module)main().catch(e=>{console.error("Prepare failed:",e.message);process.exitCode=1;});
module.exports={copy,notice};
