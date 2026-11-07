"use strict";
const fs=require("node:fs/promises"),assert=require("node:assert/strict"),{Readable}=require("node:stream");
const ftp=require("../node_modules/basic-ftp"),{connect,read,sha}=require("../daily-tips/remote.cjs");
const leftMaster=process.argv.includes("--left-master");
const root="/szakmester.hu/public_html/",out=leftMaster?"generated-artifacts/hu-slider-master-left":"generated-artifacts/hu-slider-text-sync";
async function main(){
 const prior=JSON.parse(await fs.readFile(leftMaster?"generated-artifacts/hu-slider-text-sync/release.json":"generated-artifacts/hu-employment-url/release.json"));
 if(leftMaster)prior.files.push(...JSON.parse(await fs.readFile("generated-artifacts/hu-employment-url/release.json")).files.filter(p=>p.name==="data/home-hero-defaults.json"));
 const receipt={backup:"/szakmester.hu/private-data/slider-text-sync/"+new Date().toISOString().replace(/\D/g,""),files:[],scope:leftMaster?"Owner-supplied HU master slide left copy only; right copy, images, links, page metadata and admin stores unchanged":"HU homepage upper heading/description follows active slide; existing texts, images, navigation and admin stores unchanged"};
 await fs.mkdir(out,{recursive:true});
 for(const name of ["js/hu-approved-copy.js","php/hu-approved-copy.php",...(leftMaster?["data/home-hero-defaults.json"]:[])]){
  const c=await connect();c.prepareTransfer=ftp.enterPassiveModeIPv4;
  try{
   const before=await read(c,root+name),next=await fs.readFile("artifacts/szakmester/public/"+name);
   assert.equal(sha(before),prior.files.find(p=>p.name===name)?.after,"Concurrent live change: "+name);
   if(name==="data/home-hero-defaults.json"){
    const original=JSON.parse(before),changed=JSON.parse(next);
    const first={...changed.entries[0]};delete first.introHeading;delete first.introDescription;
    assert.deepEqual(first,original.entries[0],"Right-side master slide data must stay unchanged");
    assert.deepEqual(changed.entries.slice(1),original.entries.slice(1),"Other slides must stay unchanged");
   }
   const backup=receipt.backup+"/"+name.replaceAll("/","_");
   await c.ensureDir(receipt.backup);await c.uploadFrom(Readable.from(before),backup);
   assert.equal(sha(await read(c,backup)),sha(before));
   const stage=root+name+".slider-text-stage";
   try{
    await c.uploadFrom(Readable.from(next),stage);assert.equal(sha(await read(c,stage)),sha(next));
    assert.equal(sha(await read(c,root+name)),sha(before));await c.rename(stage,root+name);
    assert.equal(sha(await read(c,root+name)),sha(next));
   }finally{await c.remove(stage).catch(()=>{});}
   receipt.files.push({name,before:sha(before),after:sha(next)});
   await fs.writeFile(out+"/release.json",JSON.stringify(receipt,null,2));
   console.log("Verified:",name);
  }finally{c.close();}
 }
 console.log("PASS: existing slider content now also controls the upper text; verified private backups and live file hashes.");
}
main().catch(e=>{console.error("Slider text sync:",e.name,e.code||"",e.message);process.exitCode=1;});
