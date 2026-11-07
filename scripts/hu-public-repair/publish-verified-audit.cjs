"use strict";
const fs=require("node:fs/promises"),path=require("node:path"),{Readable}=require("node:stream"),assert=require("node:assert/strict");
const ftp=require("../node_modules/basic-ftp"),{connect,read,sha}=require("../daily-tips/remote.cjs");
const out="generated-artifacts/hu-audit-20261108",root="/szakmester.hu/public_html/";
const files=["php/hu-technical-audit.php","favicon.ico","js/hu-audit-fixes.js","php/hu-document-contract.php",".htaccess"];
(async()=>{
 const c=await connect();c.prepareTransfer=ftp.enterPassiveModeIPv4;
 try{
  const prior=await fs.readFile(out+"/release.json","utf8").then(JSON.parse).catch(e=>{if(e.code==="ENOENT")return{files:[]};throw e;});
  const plans=[];
  for(const name of files){
   const before=await read(c,root+name),next=await fs.readFile("artifacts/szakmester/public/"+name);
   const baseline=await fs.readFile(out+"/before/"+name).catch(e=>{if(e.code==="ENOENT")return null;throw e;});
   const previous=prior.files.find(f=>f.name===name);
   assert([baseline?sha(baseline):null,previous?.after].includes(before?sha(before):null),"Concurrent live change: "+name);
   if(before&&sha(before)===sha(next))continue;
   plans.push({name,before,next});
  }
  const backup="/szakmester.hu/private-data/verified-public-audit/"+new Date().toISOString().replace(/\D/g,"");
  await c.ensureDir(backup);
  for(const plan of plans)if(plan.before){
   const target=backup+"/"+plan.name.replaceAll("/","_");await c.uploadFrom(Readable.from(plan.before),target);
   assert.equal(sha(await read(c,target)),sha(plan.before),"Private backup: "+plan.name);
  }
  const receipt={backup,files:[...prior.files],scope:"Verified HU audit: real non-hydrating 404, contact alias, existing image WebP payloads at unchanged URLs, official ICO, browser field constraints, conservative headers and x-default. No catalogue, legal identity, accounts or content removal."};
  for(const plan of plans){
   const target=root+plan.name,stage=target+".verified-audit-stage"+(plan.name.endsWith(".js")?".js":plan.name.endsWith(".php")?".php":"");
   await c.ensureDir(path.posix.dirname(target));
   try{
    await c.uploadFrom(Readable.from(plan.next),stage);assert.equal(sha(await read(c,stage)),sha(plan.next),"Stage readback");
    if(plan.name==="php/hu-document-contract.php"){
     const index=await read(c,root+"index.php"),probe=root+"verified-public-audit-probe.php";
     const original="require_once __DIR__.'/php/hu-document-contract.php';";
     assert(index.toString().includes(original),"Expected live document-contract include");
     const staged=index.toString().replace("<?php","<?php\n$_SERVER['REQUEST_URI']='/';")
      .replace(original,"require_once __DIR__.'/php/hu-document-contract.php.verified-audit-stage.php';");
     try{
      await c.uploadFrom(Readable.from(Buffer.from(staged)),probe);
      const response=await fetch("https://www.szakmester.hu/verified-public-audit-probe.php",{signal:AbortSignal.timeout(20000)});
      const html=await response.text();assert.equal(response.status,200,"Staged full PHP entry must work");
      assert(html.includes("hreflang=\"x-default\"")&&html.includes("data-hu-audit-fixes"),"Staged final head");
     }finally{try{await c.remove(probe);}catch{}}
    }
    const current=await read(c,target);assert.equal(current?sha(current):null,plan.before?sha(plan.before):null,"Concurrent change before rename");
    await c.rename(stage,target);assert.equal(sha(await read(c,target)),sha(plan.next),"Published readback");
   }catch(error){try{await c.remove(stage);}catch{}throw error;}
   const entry={name:plan.name,before:plan.before?sha(plan.before):null,after:sha(plan.next)};
   const found=receipt.files.findIndex(f=>f.name===plan.name);if(found===-1)receipt.files.push(entry);else receipt.files[found]=entry;
   await fs.writeFile(out+"/release.json",JSON.stringify(receipt,null,2));console.log("Verified live:",plan.name);
  }
 }finally{c.close();}
})().catch(e=>{console.error(e.message);process.exitCode=1;});
