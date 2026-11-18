"use strict";
const fs=require("node:fs/promises"),path=require("node:path"),assert=require("node:assert/strict"),{Readable}=require("node:stream"),{execFileSync}=require("node:child_process");
const {connect,read,sha}=require("../daily-tips/remote.cjs");
const root="/szakmester.hu/public_html/",out="generated-artifacts/ad-social-full";
const names=["css/ad-profile-layout-v2.css","js/ad-card-presentation.js","php/hu-ad-profile-core.php","php/live-catalog-bootstrap.php","hirdetes.php"];
(async()=>{
 const client=await connect(),plans=[];
 try{
  for(const name of names){
   const before=await read(client,root+name),baseline=await fs.readFile("generated-artifacts/ad-sample-map/after/"+name);
   let after=await fs.readFile("artifacts/szakmester/public/"+name);
   if(name==="php/live-catalog-bootstrap.php"){
    assert.equal(baseline.toString().split("ad-card-presentation.js?v=sample-map-20261118").length,2);
    after=Buffer.from(baseline.toString().replace("ad-card-presentation.js?v=sample-map-20261118","ad-card-presentation.js?v=social-full-20261118"));
   }
   if(name==="php/hu-ad-profile-core.php"){
    const anchor="        $safe['socials']['facebook']='https://www.facebook.com/SzakMesterOnline';\n";
    assert.equal(baseline.toString().split(anchor).length,2);
    after=Buffer.from(baseline.toString().replace(anchor,anchor+"        $safe['socials']['instagram']='https://www.instagram.com/szakmester/';\n"));
   }
   assert(before?.equals(baseline)||before?.equals(after),"Unexpected live change: "+name);
   if(name.endsWith(".php"))execFileSync("php",["-l"],{input:after});
   if(name.endsWith(".js"))execFileSync(process.execPath,["--check"],{input:after});
   for(const [dir,bytes]of [["before",before],["after",after]]){
    const file=out+"/"+dir+"/"+name;await fs.mkdir(path.dirname(file),{recursive:true});
    if(dir!=="before"||!await fs.stat(file).catch(()=>null))await fs.writeFile(file,bytes);
   }
   plans.push({name,before,after,target:root+name,stage:root+name+".social-full-stage"+path.extname(name)});
  }
  for(const p of plans){
   if(p.before.equals(p.after))continue;
   assert.equal(await read(client,p.stage),null);
   try{
    await client.uploadFrom(Readable.from(p.after),p.stage);assert((await read(client,p.stage))?.equals(p.after));
    assert((await read(client,p.target))?.equals(p.before),"Concurrent live change");
    await client.rename(p.stage,p.target);assert((await read(client,p.target))?.equals(p.after));
   }finally{await client.remove(p.stage).catch(()=>{});}
  }
 }finally{client.close();}
 for(const p of plans.filter(p=>!p.name.endsWith(".php"))){
  let verified=false;
  for(let i=0;i<3;i++){
   const r=await fetch("https://www.szakmester.hu/"+p.name+"?v=social-full-20261118");
   verified=r.status===200&&sha(Buffer.from(await r.arrayBuffer()))===sha(p.after);
   if(verified)break;await new Promise(resolve=>setTimeout(resolve,1500));
  }
  assert(verified,"Live HTTP asset mismatch: "+p.name);
 }
 const r=await fetch("https://www.szakmester.hu/php/hu-public-masters.php?id=platform%3APADS-HU-C-116",{cache:"no-store"});
 const body=await r.json();assert(r.ok&&body.ok);const record=body.record;
 assert.equal(record.socials.instagram,"https://www.instagram.com/szakmester/");
 assert.equal(record.socials.facebook,"https://www.facebook.com/SzakMesterOnline");
 assert.equal(record.socials.tiktok,"https://www.tiktok.com/@szakmester");
 assert.equal(record.google.isSample,true);assert.equal(record.openingHours.length,7);
 await fs.writeFile(out+"/public-record.json",JSON.stringify(record,null,2));
 await fs.writeFile(out+"/receipt.json",JSON.stringify({scope:"HU own Instagram and generic selected social image sizing only",files:plans.map(p=>({name:p.name,before:sha(p.before),after:sha(p.after)}))},null,2));
 console.log("PASS guarded FTPS release, HTTP hashes, live Instagram and retained existing public data");
})().catch(e=>{console.error(e.message);process.exitCode=1;});
