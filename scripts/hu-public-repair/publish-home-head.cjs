"use strict";
const fs=require("node:fs/promises"),assert=require("node:assert/strict"),{Readable}=require("node:stream");
const {spawnSync}=require("node:child_process");
const {connect}=require("../hu-cleanup/capture-at-copy.cjs"),{read,sha}=require("../daily-tips/remote.cjs");
const root="/szakmester.hu/public_html",out="generated-artifacts/hu-home-head";
const files=["js/international-seo-6f12ed2316e6.js","js/owner-requested-seo.js","php/owner-requested-seo.php"];
async function main(){
 const check=spawnSync("node",["scripts/hu-public-repair/owner-seo-tests.cjs"],{encoding:"utf8"});
 assert.equal(check.status,0,check.stderr);console.log(check.stdout.trim());
 const payloads=[];
 for(const file of files){
  const before=await fs.readFile(`${out}/before/${file}`),after=await fs.readFile(`artifacts/szakmester/public/${file}`);
  assert.notEqual(sha(before),sha(after),`No intended change in ${file}`);
  if(file.endsWith(".php")){
   const lint=spawnSync("php",["-l"],{input:after,encoding:"utf8"});assert.equal(lint.status,0,lint.stderr);
  }
  payloads.push({file,before,after});
 }
 // Exercise the real pre-existing HTML, preserving its body and unrelated JSON-LD.
 const html=(await fs.readFile(out+"/before/index.html")).toString();
 const php=`$_SERVER['REQUEST_URI']='/';$_GET=[];require '${process.cwd()}/artifacts/szakmester/public/php/hu-route-integrity.php';require '${process.cwd()}/artifacts/szakmester/public/php/owner-requested-seo.php';echo base64_decode('${Buffer.from(html).toString("base64")}');`;
 const rendered=spawnSync("php",[],{input:"<?php "+php,encoding:"utf8",maxBuffer:4*1024*1024});
 assert.equal(rendered.status,0,rendered.stderr);assert.equal(rendered.stderr,"");
 assert.equal(rendered.stdout.slice(rendered.stdout.indexOf("<body")),html.slice(html.indexOf("<body")),"Visible body changed");
 const {parseHTML}=require("../node_modules/linkedom"),{document:d}=parseHTML(rendered.stdout);
 assert.equal(d.head.querySelectorAll("title").length,1);
 assert.equal(d.head.querySelectorAll('meta[name="description"]').length,1);
 assert.equal(d.head.querySelectorAll('link[rel="canonical"]').length,1);
 assert.ok(rendered.stdout.includes("?owner-home="),"Runtime cache-busting missing");
 const schemas=[...d.head.querySelectorAll('script[type="application/ld+json"]')].map(n=>JSON.parse(n.textContent));
 const websites=schemas.filter(s=>s["@type"]==="WebSite");
 assert.equal(websites.length,1);assert.equal(websites[0].description,"Szakemberek és szolgáltatások keresése Magyarországon");
 assert.ok(!websites[0].potentialAction,"Unverified search must not be advertised");
 const original={document:parseHTML(html).document};
 const others=doc=>[...doc.querySelectorAll('script[type="application/ld+json"]')].map(n=>JSON.parse(n.textContent)).filter(s=>s["@type"]!=="WebSite");
 assert.deepEqual(others(d),others(original.document),"Other structured data changed");
 await fs.writeFile(out+"/home-offline.html",rendered.stdout);
 console.log("PASS real HTML body preserved, one approved Website in head, unrelated schemas unchanged, runtime cache-busted");
 if(!process.argv.includes("--publish"))return;
 const c=await connect(),staged=new Set(),receipt={changed:[],protected:["index.php","index.html",".htaccess"],scope:"Approved homepage SEO head only; existing search/category copy, visible body, CSS and database connections unchanged"};
 try{
  const protectedFiles=[];
  for(const file of receipt.protected){const before=await fs.readFile(`${out}/before/${file}`);assert.equal(sha(await read(c,`${root}/${file}`)),sha(before),`Concurrent protected change: ${file}`);protectedFiles.push({file,hash:sha(before)});}
  for(const p of payloads)assert.equal(sha(await read(c,`${root}/${p.file}`)),sha(p.before),`Concurrent source change: ${p.file}`);
  for(const p of payloads){
   const target=`${root}/${p.file}`,stage=target+".home-head-stage-"+sha(p.after).slice(0,12);staged.add(stage);
   await c.uploadFrom(Readable.from(p.after),stage);assert.equal(sha(await read(c,stage)),sha(p.after));
   assert.equal(sha(await read(c,target)),sha(p.before),`Concurrent promotion change: ${p.file}`);
   await c.rename(stage,target);staged.delete(stage);assert.equal(sha(await read(c,target)),sha(p.after));
   receipt.changed.push({file:p.file,before:sha(p.before),after:sha(p.after)});
   await fs.writeFile(out+"/receipt.json",JSON.stringify(receipt,null,2));
  }
  for(const p of protectedFiles)assert.equal(sha(await read(c,`${root}/${p.file}`)),p.hash,`Protected file changed: ${p.file}`);
 }finally{for(const stage of staged)await c.remove(stage).catch(()=>{});c.close();}
 console.log("Verified Loopia publication: 3 SEO files only, protected entries and routing unchanged; no staging files retained");
}
main().catch(error=>{console.error("Homepage SEO publication stopped:",error.message);process.exitCode=1;});
