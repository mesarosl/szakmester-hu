"use strict";
const fs=require("node:fs/promises"),path=require("node:path"),assert=require("node:assert/strict");
const {Readable}=require("node:stream"),{execFileSync}=require("node:child_process");
const {connect,read,sha}=require("../daily-tips/remote.cjs");
const root="/szakmester.hu/public_html",out="generated-artifacts/tiktok-handle-correction";
const oldUrl="https://www.tiktok.com/@szakmesterhu",newUrl="https://www.tiktok.com/@szakmester";
async function save(name,bytes){const file=path.join(out,name);await fs.mkdir(path.dirname(file),{recursive:true});await fs.writeFile(file,bytes);}
(async()=>{
 const c=await connect(),files=[];
 try{
  for(const name of ["php/hu-ad-profile-core.php","index.html","index.static.html"]){
   const before=await read(c,root+"/"+name);
   if(!before){assert.notEqual(name,"php/hu-ad-profile-core.php");continue;}
   if(!before.toString().includes(oldUrl)){assert(before.toString().includes(newUrl));continue;}
   const after=Buffer.from(before.toString().replaceAll(oldUrl,newUrl));
   if(name.endsWith(".php"))execFileSync("php",["-l"],{input:after});
   await save("before/"+name,before);await save("after/"+name,after);files.push({name,before,after});
  }
  for(const f of files){
   const target=root+"/"+f.name,stage=target+".tiktok-handle-stage";
   assert.equal(await read(c,stage),null);
   assert((await read(c,target)).equals(f.before),"Concurrent edit");
   try{
    await c.uploadFrom(Readable.from(f.after),stage);assert((await read(c,stage)).equals(f.after));
    await c.rename(stage,target);assert((await read(c,target)).equals(f.after));
   }finally{await c.remove(stage).catch(()=>{});}
   console.log("Corrected",f.name);
  }
 }finally{c.close();}
 await save("receipt.json",JSON.stringify(files.map(f=>({name:f.name,before:sha(f.before),after:sha(f.after)})),null,2));
 const response=await fetch("https://www.szakmester.hu/php/hu-public-masters.php?id="+encodeURIComponent("platform:PADS-HU-C-116")+"&verify=tiktok-handle");
 assert.equal(response.status,200);const data=await response.json();
 assert.equal(data.record.socials.tiktok,newUrl);
 console.log("PASS live public advertisement uses @szakmester");
})().catch(e=>{console.error(e.message);process.exitCode=1;});
