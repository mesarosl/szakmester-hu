"use strict";
const fs=require("node:fs/promises"),assert=require("node:assert/strict");
const {Readable}=require("node:stream"),{connect,read,sha}=require("../daily-tips/remote.cjs");
const root="/szakmester.hu/public_html/",local="artifacts/szakmester/public/";
const out="generated-artifacts/hu-shop-intro",prior="generated-artifacts/hu-shop-product-redesign/release.json";
const existing=["php/master-suite-market-view.php","css/market-storefront.css","js/master-suite-market.js"];
(async()=>{
 const capture=process.argv.includes("--capture"),c=await connect(),changed=[];
 try{
  await fs.mkdir(out,{recursive:true});
  if(capture){
   const previous=JSON.parse(await fs.readFile(prior,"utf8")),files=[];
   for(const name of existing){
    const bytes=await read(c,root+name),expected=previous.files.find(p=>p.name===name)?.after;
    assert(bytes&&expected,"Missing reviewed baseline: "+name);
    assert.equal(sha(bytes),expected,"Live source drift: "+name);
    await fs.mkdir(out+"/before/"+name.slice(0,name.lastIndexOf("/")),{recursive:true});
    await fs.writeFile(out+"/before/"+name,bytes);
    files.push({name,before:sha(bytes)});
   }
   await fs.writeFile(out+"/baseline.json",JSON.stringify({files},null,2));
   console.log("Reviewed live baseline captured");return;
  }
  const baseline=JSON.parse(await fs.readFile(out+"/baseline.json","utf8"));
  let last=null;try{last=JSON.parse(await fs.readFile(out+"/release.json","utf8"));}catch(e){if(e.code!=="ENOENT")throw e;}
  const media=(await fs.readdir(local+"images/market-intro")).filter(n=>n.endsWith(".webp")).sort().map(n=>"images/market-intro/"+n);
  const names=[...media,"premium-shop/market-intro.js",...existing],plans=[];
  for(const name of names){
   const before=await read(c,root+name),expected=last?.files.find(p=>p.name===name)?.after??baseline.files.find(p=>p.name===name)?.before??null;
   assert.equal(before?sha(before):null,expected,"Concurrent live change: "+name);
   plans.push({name,before,next:await fs.readFile(local+name)});
  }
  const stamp=Date.now(),backup="/szakmester.hu/private-data/shop-intro/"+stamp;
  await c.ensureDir(backup);
  for(const p of plans.filter(p=>p.before)){
   const dest=backup+"/"+p.name.replaceAll("/","_");
   await c.uploadFrom(Readable.from(p.before),dest);assert.equal(sha(await read(c,dest)),sha(p.before));
  }
  await c.ensureDir(root+"images/market-intro");
  const receipt={backup,files:[]};
  for(const p of plans){
   if(p.before&&sha(p.before)===sha(p.next)){
    receipt.files.push({name:p.name,before:sha(p.before),after:sha(p.next)});
    continue;
   }
   const stage=root+p.name+".intro-stage-"+stamp+(p.name.endsWith(".php")?".php":p.name.endsWith(".js")?".js":p.name.endsWith(".webp")?".webp":".css");
   try{
    await c.uploadFrom(Readable.from(p.next),stage);assert.equal(sha(await read(c,stage)),sha(p.next));
    const current=await read(c,root+p.name);
    assert.equal(current?sha(current):null,p.before?sha(p.before):null,"Concurrent change: "+p.name);
    await c.rename(stage,root+p.name);changed.push(p);
    assert.equal(sha(await read(c,root+p.name)),sha(p.next));
   }finally{await c.remove(stage).catch(()=>{});}
   receipt.files.push({name:p.name,before:p.before?sha(p.before):null,after:sha(p.next)});
   await fs.writeFile(out+"/release.json",JSON.stringify(receipt,null,2));
   console.log("Verified live:",p.name);
  }
  // Keep the existing guarded marketplace publisher aware of the new approved baseline.
  const previous=JSON.parse(await fs.readFile(prior,"utf8"));
  for(const file of receipt.files){const match=previous.files.find(p=>p.name===file.name);if(match)match.after=file.after;}
  await fs.writeFile(prior,JSON.stringify(previous,null,2));
 }catch(error){
  for(const p of changed.reverse()){
   const current=await read(c,root+p.name);
   if(current&&sha(current)===sha(p.next)){
    if(p.before)await c.uploadFrom(Readable.from(p.before),root+p.name);else await c.remove(root+p.name);
   }
  }
  throw error;
 }finally{c.close();}
})().catch(e=>{console.error(e.message);process.exitCode=1;});
