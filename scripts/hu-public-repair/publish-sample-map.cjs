"use strict";
const fs=require("node:fs/promises"),path=require("node:path"),assert=require("node:assert/strict"),{Readable}=require("node:stream"),{execFileSync}=require("node:child_process");
const {connect,read,sha}=require("../daily-tips/remote.cjs");
const root="/szakmester.hu/public_html/",out="generated-artifacts/ad-sample-map";
const names=["css/ad-profile-layout-v2.css","js/ad-profile-layout-v2.js","js/ad-card-presentation.js","php/hu-ad-profile-core.php","php/live-catalog-bootstrap.php","hirdetes.php"];
(async()=>{
 const client=await connect(),plans=[];
 try{
  for(const name of names){
   const before=await read(client,root+name),baseline=await fs.readFile("generated-artifacts/ad-office-hours/after/"+name);
   let after=await fs.readFile("artifacts/szakmester/public/"+name);
   if(name==="php/live-catalog-bootstrap.php"){
    const old=baseline.toString().split("\n").find(l=>l.includes("ad-card-presentation.js?v=office-hours-20261118"));
    const next=after.toString().split("\n").find(l=>l.includes("ad-card-presentation.js?v=sample-map-20261118"));
    assert(old&&next);after=Buffer.from(baseline.toString().replace(old,next));
   }
   if(name==="php/hu-ad-profile-core.php"){
    const insertion=after.toString().match(/        \/\/ Owner-authorized public-square example[\s\S]*?(?=        foreach\()/)?.[0];
    const anchor=baseline.toString().split("\n").find(l=>l.includes("$safe['customerService']="));
    assert(insertion&&anchor);assert.equal(baseline.toString().split(anchor+"\n").length,2);
    after=Buffer.from(baseline.toString().replace(anchor+"\n",anchor+"\n"+insertion));
   }
   assert(before?.equals(baseline)||before?.equals(after),"Unexpected live change: "+name);
   if(name.endsWith(".php"))execFileSync("php",["-l"],{input:after});
   if(name.endsWith(".js"))execFileSync(process.execPath,["--check"],{input:after});
   for(const [dir,bytes]of [["before",before],["after",after]]){
    const file=out+"/"+dir+"/"+name;await fs.mkdir(path.dirname(file),{recursive:true});await fs.writeFile(file,bytes);
   }
   plans.push({name,before,after,target:root+name,stage:root+name+".sample-map-stage"+path.extname(name)});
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
  const r=await fetch("https://www.szakmester.hu/"+p.name+"?v=sample-map-20261118");
  assert.equal(r.status,200);assert.equal(sha(Buffer.from(await r.arrayBuffer())),sha(p.after),p.name);
 }
 const r=await fetch("https://www.szakmester.hu/php/hu-public-masters.php?id=platform%3APADS-HU-C-116",{cache:"no-store"});
 const body=await r.json();assert(r.ok&&body.ok);const record=body.record;
 assert.equal(record.google.mapQuery,"1051 Budapest, Széchenyi István tér");
 assert.equal(record.google.isSample,true);assert.equal(record.google.rating,null);
 assert(record.sampleLocation.note.includes("nem a Szakmester valódi központja"));
 assert.notEqual(record.publicAddress,record.sampleLocation.address);
 await fs.writeFile(out+"/public-record.json",JSON.stringify(record,null,2));
 await fs.writeFile(out+"/receipt.json",JSON.stringify({scope:"Labeled sample map only on HU own platform ads",files:plans.map(p=>({name:p.name,before:sha(p.before),after:sha(p.after)}))},null,2));
 console.log("PASS scoped FTPS release, HTTP hashes and explicitly labeled live sample location");
})().catch(e=>{console.error(e.message);process.exitCode=1;});
