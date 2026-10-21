"use strict";
const fs=require("node:fs/promises"),{Readable}=require("node:stream"),{execFileSync}=require("node:child_process");
const{connect,read,sha}=require("../daily-tips/remote.cjs");
const root="/szakmester.hu/public_html",base="artifacts/szakmester/public/";
function mergeHuMap(live,source){
 const block=text=>{const marker="/* HU-only county overview. Existing role-specific searches remain available. */",a=text.indexOf(marker),b=text.indexOf("})(window);",a);if(a<0||b<a||text.indexOf(marker,a+1)>=0)throw Error("Ambiguous HU map");return{a,b:b+11,text:text.slice(a,b+11)}};
 const old=block(live);return live.slice(0,old.a)+block(source).text+live.slice(old.b);
}
async function main(){
 if(!process.argv.includes("--live"))throw Error("Explicit --live required");
 const c=await connect(),plans=[];
 try{
  const counter=await fs.readFile(base+"js/master-new-advertisers.js"),counterVersion=sha(counter).slice(0,12);
  const add=async(name,next,before)=>{if(before===undefined)before=await read(c,root+"/"+name);if(!before)throw Error("Missing live UI file: "+name);if(!before.equals(next))plans.push({name,before,next});};
  const counterBefore=await read(c,root+"/js/master-new-advertisers.js");
  await add("js/master-new-advertisers.js",counter,counterBefore);
  const mapBefore=await read(c,root+"/js/map-finder.js");if(!mapBefore)throw Error("Map missing");
   const map=Buffer.from(mergeHuMap(mapBefore.toString(),await fs.readFile(base+"js/map-finder.js","utf8")));
   if(process.argv.includes("--automatic-filters")&&!mapBefore.equals(map)&&sha(mapBefore)!=="5ead19f70bce9bc9c8c93c377028e8279a608129a1df550e3b82e7e655181ef8")throw Error("Unexpected automatic filter map baseline");
  await add("js/map-finder.js",map,mapBefore);
  const mapVersion=sha(map).slice(0,16);
  const performanceVersions={};
   if(process.argv.includes("--paged-masters")||process.argv.includes("--automatic-filters")){
   for(const[file,expected]of [
    ["php/hu-public-masters.php","8fef4399a995211556d5bea67326d008436934d06393650e6b84a9750e4475bc"],
    ["js/hu-public-repair.js",process.argv.includes("--automatic-filters")?"c4f5555f9624280321950764c3e62d349dcb771895688df31b2e34a19f38a8c8":"a7996df1b677b3865a40d7f05ea70f4f82ed4b0688d940743c4127f9df299eee"],
   ]){
    const before=await read(c,root+"/"+file),next=await fs.readFile(base+file);
    if(!before||!before.equals(next)&&sha(before)!==expected)throw Error("Unexpected paged master baseline: "+file);
    await add(file,next,before);
    if(file.endsWith(".js"))performanceVersions["hu-public-repair"]=sha(next).slice(0,16);
   }
  }
  if(process.argv.includes("--performance")||process.argv.includes("--quick-search")||process.argv.includes("--live-results")){
   const updates=process.argv.includes("--live-results")?[["hu-public-repair","05bde0c2b43fdddeb13d147eee6b20f57838ed63eec71d50d9c731157d9c8969"]]:process.argv.includes("--quick-search")?[["hu-public-repair","fdeae03b5384be17bf098eb278337115eac00fbf533583edc7cfd3f51e36178c"]]:[
    ["hu-public-repair","447c4d900a909600725a57a95d09958a6efd84be19441219e5f7aa1b0c9a5824"],
    ["email-registration-open","c8cb56c49d89d405eac68393498fcc249b9cf86c94b4bbac9338c92c3ca8fb55"],
   ];
   for(const[name,expected]of updates){
    const file="js/"+name+".js",before=await read(c,root+"/"+file),next=await fs.readFile(base+file);
    if(!before||!before.equals(next)&&sha(before)!==expected)throw Error("Unexpected performance baseline: "+file);
    await add(file,next,before);performanceVersions[name]=sha(next).slice(0,16);
   }
  }
  const names=["js/platform-shell-v1.js","js/master-finder-slider.js","php/market-site-shell.php","registration.php","munka-feladas.php","mester-adatlap-feladas.php","munkakereso-jelentkezes.php","account-jelentkezes.php","premium-shop/catalogue-reference.php","php/sos-view.php","php/category-manager-public.php"];
  const bust=text=>text.replace(/master-new-advertisers\.js\?v=[a-zA-Z0-9._-]+/g,"master-new-advertisers.js?v="+counterVersion);
  let shellVersion,sliderVersion;
  for(const name of names){
   const before=await read(c,root+"/"+name);if(!before)continue;
   let text=bust(before.toString());
   if(name==="js/master-finder-slider.js"&&!text.includes("finder.hasAttribute('data-hu-map-replaces-intro')")){
    const old="finder && finder.parentElement && finder.querySelector('h1')";
    if(text.split(old).length!==2)throw Error("Unexpected finder slider ownership");
    text=text.replace(old,"finder && finder.parentElement && (finder.querySelector('h1') || finder.hasAttribute('data-hu-map-replaces-intro'))");
   }
   const next=Buffer.from(text);
   if(name==="js/master-finder-slider.js")sliderVersion=sha(next).slice(0,16);
   if(name==="js/platform-shell-v1.js")shellVersion=sha(next).slice(0,16);
   await add(name,next,before);
  }
  const indexBefore=await read(c,root+"/index.html");if(!indexBefore)throw Error("Entry missing");
  let html=bust(indexBefore.toString());
  html=html.replace(/map-finder\.js\?v=[a-zA-Z0-9._-]+/g,"map-finder.js?v="+mapVersion);
  if(shellVersion)html=html.replace(/platform-shell-v1\.js\?v=[a-zA-Z0-9._-]+/g,"platform-shell-v1.js?v="+shellVersion);
  if(sliderVersion)html=html.replace(/master-finder-slider\.js\?v=[a-zA-Z0-9._-]+/g,"master-finder-slider.js?v="+sliderVersion);
  for(const[name,version]of Object.entries(performanceVersions)){
   html=html.replace(new RegExp(name+"\\.js\\?v=[a-zA-Z0-9._-]+","g"),name+".js?v="+version);
   if(!html.includes(name+".js?v="+version))html=html.replace("</head>",'<script defer src="/js/'+name+'.js?v='+version+'"></script></head>');
  }
  if(!html.includes("master-new-advertisers.js?v="+counterVersion))throw Error("Fresh counter entry missing");
  await add("index.html",Buffer.from(html),indexBefore);
  for(const p of plans)if(p.name.endsWith(".js"))execFileSync("node",["--check"],{input:p.next});else if(p.name.endsWith(".php"))execFileSync("php",["-l"],{input:p.next});
  const protectedNames=["php/master-suite-core.php","php/worker-account-core.php","data/categories.json","services/PremiumShopCatalog.php"];
  const metadata=async n=>JSON.stringify([await c.size(root+"/"+n),(await c.lastMod(root+"/"+n)).toISOString()]);
  const protectedBefore=new Map();for(const n of protectedNames)protectedBefore.set(n,await metadata(n));
  const backup=await fs.mkdtemp("/tmp/hu-counter-map-placement-");await fs.chmod(backup,0o700);
  for(const p of plans){
   if(sha(await read(c,root+"/"+p.name))!==sha(p.before))throw Error("Concurrent change: "+p.name);
   await fs.writeFile(backup+"/"+p.name.replaceAll("/","__"),p.before,{mode:0o600});
  }
  for(const p of plans){
   const stage=root+"/"+p.name+".counter-map-stage";
   try{
    await c.uploadFrom(Readable.from(p.next),stage);
    if(sha(await read(c,stage))!==sha(p.next))throw Error("Stage mismatch");
    await c.rename(stage,root+"/"+p.name);
    if(sha(await read(c,root+"/"+p.name))!==sha(p.next))throw Error("Readback mismatch");
   }finally{await c.remove(stage,true).catch(()=>{});}
   console.log("Verified "+p.name);
  }
  for(const[n,hash]of protectedBefore)if(await metadata(n)!==hash)throw Error("Protected file changed");
  const response=await fetch("https://www.szakmester.hu/",{signal:AbortSignal.timeout(15000)}),rendered=await response.text();
  if(!response.ok||!rendered.includes("master-new-advertisers.js?v="+counterVersion))throw Error("Rendered entry is stale");
  for(const[name,version]of Object.entries(performanceVersions))if(!rendered.includes(name+".js?v="+version))throw Error("Stale performance module: "+name);
  console.log("PASS counter placement release; count API, accounts, categories and unrelated UI preserved.");
 }finally{c.close();}
}
module.exports={mergeHuMap};
if(require.main===module)main().catch(e=>{console.error(e.message);process.exitCode=1});
