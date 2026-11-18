"use strict";
const fs=require("node:fs/promises"),path=require("node:path"),assert=require("node:assert/strict"),{Readable}=require("node:stream"),{execFileSync}=require("node:child_process");
const {connect,read,sha}=require("../daily-tips/remote.cjs");
const root="/szakmester.hu/public_html/",out="generated-artifacts/ad-office-hours";
const owned=["css/ad-profile-layout-v2.css","js/ad-profile-layout-v2.js","js/ad-card-presentation.js","hirdetes.php"];
const scoped=["js/hu-public-repair.js","js/hu-public-repair.category-ebf93d095712.js","php/hu-ad-profile-core.php"];
function patchCurrentLive(bytes,name){
 const diff=execFileSync("git",["diff","--no-ext-diff","--unified=3","--","artifacts/szakmester/public/"+name],{encoding:"utf8",maxBuffer:2000000});
 const hunks=diff.split(/^@@[^\n]*\n/m).slice(1);assert(hunks.length,"Missing requested patch");
 let text=bytes.toString();
 for(const hunk of hunks){
  const lines=hunk.split("\n");if(lines.at(-1)==="")lines.pop();
  const old=lines.filter(l=>l.startsWith(" ")||l.startsWith("-")).map(l=>l.slice(1)).join("\n")+"\n";
  const next=lines.filter(l=>l.startsWith(" ")||l.startsWith("+")).map(l=>l.slice(1)).join("\n")+"\n";
  if(text.includes(next))continue;
  assert.equal(text.split(old).length,2,"Live patch boundary changed: "+name);
  text=text.replace(old,next);
 }
 return Buffer.from(text);
}
(async()=>{
 const client=await connect(),plans=[];
 try{
  for(const name of [...owned.slice(0,3),...scoped,"php/live-catalog-bootstrap.php","hirdetes.php"]){
   const before=await read(client,root+name);assert(before,"Missing live source: "+name);
   let after;
   if(scoped.includes(name))after=patchCurrentLive(before,name);
   else{
    after=await fs.readFile("artifacts/szakmester/public/"+name);
    const baseline=await fs.readFile("generated-artifacts/ad-social-icons/after/"+name);
    if(name==="php/live-catalog-bootstrap.php"){
     const old=baseline.toString().split("\n").find(l=>l.includes("ad-card-presentation.js?v=social-icons-20261118b"));
     const next=after.toString().split("\n").find(l=>l.includes("ad-card-presentation.js?v=office-hours-20261118"));
     assert(old&&next);after=Buffer.from(baseline.toString().replace(old,next));
    }
    assert(before.equals(baseline)||before.equals(after),"Live source changed: "+name);
   }
   if(name.endsWith(".php"))execFileSync("php",["-l"],{input:after});
   if(name.endsWith(".js"))execFileSync(process.execPath,["--check"],{input:after});
   for(const [dir,bytes]of [["before",before],["after",after]]){
    const file=out+"/"+dir+"/"+name;await fs.mkdir(path.dirname(file),{recursive:true});await fs.writeFile(file,bytes);
   }
   plans.push({name,before,after,target:root+name,stage:root+name+".office-stage"+path.extname(name)});
  }
  if(process.argv.includes("--prepare-only")){console.log("PASS eight live sources, scoped changes, and syntax");return;}
  for(const p of plans){
   if(p.before.equals(p.after))continue;
   assert.equal(await read(client,p.stage),null);
   try{
    await client.uploadFrom(Readable.from(p.after),p.stage);
    assert((await read(client,p.stage))?.equals(p.after));
    assert((await read(client,p.target))?.equals(p.before),"Concurrent change: "+p.name);
    await client.rename(p.stage,p.target);assert((await read(client,p.target))?.equals(p.after));
   }finally{await client.remove(p.stage).catch(()=>{});}
  }
 }finally{client.close();}
 for(const p of plans.filter(p=>!p.name.endsWith(".php"))){
  const r=await fetch("https://www.szakmester.hu/"+p.name+"?v=office-hours-20261118");
  assert.equal(r.status,200);assert.equal(sha(Buffer.from(await r.arrayBuffer())),sha(p.after),p.name);
 }
 const r=await fetch("https://www.szakmester.hu/php/hu-public-masters.php?id=platform%3APADS-HU-C-116",{cache:"no-store"});
 const body=await r.json();assert(r.ok&&body.ok);const record=body.record;
 assert.equal(record.kind,"platform");assert.equal(record.openingHours.length,7);
 assert.deepEqual(record.openingHours[2].sessions,[{from:"09:00",to:"12:00"},{from:"14:00",to:"18:00"}]);
 assert.equal(record.openingHours[6].closed,true);assert.deepEqual(record.customerService.channels,["phone","email"]);
 await fs.writeFile(out+"/public-record.json",JSON.stringify(record,null,2));
 await fs.writeFile(out+"/receipt.json",JSON.stringify({scope:"HU own platform schedules only; member and private data untouched",files:plans.map(p=>({name:p.name,before:sha(p.before),after:sha(p.after)}))},null,2));
 console.log("PASS guarded FTPS, HTTP asset hashes, and live own-ad schedule");
})().catch(e=>{console.error(e.message);process.exitCode=1;});
