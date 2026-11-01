"use strict";
const fs=require("node:fs/promises"),{execFileSync}=require("node:child_process"),{Readable}=require("node:stream");
const {connect,read,sha}=require("../daily-tips/remote.cjs");
const root="/szakmester.hu/public_html",out="generated-artifacts/admin-functional";
(async()=>{
 const c=await connect();
 try{
  const entries=[];
  for(const name of ["php/admin-moderation-core.php","admin/person-moderation-controller.php","admin/pending-rejection-modal.php"]){
   const after=await fs.readFile("artifacts/szakmester/public/"+name),before=await read(c,root+"/"+name);
   if(before&&!before.equals(after))throw Error("New target already exists: "+name);
   entries.push({name,before,after});
  }
  const name="admin/index.php",before=await read(c,root+"/"+name);
  const baseline=await fs.readFile(out+"/live-index-before.php");
  if(!before?.equals(baseline))throw Error("Live admin changed since inspection; refusing overwrite");
  let text=before.toString();
  const diff=execFileSync("git",["diff","--no-ext-diff","--unified=3","--","artifacts/szakmester/public/admin/index.php"],{encoding:"utf8"});
  const hunks=diff.split(/^@@[^\n]*\n/m).slice(1);
  if(!hunks.length)throw Error("No scoped admin changes");
  for(const hunk of hunks){
   const lines=hunk.trimEnd().split("\n");
   const old=lines.filter(x=>x.startsWith(" ")||x.startsWith("-")).map(x=>x.slice(1)).join("\n")+"\n";
   const next=lines.filter(x=>x.startsWith(" ")||x.startsWith("+")).map(x=>x.slice(1)).join("\n")+"\n";
   if(text.split(old).length!==2)throw Error("Live admin differs at scoped hunk");
   text=text.replace(old,next);
  }
  entries.push({name,before,after:Buffer.from(text)});
  for(const e of entries){execFileSync("php",["-l"],{input:e.after});await fs.mkdir(out+"/after/"+e.name.split("/").slice(0,-1).join("/"),{recursive:true});await fs.writeFile(out+"/after/"+e.name,e.after);}
  if(process.argv.includes("--prepare-only")){console.log("Scoped admin release prepared and PHP validated");return;}
  for(const e of entries){
   const current=await read(c,root+"/"+e.name);
   if(e.before?!current?.equals(e.before):current!==null)throw Error("Concurrent admin change: "+e.name);
   const stage=root+"/"+e.name+".moderation-stage";
   try{
    await c.uploadFrom(Readable.from(e.after),stage);
    if(!(await read(c,stage))?.equals(e.after))throw Error("Staging mismatch");
    await c.rename(stage,root+"/"+e.name);
    if(!(await read(c,root+"/"+e.name))?.equals(e.after))throw Error("Readback mismatch");
   }finally{await c.remove(stage).catch(()=>{});}
  }
  await fs.writeFile(out+"/receipt.json",JSON.stringify({scope:"HU admin only; no live data writes",files:entries.map(e=>({name:e.name,sha:sha(e.after)}))},null,2));
  console.log("Published and readback verified HU admin moderation; no live records modified");
 }finally{c.close();}
})().catch(e=>{console.error(e.message);process.exitCode=1});
