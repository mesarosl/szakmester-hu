"use strict";
const fs=require("node:fs/promises"),assert=require("node:assert/strict");
const{Readable}=require("node:stream"),{connect,read,sha}=require("../daily-tips/remote.cjs");
const root="/szakmester.hu/public_html/",out="generated-artifacts/hu-shop-product-redesign";
const names=[
 "css/market-storefront.css","js/market-product-gallery.js","js/market-commerce.js","services/PremiumShopCategorySeo.php",
 "php/master-suite-core.php","php/master-suite.php","premium-shop/image.php","premium-shop/category.php","premium-shop/sitemap.php",
 "js/master-suite-market.js","php/master-suite-market-view.php","premium-shop/product.php","robots.txt"];
(async()=>{
 const c=await connect(),plans=[],changed=[],stamp=Date.now();
 let previousReceipt=null;try{previousReceipt=JSON.parse(await fs.readFile(out+"/release.json","utf8"))}catch(e){if(e.code!=="ENOENT")throw e}
 const backup="/szakmester.hu/private-data/shop-gallery/"+stamp;
 try{
  for(const name of names){
   const before=await read(c,root+name);
   let baseline=null;try{baseline=await fs.readFile(out+"/before/"+name)}catch(e){if(e.code!=="ENOENT")throw e}
   const last=previousReceipt?.files.find(p=>p.name===name);
   assert.equal(before?sha(before):null,last?.after??(baseline?sha(baseline):null),"Live baseline changed: "+name);
   plans.push({name,before,next:await fs.readFile("artifacts/szakmester/public/"+name)});
  }
  await c.ensureDir(backup);
  for(const p of plans.filter(p=>p.before)){
   const dest=backup+"/"+p.name.replaceAll("/","_");
   await c.uploadFrom(Readable.from(p.before),dest);assert.equal(sha(await read(c,dest)),sha(p.before));
  }
  const receipt={backup,scope:"HU marketplace display, color-specific image projection and category SEO only",files:[]};
  for(const p of plans){
   if(p.before&&sha(p.before)===sha(p.next)){
    receipt.files.push({name:p.name,before:sha(p.before),after:sha(p.next)});
    continue;
   }
   const extension=p.name.endsWith(".php")?".php":p.name.endsWith(".js")?".js":".css";
   const stage=root+p.name+".gallery-stage-"+stamp+extension;
   try{
    await c.uploadFrom(Readable.from(p.next),stage);assert.equal(sha(await read(c,stage)),sha(p.next));
    const current=await read(c,root+p.name);
    assert.equal(current?sha(current):null,p.before?sha(p.before):null,"Concurrent live change: "+p.name);
    await c.rename(stage,root+p.name);changed.push(p);
    assert.equal(sha(await read(c,root+p.name)),sha(p.next));
   }finally{await c.remove(stage).catch(()=>{})}
   receipt.files.push({name:p.name,before:p.before?sha(p.before):null,after:sha(p.next)});
   await fs.writeFile(out+"/release.json",JSON.stringify(receipt,null,2));
   console.log("Verified live:",p.name);
  }
  await fs.writeFile(out+"/release.json",JSON.stringify(receipt,null,2));
 }catch(error){
  for(const p of changed.reverse()){
   const current=await read(c,root+p.name);
   if(current&&sha(current)===sha(p.next)){
    if(p.before)await c.uploadFrom(Readable.from(p.before),root+p.name);else await c.remove(root+p.name);
   }
  }
  if(previousReceipt)await fs.writeFile(out+"/release.json",JSON.stringify(previousReceipt,null,2));
  throw error;
 }finally{c.close()}
})().catch(e=>{console.error(e.message);process.exitCode=1});
