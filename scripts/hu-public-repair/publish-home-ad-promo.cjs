"use strict";
const fs=require("node:fs/promises"),assert=require("node:assert/strict"),{Readable}=require("node:stream");
const ftp=require("../node_modules/basic-ftp"),{connect,read,sha}=require("../daily-tips/remote.cjs");
const root="/szakmester.hu/public_html/",out="generated-artifacts/hu-home-ad-promo";
async function main(){
 const baseline=JSON.parse(await fs.readFile(out+"/baseline.json"));
 const released=await fs.readFile(out+"/release.json","utf8").then(JSON.parse).catch(error=>{if(error.code==="ENOENT")return{files:[]};throw error;});
 const promo=JSON.parse(await fs.readFile("artifacts/szakmester/public/data/home-platform-promo.json"));
 const masters=JSON.parse(await fs.readFile("artifacts/szakmester/public/data/master-finder-platform-promo.json"));
 const jobs=JSON.parse(await fs.readFile("artifacts/szakmester/public/data/job-board-platform-promo.json"));
 const names=[...new Set([...promo.slides,...masters.slides,...jobs.slides].map(s=>s.image)),"data/home-platform-promo.json","data/master-finder-platform-promo.json","data/job-board-platform-promo.json","css/ad-slider-trial.css","js/ad-slider-trial.js","js/master-finder-slider.js","js/banner-studio-live.js","js/hu-approved-copy.js","php/hu-approved-copy.php"];
 const c=await connect();c.prepareTransfer=ftp.enterPassiveModeIPv4;
 try{
  const plans=[];
  for(const name of names){
   const before=await read(c,root+name),next=await fs.readFile("artifacts/szakmester/public/"+name);
   const expected=released.files.find(f=>f.name===name) || baseline.files.find(f=>f.name===name);
   if(expected)assert.equal(sha(before),expected.after || expected.hash,"Concurrent live change: "+name);
   else assert.equal(before,null,"New file must not overwrite existing source: "+name);
   if(before && sha(before)===sha(next))continue;
   plans.push({name,before,next});
  }
  const backup="/szakmester.hu/private-data/home-ad-promo/"+new Date().toISOString().replace(/\D/g,"");
  await c.ensureDir(backup);
  for(const p of plans)if(p.before){
   const dest=backup+"/"+p.name.replaceAll("/","_");await c.uploadFrom(Readable.from(p.before),dest);assert.equal(sha(await read(c,dest)),sha(p.before));
  }
  const receipt={backup,files:released.files,removed:released.removed||[],scope:"Owner correction: smaller, modern HU homepage Hirdetés carousel in dark navy/orange, with alternating photo sides. Keep all six people photographs, full text, seven links, section SEO and homepage metadata. Other advertising slots unchanged."};
  await fs.mkdir(out,{recursive:true});
  for(const p of plans){
   await c.ensureDir(root+p.name.split("/").slice(0,-1).join("/"));
   const stage=root+p.name+".promo-stage"+(p.name.endsWith(".js")?".js":"");
   try{
    await c.uploadFrom(Readable.from(p.next),stage);assert.equal(sha(await read(c,stage)),sha(p.next));
    const current=await read(c,root+p.name);assert.equal(current?sha(current):null,p.before?sha(p.before):null);
    await c.rename(stage,root+p.name);assert.equal(sha(await read(c,root+p.name)),sha(p.next));
   }finally{await c.remove(stage).catch(()=>{});}
   const entry={name:p.name,before:p.before?sha(p.before):null,after:sha(p.next)},prior=receipt.files.findIndex(f=>f.name===p.name);
   if(prior===-1)receipt.files.push(entry);else receipt.files[prior]=entry;
   await fs.writeFile(out+"/release.json",JSON.stringify(receipt,null,2));console.log("Verified:",p.name);
  }
  const used=new Set([...promo.slides,...masters.slides,...jobs.slides].map(s=>s.image));
  for(const f of released.files.filter(f=>f.name.startsWith("images/home-platform-promo/")&&!used.has(f.name))){
   const old=await read(c,root+f.name);
   if(old){
    assert.equal(sha(old),f.after,"Do not delete a concurrently edited old image");
    const dest=backup+"/"+f.name.replaceAll("/","_");
    await c.uploadFrom(Readable.from(old),dest);assert.equal(sha(await read(c,dest)),f.after);
    await c.remove(root+f.name);assert.equal(await read(c,root+f.name),null);
    receipt.removed.push({name:f.name,hash:f.after,backup:dest});
    console.log("Removed replaced photo:",f.name);
   }
   receipt.files=receipt.files.filter(entry=>entry.name!==f.name);
  }
  await fs.writeFile(out+"/release.json",JSON.stringify(receipt,null,2));
 }finally{c.close();}
}
main().catch(e=>{console.error("Home ad promotion release:",e.name,e.message);process.exitCode=1;});
