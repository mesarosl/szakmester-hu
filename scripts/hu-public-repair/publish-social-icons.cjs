"use strict";
const fs=require("node:fs/promises"),path=require("node:path"),assert=require("node:assert/strict"),{Readable}=require("node:stream"),{execFileSync}=require("node:child_process");
const {connect,read,sha}=require("../daily-tips/remote.cjs");
const root="/szakmester.hu/public_html/",out="generated-artifacts/ad-social-icons";
const names=["css/ad-profile-layout-v2.css","js/ad-profile-layout-v2.js","js/ad-card-presentation.js","php/live-catalog-bootstrap.php","hirdetes.php"];
(async()=>{
 const client=await connect(),plans=[];
 let prior;try{prior=JSON.parse(await fs.readFile(out+"/receipt.json","utf8"));}catch(e){if(e.code!=="ENOENT")throw e;}
 try{
  for(const name of names){
   let after=await fs.readFile("artifacts/szakmester/public/"+name);
   const before=await read(client,root+name);
   const baseline=name==="js/ad-profile-layout-v2.js"
    ?execFileSync("git",["show","HEAD:artifacts/szakmester/public/"+name])
    :await fs.readFile("generated-artifacts/ad-dialog-spacing/after/"+name);
   if(name==="php/live-catalog-bootstrap.php"){
    const oldLine=baseline.toString().split("\n").find(l=>l.includes("ad-card-presentation.js?v=compact-hours-20261118"));
    const newLine=after.toString().split("\n").find(l=>l.includes("ad-card-presentation.js?v=social-icons-20261118b"));
    assert(oldLine&&newLine);after=Buffer.from(baseline.toString().replace(oldLine,newLine));
   }
   assert(before?.equals(baseline)||before?.equals(after)||prior?.files.some(p=>p.name===name&&p.after===sha(before)),"Live baseline differs: "+name);
   for(const [dir,bytes]of [["before",before],["after",after]]){
    const file=out+"/"+dir+"/"+name;await fs.mkdir(path.dirname(file),{recursive:true});await fs.writeFile(file,bytes);
   }
   if(name.endsWith(".php"))execFileSync("php",["-l"],{input:after});
   if(name.endsWith(".js"))execFileSync(process.execPath,["--check"],{input:after});
   plans.push({name,before,after,target:root+name,stage:root+name+".social-icons-stage"+path.extname(name)});
  }
  for(const p of plans){
   if(p.before.equals(p.after))continue;
   assert.equal(await read(client,p.stage),null);
   try{
    await client.uploadFrom(Readable.from(p.after),p.stage);
    assert((await read(client,p.stage))?.equals(p.after));
    assert((await read(client,p.target))?.equals(p.before),"Concurrent modification");
    await client.rename(p.stage,p.target);assert((await read(client,p.target))?.equals(p.after));
   }finally{await client.remove(p.stage).catch(()=>{});}
  }
 }finally{client.close();}
 for(const p of plans.filter(p=>!p.name.endsWith(".php"))){
  const r=await fetch("https://www.szakmester.hu/"+p.name+"?v=social-icons-20261118b");
  assert.equal(r.status,200);assert.equal(sha(Buffer.from(await r.arrayBuffer())),sha(p.after));
 }
 for(const url of ["https://www.szakmester.hu/","https://www.szakmester.hu/hirdetes/szakmester-hu-autobonto-budapest-3146635280/"]){
  const r=await fetch(url);assert.equal(r.status,200);
  assert((await r.text()).includes("ad-card-presentation.js?v=social-icons-20261118b"));
 }
 await fs.writeFile(out+"/receipt.json",JSON.stringify({files:plans.map(p=>({name:p.name,before:sha(p.before),after:sha(p.after)})),scope:"HU public-ad social icons; saved records unchanged"},null,2));
 console.log("PASS staged FTPS readback, HTTP hashes, shared URL and homepage cache versions");
})().catch(e=>{console.error(e.message);process.exitCode=1;});
