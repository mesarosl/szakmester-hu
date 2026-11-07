"use strict";
const fs=require("node:fs/promises"),assert=require("node:assert/strict"),{Readable}=require("node:stream");
const ftp=require("../node_modules/basic-ftp"),{connect,read,sha}=require("../daily-tips/remote.cjs");
const root="/szakmester.hu/public_html/",out="generated-artifacts/hu-employment-resources";
async function main(){
 const prior=JSON.parse(await fs.readFile("generated-artifacts/hu-employment-url/release.json"));
 const current=JSON.parse(await fs.readFile("generated-artifacts/hu-slider-master-left/release.json"));
 const receipt={backup:"/szakmester.hu/private-data/employment-resources/"+new Date().toISOString().replace(/\D/g,""),files:[],scope:"Restore existing CV/letter/test modules on legacy and canonical employment URLs; no layout, resource, question-bank, slider or account changes"};
 await fs.mkdir(out,{recursive:true});
 for(const name of ["js/job-seeker-toolkit-v1.js","js/job-seeker-tests-ui-v1.js","js/job-seeker-layout-v1.js","php/hu-approved-copy.php"]){
  const c=await connect();c.prepareTransfer=ftp.enterPassiveModeIPv4;
  try{
   const before=await read(c,root+name),next=await fs.readFile("artifacts/szakmester/public/"+name);
   const expected=(name.endsWith(".php")?current:prior).files.find(p=>p.name===name)?.after;
   assert.equal(sha(before),expected,"Concurrent source change: "+name);
   const backup=receipt.backup+"/"+name.replaceAll("/","_");
   await c.ensureDir(receipt.backup);await c.uploadFrom(Readable.from(before),backup);
   assert.equal(sha(await read(c,backup)),sha(before));
   const stage=root+name+".resources-stage";
   try{
    await c.uploadFrom(Readable.from(next),stage);assert.equal(sha(await read(c,stage)),sha(next));
    assert.equal(sha(await read(c,root+name)),sha(before));await c.rename(stage,root+name);
    assert.equal(sha(await read(c,root+name)),sha(next));
   }finally{await c.remove(stage).catch(()=>{});}
   receipt.files.push({name,before:sha(before),after:sha(next)});
   await fs.writeFile(out+"/release.json",JSON.stringify(receipt,null,2));console.log("Verified:",name);
  }finally{c.close();}
 }
 console.log("PASS: resource route compatibility and versioned loading repaired; original content untouched.");
}
main().catch(e=>{console.error("Resource repair:",e.name,e.code||"",e.message);process.exitCode=1;});
