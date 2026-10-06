"use strict";
const assert=require("node:assert/strict"),sharp=require("../node_modules/sharp");
const {markets,localDate,quota}=require("./markets.cjs"),{connect,read,request}=require("./remote.cjs");
async function verify(){
 const ftp=await connect(),keys={},checked=new Set();
 try{
  for(const m of markets){
   if(!keys[m.domain]){
    const key=await read(ftp,"/"+m.domain+"/public_html/admin-data/daily-tips-private/key");
    assert.ok(key,"private sync storage absent");keys[m.domain]=key.toString().trim();
    for(const name of["key",...(m.country==="hu"?["links.json"]:[])]){
     const r=await fetch("https://www."+m.domain+"/admin-data/daily-tips-private/"+name,{signal:AbortSignal.timeout(15000)});
     // HU/DE inherit the existing admin-data deny rule, which Loopia currently
     // answers with 500 even for legacy articles.json. This is fail-closed:
     // never consume the private response, and separately prove the API works.
     assert.ok([403,404,500].includes(r.status),"private storage is not protected");
     await r.body?.cancel();
    }
    const unauth=await fetch("https://www."+m.domain+"/php/daily-tips.php",{method:"POST",body:"{}",signal:AbortSignal.timeout(15000)});
    assert.equal(unauth.status,401);
   }
   const state=await request(m,keys[m.domain],{action:"state",country:m.country});
   assert.equal(state.capabilities.webpUpload,true,"server lacks WebP upload support");
   if(m.country==="hu")assert.equal(state.capabilities.ownerProxy,true,"owner country proxy unavailable");
   const r=await fetch("https://www."+m.domain+"/php/daily-tips.php?country="+m.country,{signal:AbortSignal.timeout(15000)});
   assert.equal(r.status,200);
   const publicData=await r.json();assert.ok(Array.isArray(publicData.articles));
   if(process.argv.includes("--published")){
    const today=localDate(new Date(),m.timezone),current=state.articles.filter(a=>a.date===today);
    assert.equal(current.length,quota(today),"daily quota incomplete: "+m.country);
    for(const a of publicData.articles){
     assert.ok(!("version" in a)&&a.published&&!a.deleted);
     const url="https://www."+m.domain+"/"+a.image;
     if(checked.has(url))continue;checked.add(url);
     const img=await fetch(url,{signal:AbortSignal.timeout(15000)});assert.equal(img.status,200);
     const bytes=Buffer.from(await img.arrayBuffer()),meta=await sharp(bytes).metadata();
     assert.equal(meta.format,"webp");assert.ok(meta.width<=1200&&meta.height<=800&&bytes.length<=204800);
    }
   }
   console.log("PUBLIC PASS",m.country,"protected storage, signed-only writes, country feed and WebP admin support");
  }
 }finally{ftp.close();}
}
verify().catch(e=>{console.error("VERIFICATION FAILED:",e.message);process.exitCode=1;});
