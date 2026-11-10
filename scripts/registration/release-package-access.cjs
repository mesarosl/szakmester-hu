"use strict";
// Targeted HU code only. Does not upload accounts, package records, ads, quotas or categories.
const fs=require("node:fs/promises"),assert=require("node:assert/strict"),{Readable}=require("node:stream"),{execFileSync}=require("node:child_process");
const {connect,read,sha}=require("../daily-tips/remote.cjs");
const base="generated-artifacts/package-access",root="artifacts/szakmester/public/",remote="/szakmester.hu/public_html/";
(async()=>{
 const baseline=JSON.parse(await fs.readFile(base+"/baseline/manifest.json")),sources=new Map(),before=new Map(),committed=[];
 for(const {name} of baseline){
  sources.set(name,await fs.readFile(root+name));
  if(name.endsWith(".php"))execFileSync("php",["-l",root+name],{stdio:"ignore"});
  if(name.endsWith(".js"))execFileSync("node",["--check",root+name],{stdio:"ignore"});
 }
 const c=await connect(),stamp=Date.now(),receipt={backup:"/szakmester.hu/private-data/package-access-backups/"+stamp,files:[],httpVerified:false};
 try{
  for(const row of baseline){
   const bytes=await read(c,remote+row.name);
   assert.equal(bytes?sha(bytes):null,row.sha,"Concurrent live change: "+row.name);before.set(row.name,bytes);
  }
  await c.ensureDir(receipt.backup);
  for(const {name} of baseline){
   const bytes=sources.get(name),old=before.get(name);
   if(old&&sha(old)===sha(bytes))continue;
   if(old){const backup=receipt.backup+"/"+name.replaceAll("/","_");await c.uploadFrom(Readable.from(old),backup);assert.equal(sha(await read(c,backup)),sha(old));}
   const extension=name.endsWith(".js")?".js":name.endsWith(".css")?".css":".php";
   const stage=remote+name+".stage-"+stamp+extension;
   try{
    await c.uploadFrom(Readable.from(bytes),stage);assert.equal(sha(await read(c,stage)),sha(bytes));
    const now=await read(c,remote+name);assert.equal(now?sha(now):null,old?sha(old):null);
    await c.rename(stage,remote+name);committed.push(name);assert.equal(sha(await read(c,remote+name)),sha(bytes));
    receipt.files.push({name,before:old?sha(old):null,after:sha(bytes)});
    await fs.writeFile(base+"/release.json",JSON.stringify(receipt,null,2));console.log("Verified live code:",name);
   }finally{await c.remove(stage).catch(()=>{});}
  }
  for(const [name,bytes] of sources)if(/\.(css|js)$/.test(name)){
   const r=await fetch("https://www.szakmester.hu/"+name+"?verify="+stamp,{signal:AbortSignal.timeout(30000)});
   assert.equal(r.status,200);assert.equal(sha(Buffer.from(await r.arrayBuffer())),sha(bytes),name);
  }
  const r=await fetch("https://www.szakmester.hu/registration.php?mode=login&verify="+stamp,{signal:AbortSignal.timeout(30000)});
  assert.equal(r.status,200);const html=await r.text();
  assert(html.includes("package-access-20261110-1"));assert(html.includes('id="account-package-status"'));
  for(const name of ["b2b","shop","rental"])assert(new RegExp('id="tab-'+name+'"[^>]*disabled').test(html));
  const denied=await fetch("https://www.szakmester.hu/php/account-entitlements.php",{signal:AbortSignal.timeout(30000)});
  assert.equal(denied.status,401);assert.equal((await denied.json()).ok,false);
  const status=await fetch("https://www.szakmester.hu/php/master-onboarding.php?action=status",{signal:AbortSignal.timeout(30000)});
  assert.equal(status.status,200);const body=await status.json();assert.equal(body.account,null);assert.equal(body.access,null);
  receipt.httpVerified=true;await fs.writeFile(base+"/release.json",JSON.stringify(receipt,null,2));
  console.log("PASS exact live asset bytes, initial inactive tabs, private entitlement endpoint and onboarding status. No production data changed.");
 }catch(error){
  for(const name of committed.reverse()){
   const live=await read(c,remote+name);assert(live&&sha(live)===sha(sources.get(name)),"Concurrent recovery change: "+name);
   const old=before.get(name);if(old)await c.uploadFrom(Readable.from(old),remote+name);else await c.remove(remote+name);
   const restored=await read(c,remote+name);assert.equal(restored?sha(restored):null,old?sha(old):null);
  }
  receipt.restored=true;await fs.writeFile(base+"/release.json",JSON.stringify(receipt,null,2));throw error;
 }finally{c.close();}
})().catch(e=>{console.error(e.message);process.exitCode=1});
