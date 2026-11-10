"use strict";
// Code-only HU release; never uploads accounts, jobs, offers, categories or private state.
const fs=require("node:fs/promises"),assert=require("node:assert/strict"),{Readable}=require("node:stream"),{execFileSync}=require("node:child_process");
const {connect,read,sha}=require("../daily-tips/remote.cjs");
const base="generated-artifacts/employer-account",root="artifacts/szakmester/public/",remote="/szakmester.hu/public_html/";
(async()=>{
 const baseline=JSON.parse(await fs.readFile(base+"/baseline/manifest.json")),sources=new Map(),before=new Map(),committed=[];
 for(const {name} of baseline){
  sources.set(name,await fs.readFile(root+name));
  if(name.endsWith(".php"))execFileSync("php",["-l",root+name],{stdio:"ignore"});
  if(name.endsWith(".js"))execFileSync("node",["--check",root+name],{stdio:"ignore"});
 }
 const c=await connect(),stamp=Date.now(),receipt={backup:"/szakmester.hu/private-data/employer-account-backups/"+stamp,files:[],httpVerified:false};
 try{
  for(const {name,sha:expected} of baseline){
   const b=await read(c,remote+name);assert.equal(b?sha(b):null,expected,"Concurrent live change: "+name);before.set(name,b);
  }
  await c.ensureDir(receipt.backup);
  for(const {name} of baseline){
   const bytes=sources.get(name),old=before.get(name);
   if(old&&sha(old)===sha(bytes))continue;
   if(old){const backup=receipt.backup+"/"+name.replaceAll("/","_");await c.uploadFrom(Readable.from(old),backup);assert.equal(sha(await read(c,backup)),sha(old));}
   const stage=remote+name+".stage-"+stamp+(name.endsWith(".js")?".js":name.endsWith(".css")?".css":".php");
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
  const page=await fetch("https://www.szakmester.hu/registration.php?role=megrendelo&mode=login&verify="+stamp,{signal:AbortSignal.timeout(30000)});
  assert.equal(page.status,200);const html=await page.text();assert(html.includes("employer-account-20261110-1"));
  assert(!html.includes('data-employer-id='),"Anonymous visitor must not receive a private dashboard");
  const denied=await fetch("https://www.szakmester.hu/php/employer-jobs.php",{signal:AbortSignal.timeout(30000)});
  assert.equal(denied.status,401);assert.equal((await denied.json()).ok,false);
  const direct=await fetch("https://www.szakmester.hu/registration-employer-hu.php",{signal:AbortSignal.timeout(30000)});assert.equal(direct.status,403);
  const jobs=await fetch("https://www.szakmester.hu/php/hu-job-board.php",{signal:AbortSignal.timeout(30000)});
  assert.equal(jobs.status,200);assert((await jobs.json()).privacyNote.includes("72"));
  const edit=await fetch("https://www.szakmester.hu/hirdetes-szerkesztes.php?kind=job&id=1&bucket=approved&role=megrendelo",{redirect:"manual",signal:AbortSignal.timeout(30000)});
  assert.equal(edit.status,302);assert(edit.headers.get("location").includes("role=megrendelo"));
  receipt.httpVerified=true;await fs.writeFile(base+"/release.json",JSON.stringify(receipt,null,2));
  console.log("PASS exact public asset bytes, anonymous protection, employer login redirect and 72-hour public API. No production datasets uploaded.");
 }catch(error){
  for(const name of committed.reverse()){
   const live=await read(c,remote+name);assert(live&&sha(live)===sha(sources.get(name)),"Concurrent recovery change: "+name);
   const old=before.get(name);if(old)await c.uploadFrom(Readable.from(old),remote+name);else await c.remove(remote+name);
   const restored=await read(c,remote+name);assert.equal(restored?sha(restored):null,old?sha(old):null);
  }
  receipt.restored=true;await fs.writeFile(base+"/release.json",JSON.stringify(receipt,null,2));throw error;
 }finally{c.close();}
})().catch(e=>{console.error(e.message);process.exitCode=1});
