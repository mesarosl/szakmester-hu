"use strict";
// Targeted HU code release only. Never uploads accounts, ads, products, quotas or categories.
const fs=require("node:fs/promises"),assert=require("node:assert/strict"),{Readable}=require("node:stream"),{execFileSync}=require("node:child_process");
const {connect,read,sha}=require("../daily-tips/remote.cjs");
const base="generated-artifacts/account-tabs",root="artifacts/szakmester/public/",remote="/szakmester.hu/public_html/";
const files=["php/account-profile-settings.php","php/common-registration-core.php","css/common-registration-hu.css","js/common-registration-hu.js","js/master-suite-dashboard.js","registration-hu.php"];
(async()=>{
 const baseline=JSON.parse(await fs.readFile(base+"/baseline/manifest.json")),sources=new Map(),before=new Map(),committed=[];
 for(const name of files){
  sources.set(name,await fs.readFile(root+name));
  execFileSync(name.endsWith(".php")?"php":"node",name.endsWith(".php")?["-l",root+name]:name.endsWith(".js")?["--check",root+name]:["-e",""],{stdio:"ignore"});
 }
 const c=await connect(),stamp=Date.now(),receipt={backup:"/szakmester.hu/private-data/account-tabs-backups/"+stamp,files:[],httpVerified:false};
 try{
  for(const name of files){
   const bytes=await read(c,remote+name),expected=baseline.find(r=>r.name===name);
   assert(expected,"Missing baseline "+name);assert.equal(bytes?sha(bytes):null,expected.sha,"Concurrent live change "+name);before.set(name,bytes);
  }
  await c.ensureDir(receipt.backup);
  for(const name of files){
   const bytes=sources.get(name),old=before.get(name);
   if(old&&sha(old)===sha(bytes))continue;
   if(old){const backup=receipt.backup+"/"+name.replaceAll("/","_");await c.uploadFrom(Readable.from(old),backup);assert.equal(sha(await read(c,backup)),sha(old));}
   const stage=remote+name+".stage-"+stamp+(name.endsWith(".js")?".js":name.endsWith(".css")?".css":".php");
   try{
    await c.uploadFrom(Readable.from(bytes),stage);assert.equal(sha(await read(c,stage)),sha(bytes));
    const current=await read(c,remote+name);assert.equal(current?sha(current):null,old?sha(old):null);
    await c.rename(stage,remote+name);committed.push(name);assert.equal(sha(await read(c,remote+name)),sha(bytes));
    receipt.files.push({name,before:old?sha(old):null,after:sha(bytes)});
    await fs.writeFile(base+"/release.json",JSON.stringify(receipt,null,2));console.log("Verified live:",name);
   }finally{await c.remove(stage).catch(()=>{});}
  }
  for(const name of files.filter(n=>/\.(css|js)$/.test(n))){
   const r=await fetch("https://www.szakmester.hu/"+name+"?verify="+stamp,{signal:AbortSignal.timeout(30000)});
   assert.equal(r.status,200);assert.equal(sha(Buffer.from(await r.arrayBuffer())),sha(sources.get(name)),name);
  }
  const page=await fetch("https://www.szakmester.hu/registration.php?mode=login&verify="+stamp,{signal:AbortSignal.timeout(30000)});
  assert.equal(page.status,200);const html=await page.text();
  assert(html.includes("account-tabs-20261110-1"));assert(html.includes('id="profile-edit-form"'));assert(html.includes('id="activity-kind-tabs"'));
  const status=await fetch("https://www.szakmester.hu/php/email-registration-api.php?role=master&action=status",{signal:AbortSignal.timeout(30000)});
  assert.equal(status.status,200);assert.equal((await status.json()).account,null);
  const denied=await fetch("https://www.szakmester.hu/php/email-registration-api.php?role=master&action=profile-save",{
   method:"POST",headers:{"Content-Type":"application/json"},body:"{}",signal:AbortSignal.timeout(30000)});
  assert.equal(denied.status,403);
  const activity=await fetch("https://www.szakmester.hu/php/account-activity.php",{signal:AbortSignal.timeout(30000)});assert.equal(activity.status,401);
  receipt.httpVerified=true;await fs.writeFile(base+"/release.json",JSON.stringify(receipt,null,2));
  console.log("PASS exact live bytes, account document/cache tags, anonymous privacy and CSRF. No live account/ad/product data changed.");
 }catch(error){
  for(const name of committed.reverse()){
   const live=await read(c,remote+name);
   if(!live||sha(live)!==sha(sources.get(name)))throw Error("Recovery blocked by concurrent live edit: "+name,{cause:error});
   const old=before.get(name);if(old)await c.uploadFrom(Readable.from(old),remote+name);else await c.remove(remote+name);
   const restored=await read(c,remote+name);assert.equal(restored?sha(restored):null,old?sha(old):null);
  }
  receipt.restored=true;await fs.writeFile(base+"/release.json",JSON.stringify(receipt,null,2));throw error;
 }finally{c.close();}
})().catch(e=>{console.error(e.message);process.exitCode=1});
