"use strict";
const fs=require("node:fs/promises"),assert=require("node:assert/strict"),{Readable}=require("node:stream");
const ftp=require("../node_modules/basic-ftp"),{connect,read,sha}=require("../daily-tips/remote.cjs");
const name="data/home-hero-defaults.json",root="/szakmester.hu/public_html/";
const worker=process.argv.includes("--worker"),ads=process.argv.includes("--ads"),id=ads?"ads":worker?"worker":"jobs",folder="hu-slider-"+id+"-copy";
async function main(){
 const c=await connect();c.prepareTransfer=ftp.enterPassiveModeIPv4;
 try{
  const prior=JSON.parse(await fs.readFile("generated-artifacts/"+(ads?"hu-slider-worker-copy":worker?"hu-slider-stable":"hu-slider-short-title")+"/release.json"));
  const before=await read(c,root+name),next=await fs.readFile("artifacts/szakmester/public/"+name);
  assert(before,"Existing live defaults required");
  assert.equal(sha(before),prior.files.find(f=>f.name===name).after,"Concurrent live change");
  const old=JSON.parse(before),changed=JSON.parse(next),expected=structuredClone(old);
  const fields=["introHeading","introDescription","heading","description",...(ads?["label","compactLabel","eyebrow","cta","href"]:[])];
  const entry=changed.entries.find(e=>e.id===id),previous=expected.entries.find(e=>e.id===id);
  for(const field of fields)previous[field]=entry[field];
  assert.deepEqual(changed,expected,"Only selected slide left/right text may change");
  const stored=await read(c,root+"admin-data/site-config.json");
  if(stored){
   const saved=JSON.parse(stored).homeHero?.entries?.find(e=>e.id===id);
   for(const field of fields)if(saved?.[field]!==undefined)assert.deepEqual(saved[field],entry[field],"Admin copy override requires separate targeted handling");
  }
  const backup="/szakmester.hu/private-data/slider-"+id+"-copy/"+new Date().toISOString().replace(/\D/g,"");
  await c.ensureDir(backup);await c.uploadFrom(Readable.from(before),backup+"/home-hero-defaults.json");
  assert.equal(sha(await read(c,backup+"/home-hero-defaults.json")),sha(before));
  const stage=root+name+".jobs-copy-stage";
  try{
   await c.uploadFrom(Readable.from(next),stage);assert.equal(sha(await read(c,stage)),sha(next));
   assert.equal(sha(await read(c,root+name)),sha(before));
   await c.rename(stage,root+name);assert.equal(sha(await read(c,root+name)),sha(next));
  }finally{await c.remove(stage).catch(()=>{});}
  await fs.mkdir("generated-artifacts/"+folder,{recursive:true});
  await fs.writeFile("generated-artifacts/"+folder+"/release.json",JSON.stringify({backup,files:[{name,before:sha(before),after:sha(next)}],scope:"Only homepage "+id+" slide left/right copy, with approved publication clarification; other slides, images, links, metadata and account/job behavior unchanged"},null,2));
  console.log("PASS: only the approved "+id+" slide text changed; private backup and production bytes verified.");
 }finally{c.close();}
}
main().catch(e=>{console.error("Jobs copy release:",e.name,e.message);process.exitCode=1;});
