"use strict";
const fs=require("node:fs/promises"),path=require("node:path"),assert=require("node:assert/strict");
const {Readable}=require("node:stream"),{execFileSync}=require("node:child_process");
const {connect,read,sha}=require("../daily-tips/remote.cjs");
const root="/szakmester.hu/public_html",out="generated-artifacts/social-still-release",version="detail-social-still-20261116";
const image="images/social/szakmester-tiktok-profil-allokep-20261116.webp";
const baseline={
 "js/ad-profile-layout-v2.js":"social-newtab-release",
 "css/ad-profile-layout-v2.css":"social-basic-choice-release",
 "js/master-onboarding-form-v1.js":"social-basic-choice-release",
 "php/master-form-policy.php":"social-basic-choice-release",
 "php/public-member-registrations.php":"social-basic-choice-release",
 "php/hu-ad-profile-core.php":"tiktok-handle-correction",
 "mester-adatlap-feladas.php":"social-basic-choice-release",
};
async function save(name,bytes){const file=path.join(out,name);await fs.mkdir(path.dirname(file),{recursive:true});await fs.writeFile(file,bytes);}
(async()=>{
 const c=await connect(),files=[];
 try{
  const names=[image,"php/hu-master-media.php","php/master-form-policy.php","php/public-member-registrations.php",
   "php/hu-ad-profile-core.php","php/master-sheet-admin.php","css/ad-profile-layout-v2.css","js/ad-profile-layout-v2.js",
   "js/master-onboarding-form-v1.js","mester-adatlap-feladas.php","index.html","php/live-catalog-bootstrap.php"];
  for(const name of names){
   const before=await read(c,root+"/"+name);
   let after;
   if(name===image){assert.equal(before,null,"Image already exists");after=await fs.readFile("artifacts/szakmester/public/"+name);}
   else if(["index.html","php/live-catalog-bootstrap.php"].includes(name)){
    assert(before?.toString().includes("ad-card-presentation.js?v=detail-social-newtab-20261116"));
    after=Buffer.from(before.toString().replaceAll("ad-card-presentation.js?v=detail-social-newtab-20261116","ad-card-presentation.js?v="+version));
   }else{
    assert(before,"Missing live source: "+name);
    const expected=baseline[name]?await fs.readFile("generated-artifacts/"+baseline[name]+"/after/"+name)
     :execFileSync("git",["show","HEAD:artifacts/szakmester/public/"+name]);
    await save("before/"+name,before);
    assert(before.equals(expected),"Unreviewed live difference: "+name);
    after=await fs.readFile("artifacts/szakmester/public/"+name);
   }
   if(name.endsWith(".php"))execFileSync("php",["-l"],{input:after});
   if(name.endsWith(".js"))execFileSync(process.execPath,["--check"],{input:after});
   if(before)await save("before/"+name,before);await save("after/"+name,after);files.push({name,before,after});
  }
  for(const f of files){const current=await read(c,root+"/"+f.name);assert(f.before?current?.equals(f.before):current===null,"Concurrent live edit");}
  await c.ensureDir(root+"/images/social");
  for(const f of files){
   const target=root+"/"+f.name,stage=target+".social-still-stage";
   assert.equal(await read(c,stage),null);
   const current=await read(c,target);assert(f.before?current?.equals(f.before):current===null,"Concurrent live edit");
   try{
    await c.uploadFrom(Readable.from(f.after),stage);assert((await read(c,stage)).equals(f.after));
    await c.rename(stage,target);assert((await read(c,target)).equals(f.after));
   }finally{await c.remove(stage).catch(()=>{});}
   console.log("Published",f.name);
  }
 }finally{c.close();}
 for(const f of files.filter(f=>/\.(js|css|webp)$/.test(f.name))){
  const response=await fetch("https://www.szakmester.hu/"+f.name+"?v="+version);
  assert.equal(response.status,200);assert.equal(sha(Buffer.from(await response.arrayBuffer())),sha(f.after));
 }
 const response=await fetch("https://www.szakmester.hu/php/hu-public-masters.php?id=platform%3APADS-HU-C-116&check=social-still");
 assert.equal(response.status,200);const data=await response.json();
 assert.equal(data.record.socialPreviewPlatform,"tiktok");assert.equal(data.record.socialPreviewImageUrl,"https://www.szakmester.hu/"+image);
 assert.equal(data.record.socials.tiktok,"https://www.tiktok.com/@szakmester");
 assert((await(await fetch("https://www.szakmester.hu/")).text()).includes("ad-card-presentation.js?v="+version));
 await save("receipt.json",JSON.stringify({files:files.map(f=>({name:f.name,before:f.before?sha(f.before):null,after:sha(f.after)})),accountDataUntouched:true},null,2));
 console.log("PASS live asset/image hashes, public chosen picture and cache version; no account data changed");
})().catch(e=>{console.error(e.message);process.exitCode=1;});
