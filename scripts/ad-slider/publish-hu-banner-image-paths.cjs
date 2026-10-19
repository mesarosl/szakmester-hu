"use strict";
const fs=require("node:fs/promises"),path=require("node:path"),{Readable}=require("node:stream"),{execFileSync}=require("node:child_process");
const{connect,read,sha}=require("../daily-tips/remote.cjs");
(async()=>{
  const root="/szakmester.hu/public_html",out="generated-artifacts/hu-banner-image-paths";
  const source=await fs.readFile("artifacts/szakmester/public/js/banner-studio-live.js","utf8");
  const a=source.indexOf("  function validBannerUrl("),b=source.indexOf("\n  function ",a+1);
  if(a<0||b<a)throw Error("Missing image URL boundary");
  const current=source.slice(a,b),c=await connect(),entries=[],version="asset-scope-"+sha(Buffer.from(current)).slice(0,12);
  try{
    const name="js/banner-studio-live.js",before=await read(c,root+"/"+name);if(!before)throw Error("Missing live banner renderer");
    const old=before.toString(),x=old.indexOf("  function validBannerUrl("),y=old.indexOf("\n  function ",x+1);
    if(x<0||y<x)throw Error("Missing live image URL boundary");
    const after=Buffer.from(old.slice(0,x)+current+old.slice(y));
    execFileSync("node",["--check"],{input:after});entries.push({name,before,after});
    for(const name of ["index.html","index.php"]){
      const before=await read(c,root+"/"+name);if(!before||!before.toString().includes("banner-studio-live.js"))continue;
      const after=Buffer.from(before.toString().replace(/banner-studio-live\.js(?:\?v=[a-zA-Z0-9_.-]+)?/g,"banner-studio-live.js?v="+version));
      if(name.endsWith(".php"))execFileSync("php",["-l"],{input:after});
      entries.push({name,before,after});
    }
    for(const e of entries){
      const folder=path.join(out,"before",path.dirname(e.name));await fs.mkdir(folder,{recursive:true});
      await fs.writeFile(path.join(out,"before",e.name),e.before);
      if(!(await read(c,root+"/"+e.name))?.equals(e.before))throw Error("Concurrent live change "+e.name);
    }
    for(const e of entries){
      if(!(await read(c,root+"/"+e.name))?.equals(e.before))throw Error("Concurrent live change "+e.name);
      const stage=root+"/"+e.name+".image-path-stage";
      try{await c.uploadFrom(Readable.from(e.after),stage);if(!(await read(c,stage))?.equals(e.after))throw Error("Stage mismatch");
        await c.rename(stage,root+"/"+e.name);if(!(await read(c,root+"/"+e.name))?.equals(e.after))throw Error("Readback mismatch");
      }finally{await c.remove(stage).catch(()=>{});}
    }
    await fs.writeFile(path.join(out,"release.json"),JSON.stringify({version,files:entries.map(e=>({name:e.name,sha:sha(e.after)}))},null,2));
    console.log("HU banner image-path fix published; existing image records, layout and content preserved.");
  }finally{c.close();}
})().catch(error=>{console.error(error.message);process.exitCode=1;});
