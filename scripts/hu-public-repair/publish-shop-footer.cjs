"use strict";
const fs=require("node:fs/promises"),assert=require("node:assert/strict"),{Readable}=require("node:stream");
const {connect,read,sha}=require("../daily-tips/remote.cjs");
const names=["php/templates/market-site-footer.html","css/market-site-shell.css"];
const root="/szakmester.hu/public_html/",local="artifacts/szakmester/public/",out="generated-artifacts/shop-footer/baseline";
(async()=>{
 const c=await connect(),changed=[];
 try{
  if(process.argv.includes("--capture")){
   for(const n of names){
    const live=await read(c,root+n),source=await fs.readFile(local+n);
    assert(live);assert.equal(sha(live),sha(source),"Live/source drift: "+n);
    await fs.mkdir(out+"/"+n.slice(0,n.lastIndexOf("/")),{recursive:true});await fs.writeFile(out+"/"+n,live);
   }
   console.log("Reviewed baseline captured.");return;
  }
  const plans=[];
  let last=null;try{last=JSON.parse(await fs.readFile("generated-artifacts/shop-footer/release.json","utf8"));}catch(e){if(e.code!=="ENOENT")throw e;}
  for(const n of names){
   const before=await read(c,root+n),baseline=await fs.readFile(out+"/"+n),next=await fs.readFile(local+n);
   assert.equal(sha(before),last?.files.find(f=>f.name===n)?.after??sha(baseline),"Concurrent change: "+n);plans.push({n,before,next});
  }
  const stamp=Date.now(),backup="/szakmester.hu/private-data/shop-footer/"+stamp;
  await c.ensureDir(backup);
  for(const p of plans){
   const dest=backup+"/"+p.n.replaceAll("/","_");await c.uploadFrom(Readable.from(p.before),dest);
   assert.equal(sha(await read(c,dest)),sha(p.before));
  }
  for(const p of plans){
   const stage=root+p.n+".footer-stage-"+stamp+(p.n.endsWith(".css")?".css":".html");
   try{
    await c.uploadFrom(Readable.from(p.next),stage);assert.equal(sha(await read(c,stage)),sha(p.next));
    assert.equal(sha(await read(c,root+p.n)),sha(p.before));await c.rename(stage,root+p.n);changed.push(p);
    assert.equal(sha(await read(c,root+p.n)),sha(p.next));console.log("Verified live:",p.n);
   }finally{await c.remove(stage).catch(()=>{});}
  }
  await fs.writeFile("generated-artifacts/shop-footer/release.json",JSON.stringify({backup,files:plans.map(p=>({name:p.n,before:sha(p.before),after:sha(p.next)}))},null,2));
 }catch(e){
  for(const p of changed.reverse())if(sha(await read(c,root+p.n))===sha(p.next))await c.uploadFrom(Readable.from(p.before),root+p.n);
  throw e;
 }finally{c.close();}
})().catch(e=>{console.error(e.message);process.exitCode=1;});
