"use strict";
// HU-only source release. Never transfers accounts, categories, listings, packages or other mutable stores.
const fs=require("node:fs/promises"),assert=require("node:assert/strict"),{Readable}=require("node:stream"),{execFileSync}=require("node:child_process");
const {connect,read,sha}=require("../daily-tips/remote.cjs");
const base="generated-artifacts/master-registration-flow",root="artifacts/szakmester/public/",remote="/szakmester.hu/public_html/";
const files=[
  "php/master-business-record.php","php/master-public-profile-fields.php","php/master-registration-media.php",
  "php/master-form-policy.php","php/master-onboarding-core.php","php/master-registration-core.php",
  "php/hu-ad-profile-core.php","php/public-member-registrations.php","php/master-onboarding.php",
  "js/ad-profile-layout-v2.js","css/master-onboarding-form-v1.css","js/master-onboarding-form-v1.js",
  "mester-adatlap-feladas.php",
];
async function httpChecks(sources) {
  for (const name of ["js/master-onboarding-form-v1.js","css/master-onboarding-form-v1.css","js/ad-profile-layout-v2.js"]) {
    const r=await fetch("https://www.szakmester.hu/"+name+"?verify=company-private-public-20261109",{signal:AbortSignal.timeout(30000)});
    assert.equal(r.status,200,name);assert.equal(sha(Buffer.from(await r.arrayBuffer())),sha(sources.get(name)),name);
  }
  const r=await fetch("https://www.szakmester.hu/php/master-onboarding.php?action=status",{signal:AbortSignal.timeout(30000)});
  assert.equal(r.status,200);const status=await r.json();assert.equal(status.account,null);assert.equal(status.companyId,null);assert.equal(status.businessVersion,"");
  const denied=await fetch("https://www.szakmester.hu/php/master-onboarding.php?action=business",{method:"POST",
    headers:{"Content-Type":"application/json"},body:'{"business":{}}',signal:AbortSignal.timeout(30000)});
  assert.equal(denied.status,403);
  const form=await fetch("https://www.szakmester.hu/mester-adatlap-feladas.php",{redirect:"manual",signal:AbortSignal.timeout(30000)});
  assert.equal(form.status,302);assert(form.headers.get("location").includes("registration.php"));
  for (const name of ["php/public-workers.php","php/hu-public-jobs.php","php/hu-public-masters.php"]) {
    const response=await fetch("https://www.szakmester.hu/"+name,{signal:AbortSignal.timeout(30000)});
    assert.equal(response.status,200,name);await response.json();
  }
}
(async()=>{
  const manifest=JSON.parse(await fs.readFile(base+"/baseline/manifest.json","utf8")),sources=new Map();
  for(const name of files){
    sources.set(name,await fs.readFile(root+name));
    if(name.endsWith(".php"))execFileSync("php",["-l",root+name],{stdio:"ignore"});
    if(name.endsWith(".js"))execFileSync("node",["--check",root+name],{stdio:"ignore"});
  }
  const c=await connect(),stamp=Date.now(),originals=new Map(),committed=[];
  const receipt={backup:"/szakmester.hu/private-data/master-business-flow-backups/"+stamp,files:[],httpVerified:false};
  try {
    for(const name of files){
      const before=await read(c,remote+name),baseline=manifest.find(r=>r.name===name);
      assert.equal(before?sha(before):null,baseline?.sha??null,"Unexpected live drift/new target: "+name);
      originals.set(name,before);
    }
    const optimizer=await read(c,remote+"php/services/ImageOptimizer.php");
    const canonical=await read(c,remote+"services/ImageOptimizer.php");
    assert(optimizer&&sha(optimizer)===sha(await fs.readFile(base+"/baseline/image-optimizer.php")),"Live image wrapper changed.");
    assert(canonical&&sha(canonical)===sha(await fs.readFile(base+"/baseline/image-optimizer-canonical.php")),"Live canonical image processor changed.");
    assert(canonical.toString().includes("$edge = 1600")&&canonical.toString().includes("QUALITY = 80"),"Live image processor lacks the reviewed resizing/quality contract.");
    await c.ensureDir(receipt.backup);
    for(const name of files){
      const bytes=sources.get(name),before=originals.get(name);
      if(before&&sha(before)===sha(bytes))continue;
      if(before){
        const backup=receipt.backup+"/"+name.replaceAll("/","_");
        await c.uploadFrom(Readable.from(before),backup);assert.equal(sha(await read(c,backup)),sha(before));
      }
      const stage=remote+name+".stage-"+stamp+(name.endsWith(".js")?".js":name.endsWith(".css")?".css":".php");
      try {
        await c.uploadFrom(Readable.from(bytes),stage);assert.equal(sha(await read(c,stage)),sha(bytes));
        const current=await read(c,remote+name);assert.equal(current?sha(current):null,before?sha(before):null,"Concurrent update: "+name);
        await c.rename(stage,remote+name);committed.push(name);
        assert.equal(sha(await read(c,remote+name)),sha(bytes));
        receipt.files.push({name,before:before?sha(before):null,after:sha(bytes)});
        await fs.writeFile(base+"/release.json",JSON.stringify(receipt,null,2));console.log("Verified live:",name);
      } finally {await c.remove(stage).catch(()=>{});}
    }
    await httpChecks(sources);
    receipt.httpVerified=true;await fs.writeFile(base+"/release.json",JSON.stringify(receipt,null,2));
    console.log("PASS live source hashes, standalone image dependency, anonymous privacy/CSRF, login boundary and public JSON. No live accounts or content stores changed.");
  } catch(error) {
    // Restore only our exact bytes; never overwrite a concurrent edit or unrelated live data.
    for(const name of committed.reverse()){
      const current=await read(c,remote+name);
      if(!current||sha(current)!==sha(sources.get(name)))throw new Error("Recovery blocked by concurrent live change: "+name,{cause:error});
      const before=originals.get(name);
      if(before)await c.uploadFrom(Readable.from(before),remote+name);else await c.remove(remote+name);
      const restored=await read(c,remote+name);assert.equal(restored?sha(restored):null,before?sha(before):null);
    }
    receipt.restored=true;await fs.writeFile(base+"/release.json",JSON.stringify(receipt,null,2));throw error;
  } finally {c.close();}
})().catch(e=>{console.error(e.message);process.exitCode=1});
