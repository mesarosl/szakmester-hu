"use strict";
const fs=require("node:fs/promises"),assert=require("node:assert/strict"),{Readable}=require("node:stream");
const ftp=require("../node_modules/basic-ftp"),{connect,read,sha}=require("../daily-tips/remote.cjs");
const root="/szakmester.hu/public_html/",out="generated-artifacts/hu-slider-stable";
async function main(){
 const expected=new Map();
 for(const folder of ["hu-slider-mobile","hu-slider-jobs-copy"]){
  for(const f of JSON.parse(await fs.readFile("generated-artifacts/"+folder+"/release.json")).files)expected.set(f.name,f.after);
 }
 const c=await connect();c.prepareTransfer=ftp.enterPassiveModeIPv4;
 try{
  const plans=[];
  for(const name of ["data/home-hero-defaults.json","css/hu-approved-copy.css","js/hu-approved-copy.js"]){
   const before=await read(c,root+name),next=await fs.readFile("artifacts/szakmester/public/"+name);
   assert.equal(sha(before),expected.get(name),"Concurrent live change: "+name);
   if(name.endsWith(".json")){
    const a=JSON.parse(before),b=JSON.parse(next);for(const field of ["heading","description"])a.entries[1][field]=b.entries[1][field];
    assert.deepEqual(a,b,"Only jobs right copy may change");
   }
   plans.push({name,before,next});
  }
  const backup="/szakmester.hu/private-data/slider-stable/"+new Date().toISOString().replace(/\D/g,"");
  await c.ensureDir(backup);
  for(const p of plans){const path=backup+"/"+p.name.replaceAll("/","_");await c.uploadFrom(Readable.from(p.before),path);assert.equal(sha(await read(c,path)),sha(p.before));}
  const receipt={backup,files:[],scope:"Shorten jobs right text; reserve stable responsive text heights and fixed thumbnail heights; other copy, images, URLs, page metadata and business behavior unchanged"};
  await fs.mkdir(out,{recursive:true});
  for(const p of plans){
   const stage=root+p.name+".stable-stage";
   try{
    await c.uploadFrom(Readable.from(p.next),stage);assert.equal(sha(await read(c,stage)),sha(p.next));assert.equal(sha(await read(c,root+p.name)),sha(p.before));
    await c.rename(stage,root+p.name);assert.equal(sha(await read(c,root+p.name)),sha(p.next));
   }finally{await c.remove(stage).catch(()=>{});}
   receipt.files.push({name:p.name,before:sha(p.before),after:sha(p.next)});await fs.writeFile(out+"/release.json",JSON.stringify(receipt,null,2));console.log("Verified:",p.name);
  }
 }finally{c.close();}
}
main().catch(e=>{console.error("Stable slider release:",e.name,e.message);process.exitCode=1;});
