"use strict";
const fs=require("node:fs/promises"),path=require("node:path"),{Readable}=require("node:stream"),{spawnSync}=require("node:child_process");
const {connect}=require("../hu-cleanup/capture-at-copy.cjs"),{read,sha}=require("../daily-tips/remote.cjs");
const ROOT="/szakmester.hu/public_html",OUT="generated-artifacts/hu-category-sitemap";
const block="# BEGIN HU DYNAMIC MASTER SITEMAP\nRewriteEngine On\nRewriteRule ^sitemap\\.xml$ sitemap.php [L]\n# END HU DYNAMIC MASTER SITEMAP\n";
async function main(){
 const c=await connect();let ht,seed,catalogue,oldPhp,oldEntry;
 try{
  ht=await read(c,ROOT+"/.htaccess");seed=await read(c,ROOT+"/sitemap.xml");
  catalogue=await read(c,ROOT+"/data/categories.json");oldPhp=await read(c,ROOT+"/sitemap.php");
  oldEntry=await read(c,ROOT+"/szakmesterek.php");
 }finally{c.close();}
 if(!ht||!seed||!catalogue||!oldEntry)throw Error("Missing live source");
 const marker="# END HU MASTER CATEGORY ROUTE\n";
 if(!ht.toString().includes(marker))throw Error("Unexpected routing baseline");
 if(ht.toString().includes("HU DYNAMIC MASTER SITEMAP"))throw Error("Release already exists");
 if(oldPhp)throw Error("Unreviewed existing sitemap.php");
 const php=await fs.readFile("artifacts/szakmester/public/sitemap.php");
 const afterHt=Buffer.from(ht.toString().replace(marker,marker+block));
 const entry=await fs.readFile("artifacts/szakmester/public/szakmesterek.php");
 const routeReceipt=JSON.parse(await fs.readFile("generated-artifacts/hu-category-rewrite/receipt.json","utf8"));
 if(routeReceipt.files.find(f=>f.name==="szakmesterek.php")?.sha256!==sha(oldEntry))throw Error("Existing search entry changed");
 for(const[name,bytes]of [["before/.htaccess",ht],["before/sitemap.xml",seed],["before/categories.json",catalogue],["before/szakmesterek.php",oldEntry],["after/sitemap.php",php],["after/szakmesterek.php",entry],["after/.htaccess",afterHt]]){
  const file=OUT+"/"+name;await fs.mkdir(path.dirname(file),{recursive:true});await fs.writeFile(file,bytes);
 }
 const script=`define('HU_CATEGORY_SITEMAP_LIBRARY_ONLY',true);require ${JSON.stringify(path.resolve(OUT+"/after/sitemap.php"))};echo huCategorySearchSitemap(file_get_contents(${JSON.stringify(path.resolve(OUT+"/before/sitemap.xml"))}),json_decode(file_get_contents(${JSON.stringify(path.resolve(OUT+"/before/categories.json"))}),true,512,JSON_THROW_ON_ERROR));`;
 const result=spawnSync("php",["-r",script],{encoding:"utf8",maxBuffer:1048576});
 if(result.status)throw Error("Live-source XML validation failed: "+result.stderr+result.stdout.slice(0,900));
 await fs.writeFile(OUT+"/after/validated-sitemap.xml",result.stdout);
 const entries=[{name:"sitemap.php",before:null,after:php},{name:"szakmesterek.php",before:oldEntry,after:entry},{name:".htaccess",before:ht,after:afterHt}];
 if(process.argv.includes("--prepare-only")){console.log("Validated sitemap using live source; no live writes");return;}
 for(const entry of entries){
  const transfer=await connect();try{
   const target=ROOT+"/"+entry.name,current=await read(transfer,target);
   if((current?sha(current):null)!==(entry.before?sha(entry.before):null))throw Error("Concurrent change: "+entry.name);
   if(entry.name===".htaccess"&&!(await read(transfer,ROOT+"/sitemap.xml"))?.equals(seed))throw Error("Sitemap seed changed during release");
   await transfer.uploadFrom(Readable.from(entry.after),target+".category-sitemap-stage");
   if(!(await read(transfer,target+".category-sitemap-stage"))?.equals(entry.after))throw Error("Staged readback mismatch");
   await transfer.rename(target+".category-sitemap-stage",target);
   if(!(await read(transfer,target))?.equals(entry.after))throw Error("Final readback mismatch");
   console.log("Verified live update",entry.name);
  }finally{transfer.close();}
 }
 await fs.writeFile(OUT+"/receipt.json",JSON.stringify({scope:"HU sitemap only; original sitemap.xml retained as live seed",
  originalSitemap:sha(seed),categorySource:sha(catalogue),files:entries.map(e=>({name:e.name,sha256:sha(e.after)}))},null,2));
 routeReceipt.files.find(f=>f.name==="szakmesterek.php").sha256=sha(entry);
 await fs.writeFile("generated-artifacts/hu-category-rewrite/after/szakmesterek.php",entry);
 await fs.writeFile("generated-artifacts/hu-category-rewrite/receipt.json",JSON.stringify(routeReceipt,null,2));
}
main().catch(e=>{console.error("Sitemap release stopped:",e.code||e.message);process.exitCode=1;});
