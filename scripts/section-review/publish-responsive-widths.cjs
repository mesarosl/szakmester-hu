"use strict";
const fs=require("node:fs/promises"),{execFileSync}=require("node:child_process"),{Readable}=require("node:stream");
const{connect,read,sha}=require("../daily-tips/remote.cjs");
function replaceOwned(source,previous,next){
 if(source.includes(next.trim()))return source;
 if(source.split(previous.trim()).length===2)return source.replace(previous.trim(),next.trim());
 const marker="/* Owner-approved HU public page widths. No content, order, IDs or controls change. */";
 const ending='  apply();addEventListener("hashchange",apply);addEventListener("popstate",apply);\n})();';
 const start=source.indexOf(marker),end=source.indexOf(ending,start);
 if(start<0||end<start||source.split(marker).length!==2||source.indexOf(ending,end+1)!==-1)
  throw Error("Public width module boundary changed");
 return source.slice(0,start)+next.trim()+source.slice(end+ending.length);
}
(async()=>{
 const source=await fs.readFile(__dirname+"/public-widths.js","utf8");
 const previous=execFileSync("git",["show","HEAD:scripts/section-review/public-widths.js"],{encoding:"utf8"});
 const artifact="artifacts/szakmester/public/js/section-review.js";
 const local=await fs.readFile(artifact,"utf8"),built=replaceOwned(local,previous,source);
 await fs.writeFile(artifact,built);execFileSync("node",["--check"],{input:built});
 const c=await connect(),root="/szakmester.hu/public_html",entries=[],version="responsive-"+sha(Buffer.from(source)).slice(0,12);
 const backup=await fs.mkdtemp("/tmp/hu-responsive-release-");await fs.chmod(backup,0o700);
 try{
  const before=await read(c,root+"/js/section-review.js");
  if(!before)throw Error("Public runtime missing");
  entries.push({name:"js/section-review.js",before,after:Buffer.from(replaceOwned(before.toString(),previous,source))});
  for(const name of ["index.html","index.php"]){
   const before=await read(c,root+"/"+name);if(!before||!before.toString().includes("section-review.js"))continue;
   const after=Buffer.from(before.toString().replace(/section-review\.js(?:\?[^"'<> \t\r\n]*)?/g,"section-review.js?v="+version));
   entries.push({name,before,after});
  }
  if(entries.length<2)throw Error("Public loader missing");
  for(const item of entries){
   await fs.writeFile(backup+"/"+item.name.replaceAll("/","_"),item.before,{mode:0o600});
   if(item.name.endsWith(".js"))execFileSync("node",["--check"],{input:item.after});
   if(item.name.endsWith(".php"))execFileSync("php",["-l"],{input:item.after});
  }
  console.log("Prepared owned width module and fresh public loaders; all other live modules preserved.");
  if(!process.argv.includes("--activate"))return;
  for(const item of entries){
   if(item.before.equals(item.after))continue;
   if(!(await read(c,root+"/"+item.name))?.equals(item.before))throw Error("Concurrent change: "+item.name);
   const stage=root+"/"+item.name+".responsive-stage";
   try{
    await c.uploadFrom(Readable.from(item.after),stage);
    if(!(await read(c,stage))?.equals(item.after))throw Error("Staging mismatch");
    await c.rename(stage,root+"/"+item.name);
    if(!(await read(c,root+"/"+item.name))?.equals(item.after))throw Error("Readback mismatch");
    console.log("Verified live: "+item.name);
   }finally{await c.remove(stage,true).catch(()=>{});}
  }
  console.log("HU public width correction active. Content, ordering, section IDs, forms and private layouts unchanged.");
 }finally{c.close();}
})().catch(error=>{console.error(error.message);process.exitCode=1});
