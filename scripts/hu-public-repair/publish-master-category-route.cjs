"use strict";
const fs=require("node:fs/promises"),path=require("node:path"),{Readable}=require("node:stream");
const {spawnSync}=require("node:child_process"),{connect}=require("../hu-cleanup/capture-at-copy.cjs");
const {read,sha}=require("../daily-tips/remote.cjs"),{rewrite}=require("../hu-cleanup/compile-at-copy.cjs");
const ROOT="/szakmester.hu/public_html",OUT="generated-artifacts/hu-category-rewrite";
const rule="RewriteEngine On\n\n# Tiszta SEO URL-ek kezelése a szakmesterek kategóriákhoz\nRewriteRule ^szakmesterek/([a-zA-Z0-9-]+)/?$ szakmesterek.php?kategoria=$1 [QSA,L]\n";
async function main(){
 await fs.mkdir(OUT,{recursive:true});
 await fs.mkdir(OUT+"/before",{recursive:true});
 const c=await connect();try{
 const beforeHt=await read(c,ROOT+"/.htaccess"),html=await read(c,ROOT+"/index.html");
 if(!beforeHt||!html)throw Error("Missing live baseline");
 const old=beforeHt.toString(),marker="# END MANAGED SECURITY BASELINE\n";
 if(!old.includes(marker))throw Error("Unexpected routing baseline");
 let previous=null;try{previous=JSON.parse(await fs.readFile(OUT+"/receipt.json","utf8"));}catch{}
 if(old.includes("szakmesterek.php?kategoria=")&&!previous)throw Error("Untracked existing route");
 const sources=[...html.toString().matchAll(/<script\b[^>]*type=["']module["'][^>]*src=["']([^"']+)["']/gi)];
 if(sources.length!==1)throw Error("Cannot identify single original live application bundle");
 const originalUrl=sources[0][1],originalPath=new URL(originalUrl,"https://www.szakmester.hu").pathname;
 const original=await read(c,ROOT+originalPath);if(!original)throw Error("Missing actual live application bundle");
 const variant=Buffer.from(rewrite(original.toString())),variantPath="/assets/master-category-route-"+sha(variant).slice(0,16)+".js";
 const nativeUrl="https://www.szakmester.hu/szakmesterek_mesterek_szakemberek_szakik_jomesterek_joszakember_ugyes-mester";
 const response=await fetch(nativeUrl,{signal:AbortSignal.timeout(30000)});
 if(!response.ok)throw Error("Original search document unavailable");
 const rendered=await response.text(),scriptMap={[originalPath]:variantPath},scriptEntries=[{name:variantPath.slice(1),after:variant}];
 const urls=[...rendered.matchAll(/<script\b[^>]*src=["']([^"']+)["']/gi)].map(m=>new URL(m[1],nativeUrl));
 const known=new Set([originalPath]);
 // Include actual source helpers loaded lazily by the live document.
 for(const extra of ["/js/hu-function-repairs-v2.js","/js/home-middle-live-v1.js","/js/insurance-bottom-live-v1.js"])
  urls.push(new URL(extra,nativeUrl));
 for(const url of urls){
  if(url.origin!=="https://www.szakmester.hu"||known.has(url.pathname))continue;
  known.add(url.pathname);
  const source=await read(c,ROOT+url.pathname);if(!source)throw Error("Missing actual source helper: "+url.pathname);
  const compiled=Buffer.from(rewrite(source.toString()));
  const next=url.pathname.replace(/\.js$/i,".category-"+sha(compiled).slice(0,12)+".js");
  if(next===url.pathname)throw Error("Unreviewed script type");
  scriptMap[url.pathname]=next;scriptEntries.push({name:next.slice(1),after:compiled});
 }
 const entries=[
  ...scriptEntries,
  {name:"js/master-category-route.js",after:await fs.readFile("artifacts/szakmester/public/js/master-category-route.js")},
  {name:"php/master-category-route-assets.json",after:Buffer.from(JSON.stringify({original:originalUrl,variant:variantPath,scripts:scriptMap}))},
  {name:"szakmesterek.php",after:await fs.readFile("artifacts/szakmester/public/szakmesterek.php")},
  {name:".htaccess",after:Buffer.from(old.includes("szakmesterek.php?kategoria=")?old:
    old.replace(marker,marker+"# BEGIN HU MASTER CATEGORY ROUTE\n"+rule+"# END HU MASTER CATEGORY ROUTE\n"))}
 ];
 for(const entry of entries){
  const before=await read(c,ROOT+"/"+entry.name);entry.before=before;
  if(entry.name!==".htaccess"&&before&&!before.equals(entry.after)
    &&previous?.files.find(f=>f.name===entry.name)?.sha256!==sha(before))throw Error("Unreviewed existing target: "+entry.name);
  if(entry.name.endsWith(".php")||entry.name.endsWith(".js")){
   const isPhp=entry.name.endsWith(".php");
   const check=spawnSync(isPhp?"php":"node",isPhp?["-l"]:["--check","--input-type=module"],{input:entry.after,maxBuffer:4194304});
   if(check.status)throw Error("Syntax validation failed: "+entry.name);
  }
  const save=OUT+"/after/"+entry.name;await fs.mkdir(path.dirname(save),{recursive:true});await fs.writeFile(save,entry.after);
 }
 try{await fs.writeFile(OUT+"/before/.htaccess",beforeHt,{flag:"wx"});}
 catch(error){if(error.code!=="EEXIST")throw error;}
 if(process.argv.includes("--prepare-only")){console.log("Prepared exact rewrite and existing live search compatibility; no live writes");return;}
 if(!(await read(c,ROOT+"/index.html")).equals(html)||!(await read(c,ROOT+originalPath)).equals(original))
  throw Error("Live application changed during preparation");
 c.close();
 async function publish(entry){
  const transfer=await connect();
  try{
  const current=await read(transfer,ROOT+"/"+entry.name);
  if((current?sha(current):null)!==(entry.before?sha(entry.before):null))throw Error("Concurrent change: "+entry.name);
  if(current?.equals(entry.after))return;
  const stage=ROOT+"/"+entry.name+".seo-stage";
  try{
   await transfer.uploadFrom(Readable.from(entry.after),stage);
   if(!(await read(transfer,stage))?.equals(entry.after))throw Error("Staged readback failed");
   await transfer.rename(stage,ROOT+"/"+entry.name);
   console.log("Published",entry.name);
  }finally{await transfer.remove(stage).catch(()=>{});}
  }finally{transfer.close();}
 }
 let cursor=0;
 await Promise.all([0,1,2].map(async()=>{while(cursor<scriptEntries.length)await publish(entries[cursor++]);}));
 for(const entry of entries.slice(scriptEntries.length))await publish(entry);
 const receipt={source:"live www.szakmester.hu",scope:"HU master category clean URLs only",rule,
  existingLiveBundle:sha(original),files:entries.map(e=>({name:e.name,sha256:sha(e.after)}))};
 await fs.writeFile(OUT+"/receipt.json",JSON.stringify(receipt,null,2));
 console.log(JSON.stringify(receipt));
 }finally{c.close();}
}
main().catch(e=>{console.error("Category route release stopped:",e.code||e.message);process.exitCode=1;});
