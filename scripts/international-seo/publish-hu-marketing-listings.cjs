"use strict";
const fs=require("node:fs/promises"),{execFileSync}=require("node:child_process"),{Readable}=require("node:stream");
const {connect,read,sha}=require("../daily-tips/remote.cjs");
(async()=>{
 const c=await connect(),root="/szakmester.hu/public_html",base="artifacts/szakmester/public/";
 const baseline=JSON.parse(await fs.readFile("/tmp/hu-marketing-listings-baselines.json","utf8")),plans=[];
 try{
  for(const name of Object.keys(baseline)){
   const before=await read(c,root+"/"+name),next=await fs.readFile(base+name);
   if(sha(before)===sha(next))continue;
   if(sha(before)!==baseline[name])throw Error("Live file changed since comparison: "+name);
   execFileSync(name.endsWith(".php")?"php":"node",[name.endsWith(".php")?"-l":"--check"],{input:next});
   plans.push({name,before,next});
  }
  const js=plans.find(p=>p.name==="js/hu-public-repair.js");
  if(js)for(const name of ["index.html","index.php","php/hu-live-launch.php"]){
   const before=await read(c,root+"/"+name);if(!before)continue;
   const next=Buffer.from(before.toString().replace(/hu-public-repair\.js(?:\?v=[A-Za-z0-9._-]+)?/g,"hu-public-repair.js?v="+sha(js.next).slice(0,16)));
   if(!next.equals(before)){
    if(name.endsWith(".php"))execFileSync("php",["-l"],{input:next});
    plans.push({name,before,next});
   }
  }
  console.log("Validated "+plans.length+" scoped marketing/SEO files; no account or listing data changes.");
  if(!process.argv.includes("--live"))return;
  const backup=await fs.mkdtemp("/tmp/hu-marketing-release-");await fs.chmod(backup,0o700);
  for(const p of plans){
   if(sha(await read(c,root+"/"+p.name))!==sha(p.before))throw Error("Concurrent live edit: "+p.name);
   await fs.writeFile(backup+"/"+p.name.replaceAll("/","__"),p.before,{mode:0o600});
  }
  for(const p of plans){
   const stage=root+"/"+p.name+".marketing-stage";
   try{
    await c.uploadFrom(Readable.from(p.next),stage);
    if(sha(await read(c,stage))!==sha(p.next))throw Error("Stage mismatch: "+p.name);
    await c.rename(stage,root+"/"+p.name);
    if(sha(await read(c,root+"/"+p.name))!==sha(p.next))throw Error("Readback mismatch: "+p.name);
   }finally{await c.remove(stage,true).catch(()=>{});}
   console.log("Verified "+p.name);
  }
 }finally{c.close();}
})().catch(e=>{console.error(e.message);process.exitCode=1;});
