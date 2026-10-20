"use strict";
const fs=require("node:fs/promises"),{Readable}=require("node:stream"),{execFileSync}=require("node:child_process");
const{connect,read,sha}=require("../daily-tips/remote.cjs");
function block(source){
 const start=source.indexOf("  function placeOtherSlot("),end=source.indexOf("\n  function ",start+1);
 if(start<0||end<=start||source.indexOf("  function placeOtherSlot(",start+1)!==-1)throw Error("Unrecognized placement boundary");
 return{start,end,text:source.slice(start,end)};
}
(async()=>{
 const source=await fs.readFile("artifacts/szakmester/public/js/banner-studio-live.js","utf8"),current=block(source);
 const c=await connect(),root="/szakmester.hu/public_html",entries=[],version="hu-job-placement-"+sha(Buffer.from(current.text)).slice(0,12);
 const backup=await fs.mkdtemp("/tmp/hu-job-placement-");await fs.chmod(backup,0o700);
 try{
  const name="js/banner-studio-live.js",before=await read(c,root+"/"+name);if(!before)throw Error("Live renderer missing");
  const live=before.toString(),old=block(live),after=Buffer.from(live.slice(0,old.start)+current.text+live.slice(old.end));
  execFileSync("node",["--check"],{input:after});entries.push({name,before,after});
  for(const name of ["index.html","index.php"]){
   const before=await read(c,root+"/"+name);if(!before||!before.toString().includes("banner-studio-live.js"))continue;
   const after=Buffer.from(before.toString().replace(/banner-studio-live\.js(?:\?[^"'<> \t\r\n]*)?/g,"banner-studio-live.js?v="+version));
   if(name.endsWith(".php"))execFileSync("php",["-l"],{input:after});entries.push({name,before,after});
  }
  if(entries.length<2)throw Error("No fresh public loader");
  for(const e of entries)await fs.writeFile(backup+"/"+e.name.replaceAll("/","_"),e.before,{mode:0o600});
  if(!process.argv.includes("--activate")){console.log("Prepared HU-only job-board placement, preserving all other live functions.");return;}
  for(const e of entries){
   if(e.before.equals(e.after))continue;
   if(!(await read(c,root+"/"+e.name))?.equals(e.before))throw Error("Concurrent change "+e.name);
   const stage=root+"/"+e.name+".placement-stage";
   try{
    await c.uploadFrom(Readable.from(e.after),stage);
    if(!(await read(c,stage))?.equals(e.after))throw Error("Stage mismatch");
    await c.rename(stage,root+"/"+e.name);
    if(!(await read(c,root+"/"+e.name))?.equals(e.after))throw Error("Live mismatch");
    console.log("Verified live: "+e.name);
   }finally{await c.remove(stage,true).catch(()=>{});}
  }
 }finally{c.close();}
})().catch(error=>{console.error(error.message);process.exitCode=1});
