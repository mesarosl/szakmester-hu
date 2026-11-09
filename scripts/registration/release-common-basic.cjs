"use strict";
const fs=require("node:fs/promises"),{Readable}=require("node:stream"),assert=require("node:assert/strict");
const {execFileSync}=require("node:child_process");
const {connect,read,sha}=require("../daily-tips/remote.cjs");
const source="artifacts/szakmester/public/",root="/szakmester.hu/public_html/";
const baseline="generated-artifacts/common-registration-baseline",out="generated-artifacts/common-registration-release";
// New dependencies first; native page dispatcher last. No data files are targets.
const names=["php/common-registration-core.php","registration-hu.php","js/common-registration-hu.js","css/common-registration-hu.css",
 "php/worker-quiz-core.php","php/email-registration-api.php","registration.php"];
(async()=>{
 const prior=JSON.parse(await fs.readFile(baseline+"/manifest.json","utf8")),c=await connect();
 const stamp=Date.now(),backup="/szakmester.hu/private-data/common-registration-backups/"+stamp,changes=[];
 try{
  for(const name of names){
   const before=await read(c,root+name),expected=prior.find(r=>r.name===name)?.sha??null;
   assert.equal(before?sha(before):null,expected,"Live drift: "+name);
   const next=await fs.readFile(source+name);
   if(name.endsWith(".php"))execFileSync("php",["-l"],{input:next,stdio:["pipe","ignore","pipe"]});
   if(name.endsWith(".js"))execFileSync("node",["--check"],{input:next,stdio:["pipe","ignore","pipe"]});
   changes.push({name,before,next});
  }
  await c.ensureDir(backup);await fs.mkdir(out,{recursive:true});
  for(const p of changes){
   if(p.before){const b=backup+"/"+p.name.replaceAll("/","_");await c.uploadFrom(Readable.from(p.before),b);assert.equal(sha(await read(c,b)),sha(p.before));}
   const stage=root+p.name+".stage-"+stamp+(p.name.endsWith(".js")?".js":p.name.endsWith(".css")?".css":".php");
   try{
    await c.uploadFrom(Readable.from(p.next),stage);
    assert.equal(sha(await read(c,stage)),sha(p.next));
    const current=await read(c,root+p.name);
    assert.equal(current?sha(current):null,p.before?sha(p.before):null,"Concurrent update: "+p.name);
    await c.rename(stage,root+p.name);
    assert.equal(sha(await read(c,root+p.name)),sha(p.next));
    await fs.writeFile(out+"/receipt.json",JSON.stringify({backup,files:changes.filter(x=>x===p||changes.indexOf(x)<changes.indexOf(p)).map(x=>({name:x.name,before:x.before?sha(x.before):null,after:sha(x.next)}))},null,2));
    console.log("Verified live: "+p.name);
   }finally{await c.remove(stage).catch(()=>{});}
  }
 }finally{c.close();}
 for(const name of ["js/common-registration-hu.js","css/common-registration-hu.css"]){
  const response=await fetch("https://www.szakmester.hu/"+name+"?verify="+stamp,{signal:AbortSignal.timeout(30000)});
  assert.equal(response.status,200);assert.equal(sha(Buffer.from(await response.arrayBuffer())),sha(await fs.readFile(source+name)));
 }
 for(const role of ["master","worker","megrendelo"]){
  const r=await fetch("https://www.szakmester.hu/registration.php?role="+role+"&view=form&verify="+stamp,{signal:AbortSignal.timeout(30000)}),html=await r.text();
  assert.equal(r.status,200);assert(html.includes('data-role="'+role+'"'));assert(html.includes("common-registration-hu.js?v=1"));
  const state=await fetch("https://www.szakmester.hu/php/email-registration-api.php?role="+role+"&action=status",{signal:AbortSignal.timeout(30000)});
  const body=await state.json();assert.equal(body.ok,true);assert.equal(body.account,null);assert.equal(body.profile,null);assert.equal(body.registrationEnabled,true);
 }
 console.log("Live HTTP assets, all three role pages and unauthenticated status verified.");
})().catch(e=>{console.error(e.message);process.exitCode=1});
