"use strict";
const fs=require("node:fs/promises"),assert=require("node:assert/strict"),{Readable}=require("node:stream");
const ftp=require("../node_modules/basic-ftp"),{connect,read,sha}=require("../daily-tips/remote.cjs");
const name="data/home-hero-defaults.json",root="/szakmester.hu/public_html/";
const oldTitle="Szakemberkereső – Találja meg Magyarország és a világ legjobb szakembereit!";
const newTitle="Szakemberkereső – Találja meg az Önnek megfelelő szakembert!";
async function main(){
 const c=await connect();c.prepareTransfer=ftp.enterPassiveModeIPv4;
 try{
  const before=await read(c,root+name),next=await fs.readFile("artifacts/szakmester/public/"+name);
  assert(before,"Existing live defaults required");
  assert.equal(before.toString().split(oldTitle).length,2,"Expected exactly one old heading");
  assert.equal(next.toString(),before.toString().replace(oldTitle,newTitle),"Only the approved heading may change");
  const stored=await read(c,root+"admin-data/site-config.json");
  if(stored){
   const saved=JSON.parse(stored).homeHero?.entries?.find(e=>e.id==="master");
   assert(!saved?.introHeading || saved.introHeading===newTitle,"Admin heading override requires separate targeted handling");
  }
  const backup="/szakmester.hu/private-data/slider-left-title/"+new Date().toISOString().replace(/\D/g,"");
  await c.ensureDir(backup);await c.uploadFrom(Readable.from(before),backup+"/home-hero-defaults.json");
  assert.equal(sha(await read(c,backup+"/home-hero-defaults.json")),sha(before));
  const stage=root+name+".title-stage";
  try{
   await c.uploadFrom(Readable.from(next),stage);assert.equal(sha(await read(c,stage)),sha(next));
   assert.equal(sha(await read(c,root+name)),sha(before));
   await c.rename(stage,root+name);assert.equal(sha(await read(c,root+name)),sha(next));
  }finally{await c.remove(stage).catch(()=>{});}
  await fs.mkdir("generated-artifacts/hu-slider-left-title",{recursive:true});
  await fs.writeFile("generated-artifacts/hu-slider-left-title/release.json",JSON.stringify({backup,files:[{name,before:sha(before),after:sha(next)}],scope:"Only master introHeading; descriptions, right side, other slides, metadata and admin data unchanged"},null,2));
  console.log("PASS: only the approved left heading changed; private backup and production bytes verified.");
 }finally{c.close();}
}
main().catch(e=>{console.error("Title release:",e.name,e.message);process.exitCode=1;});
