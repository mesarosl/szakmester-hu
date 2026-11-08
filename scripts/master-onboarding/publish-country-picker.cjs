"use strict";
const fs=require("node:fs/promises"),assert=require("node:assert/strict"),{Readable}=require("node:stream"),{execFileSync}=require("node:child_process");
const {connect,read,sha}=require("../daily-tips/remote.cjs");
const root="/szakmester.hu/public_html/",local="artifacts/szakmester/public/",out="generated-artifacts/registration-country-picker";
(async()=>{
 const c=await connect(),changes=[],stamp=Date.now();
 try{
  let previous={files:[]};try{previous=JSON.parse(await fs.readFile(out+"/release.json","utf8"));}catch{}
  const js=await fs.readFile(local+"js/master-onboarding-form-v1.js"),version=sha(js);
  for(const name of ["js/master-onboarding-form-v1.js","registration-assets/country-picker-loader.js"]){
   const next=await fs.readFile(local+name),before=await read(c,root+name);
   let baseline=null;try{baseline=execFileSync("git",["show","HEAD:"+local+name],{stdio:["ignore","pipe","ignore"]});}catch{}
   const expected=previous.files.find(p=>p.name===name)?.after ?? (baseline?sha(baseline):null);
   assert.equal(before?sha(before):null,expected,"Live drift: "+name);
   changes.push({name,before,next});
  }
  for(const name of ["index.php","index.html","index.static.html","mester-adatlap-feladas.php"]){
   const before=await read(c,root+name);if(!before)continue;
   let count=0;
   const next=Buffer.from(before.toString().replace(/<script\b[^>]*\bsrc=["']\/(?:js\/master-onboarding-form-v1\.js|registration-assets\/country-picker-loader\.js)(?:\?[^"']*)?["'][^>]*>/g,
    tag=>{count++;return tag.replace(/\sdata-registration-version=["'][^"']*["']/g,"")
     .replace(/src=["'][^"']*["']/,'src="/registration-assets/country-picker-loader.js?v=1" data-registration-version="'+version+'"');}));
   if(count){assert.equal(count,1,"Duplicate component script: "+name);changes.push({name,before,next});}
  }
  assert(changes.some(p=>p.name==="mester-adatlap-feladas.php"),"Native registration entry missing");
  assert(changes.some(p=>p.name==="index.html"),"Homepage registration entry missing");
  for(const p of changes){
   if(p.name.endsWith(".php"))execFileSync("php",["-l"],{input:p.next,stdio:["pipe","ignore","pipe"]});
   if(p.name.endsWith(".js"))execFileSync("node",["--check"],{input:p.next,stdio:["pipe","ignore","pipe"]});
  }
  await fs.mkdir(out,{recursive:true});
  const backup="/szakmester.hu/private-data/country-picker-backups/"+stamp;await c.ensureDir(backup);
  await c.ensureDir(root+"registration-assets");
  for(const p of changes){
   if(p.before){const target=backup+"/"+p.name.replaceAll("/","_");await c.uploadFrom(Readable.from(p.before),target);assert.equal(sha(await read(c,target)),sha(p.before));}
   const stage=root+p.name+".stage-"+stamp+(p.name.endsWith(".js")?".js":".php");
   try{
    await c.uploadFrom(Readable.from(p.next),stage);assert.equal(sha(await read(c,stage)),sha(p.next));
    const current=await read(c,root+p.name);assert.equal(current?sha(current):null,p.before?sha(p.before):null);
    await c.rename(stage,root+p.name);assert.equal(sha(await read(c,root+p.name)),sha(p.next));
    console.log("Verified live:",p.name);
   }finally{await c.remove(stage).catch(()=>{});}
  }
  await fs.writeFile(out+"/release.json",JSON.stringify({backup,version,files:changes.map(p=>({name:p.name,before:p.before?sha(p.before):null,after:sha(p.next)}))},null,2));
  // Mirror the exact live entry bytes; never replace an entry with a stale build.
  for(const p of changes.filter(p=>["index.php","index.html","index.static.html","mester-adatlap-feladas.php"].includes(p.name)))await fs.writeFile(local+p.name,p.next);
  for(const name of ["js/master-onboarding-form-v1.js","registration-assets/country-picker-loader.js"]){
   const response=await fetch("https://www.szakmester.hu/"+name+"?registration="+version,{signal:AbortSignal.timeout(20000)});
   assert.equal(response.status,200);assert.equal(sha(Buffer.from(await response.arrayBuffer())),sha(changes.find(p=>p.name===name).next));
  }
  const home=await(await fetch("https://www.szakmester.hu/",{signal:AbortSignal.timeout(30000)})).text();
  assert(home.includes('/registration-assets/country-picker-loader.js?v=1'));
  assert(home.includes('data-registration-version="'+version+'"'));
  console.log("Live HTTP bytes and effective homepage cache reference verified.");
 }finally{c.close();}
})().catch(e=>{console.error(e.message);process.exitCode=1;});
