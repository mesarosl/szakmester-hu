"use strict";
const fs=require("node:fs/promises"),path=require("node:path"),assert=require("node:assert/strict");
const {Readable}=require("node:stream"),{execFileSync}=require("node:child_process");
const {connect,read,sha}=require("../daily-tips/remote.cjs");
const root="/szakmester.hu/public_html",out="generated-artifacts/social-basic-choice-release",version="detail-social-choice-20261116";
async function save(name,bytes){const file=path.join(out,name);await fs.mkdir(path.dirname(file),{recursive:true});await fs.writeFile(file,bytes);}
(async()=>{
 const c=await connect(),files=[];
 const names=["php/master-form-policy.php","php/public-member-registrations.php","php/hu-ad-profile-core.php",
  "js/master-onboarding-form-v1.js","js/ad-profile-layout-v2.js","css/ad-profile-layout-v2.css","mester-adatlap-feladas.php","index.html","php/live-catalog-bootstrap.php"];
 try{
  for(const name of names){
   const before=await read(c,root+"/"+name);assert(before,"Missing live source: "+name);
   let after;
   if(["index.html","php/live-catalog-bootstrap.php"].includes(name)){
    assert(before.toString().includes("ad-card-presentation.js?v=detail-social-ready-20261116"));
    after=Buffer.from(before.toString().replaceAll("ad-card-presentation.js?v=detail-social-ready-20261116","ad-card-presentation.js?v="+version));
   }else{
    const baseline=["js/ad-profile-layout-v2.js","css/ad-profile-layout-v2.css"].includes(name)
     ?await fs.readFile("generated-artifacts/social-preview-ready/after/"+name)
     :execFileSync("git",["show","HEAD:artifacts/szakmester/public/"+name]);
    await save("before/"+name,before);
    assert(before.equals(baseline),"Unreviewed live difference: "+name);
    after=await fs.readFile("artifacts/szakmester/public/"+name);
   }
   if(name.endsWith(".php"))execFileSync("php",["-l"],{input:after});
   if(name.endsWith(".js"))execFileSync(process.execPath,["--check"],{input:after});
   await save("before/"+name,before);await save("after/"+name,after);files.push({name,before,after});
  }
  for(const f of files)assert((await read(c,root+"/"+f.name)).equals(f.before),"Concurrent live edit: "+f.name);
  for(const f of files){
   const target=root+"/"+f.name,stage=target+".social-choice-stage";
   assert.equal(await read(c,stage),null);assert((await read(c,target)).equals(f.before));
   try{
    await c.uploadFrom(Readable.from(f.after),stage);assert((await read(c,stage)).equals(f.after));
    await c.rename(stage,target);assert((await read(c,target)).equals(f.after));
   }finally{await c.remove(stage).catch(()=>{});}
   console.log("Published",f.name);
  }
 }finally{c.close();}
 for(const f of files.filter(f=>/\.(js|css)$/.test(f.name))){
  const response=await fetch("https://www.szakmester.hu/"+f.name+"?v="+version);
  assert.equal(response.status,200);assert.equal(sha(Buffer.from(await response.arrayBuffer())),sha(f.after));
 }
 const home=await(await fetch("https://www.szakmester.hu/")).text();
 assert(home.includes("ad-card-presentation.js?v="+version));
 await save("receipt.json",JSON.stringify({files:files.map(f=>({name:f.name,before:sha(f.before),after:sha(f.after)})),accountDataUntouched:true},null,2));
 console.log("PASS live source readback, HTTP asset hashes and public cache version; no account writes");
})().catch(e=>{console.error(e.message);process.exitCode=1;});
