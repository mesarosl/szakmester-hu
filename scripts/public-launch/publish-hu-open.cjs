"use strict";
const fs=require("node:fs/promises"),path=require("node:path"),{Readable}=require("node:stream"),{execFileSync}=require("node:child_process");
const {connect,read,sha}=require("../daily-tips/remote.cjs");
const root="/szakmester.hu/public_html",local="artifacts/szakmester/public",out="generated-artifacts/hu-code-removal";
(async()=>{
 const runtime=await fs.readFile(local+"/js/public-launch-v1.js"),version="hu-open-"+sha(runtime).slice(0,12);
 const bump=text=>text.replace(/((?:\.?\.?\/)*js\/public-launch-v1\.js)(?:\?[^"'<> ]*)?/g,"$1?v="+version);
 const c=await connect();try{
  const entries=[];
  for(const name of ["php/registration-access-gate.php","php/registration-access.php","php/registration-page-gate.php","js/public-launch-v1.js","php/submit.php"]){
   const before=await fs.readFile(out+"/before/"+name),live=await read(c,root+"/"+name);
   if(!live||!live.equals(before))throw Error("Concurrent live change: "+name);
   let after;
   if(name==="php/submit.php"){
    const old="$publicSubmissionsPaused = true;\nrequire_once __DIR__.'/hu-live-launch.php';";
    if(!before.toString().includes(old))throw Error("Live submission-pause boundary changed");
    after=Buffer.from(before.toString().replace(old,"require_once __DIR__.'/hu-live-launch.php';\n$publicSubmissionsPaused = !huLiveLaunchEnabled();"));
   }else after=await fs.readFile(local+"/"+name);
   entries.push({name,before,after:Buffer.from(bump(after.toString()))});
  }
  // Refresh all public HU entry points, not just the SPA homepage.
  const names=["index.html","regisztracio/index.html","regisztracio/mester/index.html","regisztracio/munkas/index.html","regisztracio/megrendelo/index.html","account-jelentkezes.php","munkakereso-jelentkezes.php"];
  for(const name of names){
   const before=await read(c,root+"/"+name);if(!before)continue;
   const after=Buffer.from(bump(before.toString()));
   if(!before.equals(after))entries.push({name,before,after});
  }
  for(const e of entries){
   await fs.mkdir(path.dirname(out+"/before/"+e.name),{recursive:true});
   const existing=await fs.readFile(out+"/before/"+e.name).catch(()=>null);
   if(existing&&!existing.equals(e.before))throw Error("Original baseline changed: "+e.name);
   if(!existing)await fs.writeFile(out+"/before/"+e.name,e.before);
   if(e.name.endsWith(".php"))execFileSync("php",["-l"],{input:e.after});
   if(e.name.endsWith(".js"))execFileSync("node",["--check"],{input:e.after});
  }
  // Check every target before writing any target.
  for(const e of entries)if(!(await read(c,root+"/"+e.name))?.equals(e.before))throw Error("Concurrent live change: "+e.name);
  const receipt=[];
  for(const e of entries){
   if(!(await read(c,root+"/"+e.name))?.equals(e.before))throw Error("Concurrent live change: "+e.name);
   const stage=root+"/"+e.name+".hu-open-stage";
   try{
    await c.uploadFrom(Readable.from(e.after),stage);
    if(!(await read(c,stage))?.equals(e.after))throw Error("Stage mismatch: "+e.name);
    await c.rename(stage,root+"/"+e.name);
    if(!(await read(c,root+"/"+e.name))?.equals(e.after))throw Error("Readback mismatch: "+e.name);
   }finally{await c.remove(stage).catch(()=>{});}
   receipt.push({name:e.name,sha:sha(e.after)});
   // Only bump local entry URLs: the live legacy HTML/PHP may have a different
   // body from newer local source, which must never be replaced by that body.
   if(e.name!=="php/submit.php"){
    const target=local+"/"+e.name;
    const current=await fs.readFile(target,"utf8").catch(()=>null);
    if(current!==null)await fs.writeFile(target,bump(current));
   }
   console.log("LIVE VERIFIED",e.name);
  }
  const index="artifacts/szakmester/index.html";await fs.writeFile(index,bump(await fs.readFile(index,"utf8")));
  await fs.writeFile(out+"/release.json",JSON.stringify({scope:"HU code gate removal; moderated/authenticated writes preserved",version,files:receipt},null,2));
 }finally{c.close();}
})().catch(e=>{console.error(e.message);process.exitCode=1});
