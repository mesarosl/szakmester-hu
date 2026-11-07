"use strict";
// Public HTTP verifies large JS bytes; private FTPS backups use small gzip parts.
const fs=require("node:fs/promises"),assert=require("node:assert/strict");
const {Readable}=require("node:stream"),{gzipSync,gunzipSync}=require("node:zlib");
const ftp=require("../node_modules/basic-ftp"),{connect,read,sha}=require("../daily-tips/remote.cjs");
const out="generated-artifacts/hu-ads-name",root="/szakmester.hu/public_html/";
async function session(){const c=await connect();c.prepareTransfer=ftp.enterPassiveModeIPv4;return c;}
async function http(name){const r=await fetch("https://www.szakmester.hu/"+name+"?rename-readback="+Date.now(),{signal:AbortSignal.timeout(30000)});assert.equal(r.status,200);return Buffer.from(await r.arrayBuffer());}
async function main(){
 const manifest=JSON.parse(await fs.readFile(out+"/manifest.json")),receipt=JSON.parse(await fs.readFile(out+"/release.json"));
 const p=manifest.find(row=>row.name.startsWith("assets/"));
 const before=await fs.readFile(out+"/baseline/"+p.name),next=await fs.readFile(out+"/candidate/"+p.name);
 assert.equal(sha(before),p.before);assert.equal(sha(next),p.after);
 const current=await http(p.name);
 if(sha(current)!==p.after){
  assert.equal(sha(current),p.before,"Concurrent bundle change");
  const compressed=gzipSync(before),parts=[],verified=[];
  for(let offset=0;offset<compressed.length;offset+=48*1024){
   const bytes=compressed.subarray(offset,offset+48*1024);
   const name=receipt.backup+"/bundle-original.gz.part-"+String(parts.length).padStart(3,"0");
   const c=await session();
   try{
    await c.uploadFrom(Readable.from(bytes),name);
    const restored=await read(c,name);assert.equal(sha(restored),sha(bytes));
    verified.push(restored);parts.push({name,hash:sha(bytes),bytes:bytes.length});
   }finally{c.close();}
  }
  assert.equal(sha(gunzipSync(Buffer.concat(verified))),p.before);
  receipt.bundleBackup={encoding:"gzip split into ordered parts",parts,originalHash:p.before};
  await fs.writeFile(out+"/release.json",JSON.stringify(receipt,null,2));
  console.log("PASS: compressed private bundle backup verified.");
  const stage=root+p.name+".ads-name-stage",c=await session();
  try{
   await c.uploadFrom(Readable.from(next),stage);
   console.log("Bundle upload complete; checking public bytes.");
   assert.equal(sha(await http(p.name+".ads-name-stage")),p.after);
   assert.equal(sha(await http(p.name)),p.before);
   await c.rename(stage,root+p.name);
   assert.equal(sha(await http(p.name)),p.after);
  }finally{await c.remove(stage).catch(()=>{});c.close();}
 }
 if(!receipt.files.some(row=>row.name===p.name))receipt.files.push(p);
 await fs.writeFile(out+"/release.json",JSON.stringify(receipt,null,2));
 console.log("PASS: live bundle renamed and HTTP hash-verified.");
}
main().catch(e=>{console.error("Bundle continuation failed:",e.name,e.code||"",e.message);process.exitCode=1;});
