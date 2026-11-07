"use strict";
const fs=require("node:fs/promises"),assert=require("node:assert/strict");
const {Readable}=require("node:stream"),ftp=require("../node_modules/basic-ftp");
const {connect,read,sha}=require("../daily-tips/remote.cjs");
const root="/szakmester.hu/public_html/",out="generated-artifacts/hu-ads-name";
async function main(){
 const manifest=JSON.parse(await fs.readFile(out+"/manifest.json"));
 const receipt=JSON.parse(await fs.readFile(out+"/release.json"));
 for(const p of manifest.filter(row=>!receipt.files.some(done=>done.name===row.name))){
  const c=await connect();c.prepareTransfer=ftp.enterPassiveModeIPv4;
  try{
   const current=await read(c,root+p.name);
   if(sha(current)!==p.after){
    assert.equal(sha(current),p.before,"Concurrent target change");
    const before=await fs.readFile(out+"/baseline/"+p.name),next=await fs.readFile(out+"/candidate/"+p.name);
    assert.equal(sha(before),p.before);assert.equal(sha(next),p.after);
    const saved=receipt.backup+"/"+p.name.replaceAll("/","_"),stage=root+p.name+".ads-name-stage";
    const backup=await read(c,saved);
    if(backup)assert.equal(sha(backup),p.before);
    else{
     await c.uploadFrom(Readable.from(before),saved);
     assert.equal(sha(await read(c,saved)),p.before);
    }
    try{
     const staged=await read(c,stage);
     if(!staged||sha(staged)!==p.after)await c.uploadFrom(Readable.from(next),stage);
     assert.equal(sha(await read(c,stage)),p.after);
     assert.equal(sha(await read(c,root+p.name)),p.before);
     await c.rename(stage,root+p.name);
     assert.equal(sha(await read(c,root+p.name)),p.after);
    }finally{await c.remove(stage).catch(()=>{});}
   }
   receipt.files.push(p);
   await fs.writeFile(out+"/release.json",JSON.stringify(receipt,null,2));
   console.log("Verified:",p.name);
  }finally{c.close();}
 }
 console.log("PASS: all reviewed rename files committed and verified.");
}
main().catch(e=>{console.error("Rename continuation stopped:",e.name,e.code||"");process.exitCode=1;});
