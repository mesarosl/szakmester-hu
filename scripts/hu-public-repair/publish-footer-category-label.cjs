"use strict";
const fs=require("node:fs/promises"),{Readable}=require("node:stream"),{execFileSync}=require("node:child_process");
const{connect,read,sha}=require("../daily-tips/remote.cjs");
const root="/szakmester.hu/public_html";
const label="Kategóriák – mesterségek leírása";
function patchFooterLabel(source){
 const prefix='href: CATEGORY_BASE_PATH, className: "hover:text-white", children: ';
 const before=prefix+JSON.stringify("Mesterségek leírása");
 if(source.split(before).length!==2)throw Error("Expected exactly one existing footer category link");
 return source.replace(before,prefix+JSON.stringify(label));
}
async function main({transformBundle=patchFooterLabel,assetTag="footer-categories",mapSource,transformEntry,connectClient=connect}={}){
 if(!process.argv.includes("--live"))throw Error("Explicit --live required");
 const c=await connectClient();
 try{
  const before=await read(c,root+"/index.html");if(!before)throw Error("Missing entry");
  const entries=[...before.toString().matchAll(/<script\b[^>]*type=["']module["'][^>]*src=["']([^"']+)/g)];
  if(entries.length!==1)throw Error("Ambiguous entry");
  const oldPath=new URL(entries[0][1],"https://www.szakmester.hu/").pathname;
  if(!/^\/assets\/[\w.-]+\.js$/.test(oldPath))throw Error("Unexpected bundle path");
  const original=await read(c,root+oldPath);if(!original)throw Error("Missing current bundle");
  if(!/^[a-z0-9-]+$/.test(assetTag))throw Error("Invalid asset tag");
  const next=Buffer.from(transformBundle(original.toString()));
  execFileSync("node",["--check"],{input:next});
  const nextPath="/assets/index."+assetTag+"-"+sha(next).slice(0,16)+".js";
  let html=before.toString().replaceAll(oldPath,nextPath),mapBefore,mapNext;
  if(transformEntry)html=transformEntry(html);
  if(mapSource){
   if(mapSource!=="artifacts/szakmester/public/js/map-finder.js")throw Error("Unexpected map source");
   mapBefore=await read(c,root+"/js/map-finder.js");if(!mapBefore)throw Error("Missing live map");
   const section=text=>{const marker="/* HU-only county overview. Existing role-specific searches remain available. */",a=text.indexOf(marker),b=text.indexOf("})(window);",a);if(a<0||b<a||text.indexOf(marker,a+1)>=0)throw Error("Ambiguous HU map boundary");return{a,b:b+11,text:text.slice(a,b+11)}};
   const live=mapBefore.toString(),old=section(live),local=section(await fs.readFile(mapSource,"utf8"));
   mapNext=Buffer.from(live.slice(0,old.a)+local.text+live.slice(old.b));
   execFileSync("node",["--check"],{input:mapNext});
   const tags=html.match(/<script\b[^>]*data-unified-map-search[^>]*>/g)||[];
   if(tags.length!==1)throw Error("Ambiguous map loader");
   const version=sha(mapNext).slice(0,16);
   const tag=tags[0].replace(/(src=["'][^"']*\/js\/map-finder\.js)(?:\?[^"']*)?(["'])/,"$1?v="+version+"$2").replace(/(data-unified-map-search=["'])[^"']*(["'])/,"$1"+version+"$2");
   if(!tag.includes("/js/map-finder.js?v="+version))throw Error("Map version not updated");
   html=html.replace(tags[0],tag);
  }
  const index=Buffer.from(html);
  const previousAsset=await read(c,root+nextPath);
  if(previousAsset&&!previousAsset.equals(next))throw Error("Versioned asset conflict");
  const protectedNames=[".htaccess","index.php","php/master-suite-core.php","php/worker-account-core.php","services/PremiumShopCatalog.php","data/categories.json"];
  const metadata=async name=>JSON.stringify([await c.size(root+"/"+name),(await c.lastMod(root+"/"+name)).toISOString()]);
  const protectedBefore=new Map();
  for(const name of protectedNames)protectedBefore.set(name,await metadata(name));
  const backup=await fs.mkdtemp("/tmp/hu-footer-category-label-");await fs.chmod(backup,0o700);
  await fs.writeFile(backup+"/index.before",before,{mode:0o600});
  if(sha(await read(c,root+"/index.html"))!==sha(before)||sha(await read(c,root+oldPath))!==sha(original))throw Error("Concurrent live change");
  const plans=[...(mapNext?[["/js/map-finder.js",mapNext]]:[]),[nextPath,next],["/index.html",index]];
  for(const [name,bytes] of plans){
   const stage=root+name+".footer-category-stage";
   try{
    if(name==="/js/map-finder.js"&&sha(await read(c,root+name))!==sha(mapBefore))throw Error("Concurrent map change");
    await c.uploadFrom(Readable.from(bytes),stage);
    if(sha(await read(c,stage))!==sha(bytes))throw Error("Stage mismatch");
    if(name==="/index.html"&&sha(await read(c,root+name))!==sha(before))throw Error("Concurrent entry change");
    await c.rename(stage,root+name);
    if(sha(await read(c,root+name))!==sha(bytes))throw Error("Readback mismatch");
   }finally{await c.remove(stage,true).catch(()=>{});}
   console.log("Verified "+name);
  }
  for(const [name,hash] of protectedBefore)if(await metadata(name)!==hash)throw Error("Protected file changed: "+name);
  const response=await fetch("https://www.szakmester.hu/",{signal:AbortSignal.timeout(15000)}),renderedHtml=await response.text();
  if(!response.ok||!renderedHtml.includes(nextPath))throw Error("Rendered entry is not the new version");
  // The prior bundle remains available for retained snapshots and in-flight cached pages.
  console.log("PASS targeted "+assetTag+" release; unrelated entry content, accounts and catalog unchanged.");
 }finally{c.close();}
}
module.exports={patchFooterLabel,label,publishBundleTransform:main};
if(require.main===module)main().catch(e=>{console.error(e.message);process.exitCode=1});
