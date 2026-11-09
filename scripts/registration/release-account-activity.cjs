"use strict";
const fs=require("node:fs/promises"),assert=require("node:assert/strict"),{Readable}=require("node:stream"),{execFileSync}=require("node:child_process");
const {connect,read,sha}=require("../daily-tips/remote.cjs");
(async()=>{
 const base="generated-artifacts/account-activity",root="artifacts/szakmester/public/",remote="/szakmester.hu/public_html/";
 const baseline=JSON.parse(await fs.readFile(base+"/baseline/manifest.json","utf8"));
 const files=["php/account-activity-core.php","php/worker-profile-submit-v1.php","php/account-worker-submit.php",
  "php/account-activity.php","php/hu-live-launch.php","php/worker-photo.php","php/master-onboarding.php",
  "css/common-registration-hu.css","js/common-registration-hu.js","js/hu-worker-intake-bridge.js",
  "munkakereso-jelentkezes.php","munka-feladas.php","mester-adatlap-feladas.php","registration-hu.php"];
 // Do not overwrite the divergent legacy submit.php, public data, private accounts or approvals.
 assert(!files.includes("php/submit.php"));
 for(const name of files)if(name.endsWith(".php"))execFileSync("php",["-l",root+name],{stdio:"ignore"});else if(name.endsWith(".js"))execFileSync("node",["--check",root+name],{stdio:"ignore"});
 const c=await connect(),stamp=Date.now(),receipt={backup:"/szakmester.hu/private-data/account-activity-backups/"+stamp,files:[]};
 try{
  const expected=new Map();
  for(const name of files){
   const original=baseline.find(p=>p.name===name),old=await read(c,remote+name);
   if(original)assert.equal(old?sha(old):null,original.sha,"Live source changed: "+name);
   else assert.equal(old,null,"New file already exists: "+name);
   expected.set(name,old);
  }
  await c.ensureDir(receipt.backup);
  for(const name of files){
   const bytes=await fs.readFile(root+name),old=expected.get(name);
   if(old&&sha(old)===sha(bytes))continue;
   if(old){const backup=receipt.backup+"/"+name.replaceAll("/","_");await c.uploadFrom(Readable.from(old),backup);assert.equal(sha(await read(c,backup)),sha(old));}
   const stage=remote+name+".stage-"+stamp+(name.endsWith(".js")?".js":name.endsWith(".css")?".css":".php");
   try{
    await c.uploadFrom(Readable.from(bytes),stage);assert.equal(sha(await read(c,stage)),sha(bytes));
    const current=await read(c,remote+name);assert.equal(current?sha(current):null,old?sha(old):null);
    await c.rename(stage,remote+name);assert.equal(sha(await read(c,remote+name)),sha(bytes));
    receipt.files.push({name,before:old?sha(old):null,after:sha(bytes)});
    await fs.writeFile(base+"/release.json",JSON.stringify(receipt,null,2));console.log("Verified live: "+name);
   }finally{await c.remove(stage).catch(()=>{});}
  }
 }finally{c.close();}
 for(const url of ["/php/account-activity.php","/php/account-worker-submit.php"]){
  const response=await fetch("https://www.szakmester.hu"+url);
  assert.equal(response.status,url.includes("activity")?401:405,url+" must fail closed anonymously");
 }
 const response=await fetch("https://www.szakmester.hu/registration.php?view=form&activity="+stamp),html=await response.text();
 assert.equal(response.status,200);assert(html.includes('id="account-activity-groups"'));assert(html.includes("account-activity-1"));
 console.log("Live auth boundaries and updated account document verified. No data stores were uploaded.");
})().catch(e=>{console.error(e.message);process.exitCode=1});
