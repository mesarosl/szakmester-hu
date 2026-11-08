"use strict";
const fs=require("node:fs/promises"),assert=require("node:assert/strict"),{execFileSync}=require("node:child_process"),{Readable}=require("node:stream");
const {connect,read,sha}=require("../daily-tips/remote.cjs");
const names=["css/market-storefront.css","js/master-suite-market.js","premium-shop/catalog-loader.js","php/master-suite-market-view.php"];
const root="/szakmester.hu/public_html/",local="artifacts/szakmester/public/",out="generated-artifacts/shop-compact-cards";
(async()=>{
 const c=await connect(),changed=[];
 try{
  await fs.mkdir(out,{recursive:true});const plans=[];
  for(const name of names){
   const before=await read(c,root+name);let expected=null;
   try{expected=execFileSync("git",["show","HEAD:"+local+name],{stdio:["ignore","pipe","ignore"]});}catch{}
   assert.equal(before?sha(before):null,expected?sha(expected):null,"Live/source drift: "+name);
   const next=await fs.readFile(local+name);
   plans.push({name,before,next});
  }
  const stamp=Date.now(),backup="/szakmester.hu/private-data/shop-compact-cards/"+stamp;await c.ensureDir(backup);
  for(const p of plans.filter(p=>p.before)){
   const dest=backup+"/"+p.name.replaceAll("/","_");await c.uploadFrom(Readable.from(p.before),dest);assert.equal(sha(await read(c,dest)),sha(p.before));
  }
  for(const p of plans){
   if(p.before&&sha(p.before)===sha(p.next))continue;
   const ext=p.name.slice(p.name.lastIndexOf(".")),stage=root+p.name+".cards-stage-"+stamp+ext;
   try{
    await c.uploadFrom(Readable.from(p.next),stage);assert.equal(sha(await read(c,stage)),sha(p.next));
    const current=await read(c,root+p.name);assert.equal(current?sha(current):null,p.before?sha(p.before):null);
    await c.rename(stage,root+p.name);changed.push(p);assert.equal(sha(await read(c,root+p.name)),sha(p.next));
    console.log("Verified live:",p.name);
   }finally{await c.remove(stage).catch(()=>{});}
  }
  const receipt={backup,files:plans.map(p=>({name:p.name,before:p.before?sha(p.before):null,after:sha(p.next)}))};
  await fs.writeFile(out+"/release.json",JSON.stringify(receipt,null,2));
  for(const path of ["generated-artifacts/hu-shop-intro/release.json","generated-artifacts/hu-shop-product-redesign/release.json","generated-artifacts/shop-checkout/release.json"]){
   const previous=JSON.parse(await fs.readFile(path,"utf8"));
   for(const p of receipt.files){const match=previous.files.find(f=>f.name===p.name);if(match)match.after=p.after;}
   await fs.writeFile(path,JSON.stringify(previous,null,2));
  }
 }catch(e){
  for(const p of changed.reverse()){const current=await read(c,root+p.name);if(current&&sha(current)===sha(p.next)){if(p.before)await c.uploadFrom(Readable.from(p.before),root+p.name);else await c.remove(root+p.name);}}
  throw e;
 }finally{c.close();}
})().catch(e=>{console.error(e.message);process.exitCode=1;});
