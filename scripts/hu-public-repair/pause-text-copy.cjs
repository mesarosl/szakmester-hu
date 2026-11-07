"use strict";
const fs=require("node:fs/promises"),assert=require("node:assert/strict"),{Readable}=require("node:stream");
const ftp=require("../node_modules/basic-ftp"),{connect,read,sha}=require("../daily-tips/remote.cjs");
const root="/szakmester.hu/public_html/",name="php/content-protection/content-protection.js",out="generated-artifacts/hu-copy-pause";
const edits=[
 ["  var started = false;","  var started = false;\n  // Temporary owner-requested text review; image and server protections remain.\n  var textCopyPaused = true;"],
 ['started && !exemptRoute());','started && !textCopyPaused && !exemptRoute());'],
 ['|| ((event.ctrlKey || event.metaKey) && ["c", "x"].includes(key)', '|| (!textCopyPaused && (event.ctrlKey || event.metaKey) && ["c", "x"].includes(key)'],
 ['function clipboard(event) { if (applies(event))','function clipboard(event) { if (!textCopyPaused && applies(event))'],
];
async function main(){
 const c=await connect();c.prepareTransfer=ftp.enterPassiveModeIPv4;
 try{
  const before=await read(c,root+name);assert(before);let text=before.toString();
  assert(!text.includes("var textCopyPaused"),"Already changed; inspect before resuming");
  for(const [old,next]of edits){assert.equal(text.split(old).length,2,"Unexpected live protection baseline");text=text.replace(old,next);}
  const next=Buffer.from(text),local=await fs.readFile("artifacts/szakmester/public/"+name);
  assert.equal(sha(next),sha(local),"Live/local implementation must agree");
  await fs.mkdir(out,{recursive:true});await fs.writeFile(out+"/before.js",before);await fs.writeFile(out+"/after.js",next);
  const backup="/szakmester.hu/private-data/text-copy-pause/"+new Date().toISOString().replace(/\D/g,"");
  await c.ensureDir(backup);await c.uploadFrom(Readable.from(before),backup+"/content-protection.js");
  assert.equal(sha(await read(c,backup+"/content-protection.js")),sha(before));
  const stage=root+name+".text-copy-stage.js";
  try{
   await c.uploadFrom(Readable.from(next),stage);assert.equal(sha(await read(c,stage)),sha(next));
   assert.equal(sha(await read(c,root+name)),sha(before));await c.rename(stage,root+name);
   assert.equal(sha(await read(c,root+name)),sha(next));
  }finally{await c.remove(stage).catch(()=>{});}
  const r=await fetch("https://www.szakmester.hu/"+name+"?copy-review="+Date.now());
  assert.equal(r.status,200);assert.equal(sha(Buffer.from(await r.arrayBuffer())),sha(next));
  await fs.writeFile(out+"/release.json",JSON.stringify({name,before:sha(before),after:sha(next),backup,scope:"HU text selection/copy/cut only; no rate-limit, image or account protection changes"},null,2));
  console.log("PASS: temporary HU text-copy pause published; private backup, FTP and public HTTP bytes verified.");
 }finally{c.close();}
}
main().catch(e=>{console.error("Text-copy pause:",e.name,e.code||"",e.message);process.exitCode=1;});
