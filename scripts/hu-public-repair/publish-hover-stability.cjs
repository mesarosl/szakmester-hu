"use strict";
const fs=require("node:fs/promises"),assert=require("node:assert/strict"),{execFileSync}=require("node:child_process");
const{Readable}=require("node:stream"),{connect,read,sha}=require("../daily-tips/remote.cjs");
(async()=>{
 const c=await connect(),root="/szakmester.hu/public_html/",out="generated-artifacts/hu-hover-stability";
 const names=["css/hu-approved-copy.css","js/hu-approved-copy.js"],plans=[];
 try{
  await fs.mkdir(out,{recursive:true});
  for(const name of names){
   const source="artifacts/szakmester/public/"+name,before=await read(c,root+name);
   assert(before,"Existing live asset required: "+name);
   assert.equal(sha(before),sha(execFileSync("git",["show","HEAD:"+source])),"Concurrent live change: "+name);
   const next=await fs.readFile(source);plans.push({name,before,next});
  }
  const backup="/szakmester.hu/private-data/hover-stability/"+Date.now();
  await c.ensureDir(backup);
  for(const p of plans){
   const dest=backup+"/"+p.name.replaceAll("/","_");
   await c.uploadFrom(Readable.from(p.before),dest);assert.equal(sha(await read(c,dest)),sha(p.before));
  }
  const receipt={backup,scope:"Persistent HU slider style across React hover className updates; no copy, image, navigation or function removed",files:[]};
  for(const p of plans){
   const stage=root+p.name+".hover-stage"+(p.name.endsWith(".js")?".js":".css");
   try{
    await c.uploadFrom(Readable.from(p.next),stage);assert.equal(sha(await read(c,stage)),sha(p.next));
    assert.equal(sha(await read(c,root+p.name)),sha(p.before));
    await c.rename(stage,root+p.name);assert.equal(sha(await read(c,root+p.name)),sha(p.next));
   }finally{await c.remove(stage).catch(()=>{});}
   receipt.files.push({name:p.name,before:sha(p.before),after:sha(p.next)});
   await fs.writeFile(out+"/release.json",JSON.stringify(receipt,null,2));
   console.log("Verified live:",p.name);
  }
 }finally{c.close();}
})().catch(e=>{console.error(e.message);process.exitCode=1;});
