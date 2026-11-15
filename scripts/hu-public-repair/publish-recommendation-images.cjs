"use strict";
const fs=require("node:fs/promises"),path=require("node:path"),assert=require("node:assert/strict");
const {Readable}=require("node:stream"),{execFileSync}=require("node:child_process");
const {connect,read,sha}=require("../daily-tips/remote.cjs");
const root="/szakmester.hu/public_html",out="generated-artifacts/recommendation-image-release";
const version="detail-recommendations-20261115";
async function save(name,data){const target=path.join(out,name);await fs.mkdir(path.dirname(target),{recursive:true});await fs.writeFile(target,data);}
(async()=>{
 const c=await connect(),files=[];
 try{
  for(const name of ["css/ad-profile-layout-v2.css","index.html","php/live-catalog-bootstrap.php"]){
   const before=await read(c,root+"/"+name);assert(before);
   let after;
   if(name.endsWith(".css")){
    after=await fs.readFile("artifacts/szakmester/public/"+name);
    const added=/\/\* Recommendation images may be wide company wordmarks, not crop-safe photos\. \*\/\n[\s\S]*?\n}\n/;
    assert.equal(after.toString().replace(added,""),before.toString(),"Unexpected live stylesheet difference");
   }else{
    assert(before.toString().includes("ad-card-presentation.js?v=detail-modern-20261115"),"Unexpected live cache version");
    after=Buffer.from(before.toString().replaceAll("ad-card-presentation.js?v=detail-modern-20261115","ad-card-presentation.js?v="+version));
    if(name.endsWith(".php"))execFileSync("php",["-l"],{input:after});
   }
   await save("before/"+name,before);await save("after/"+name,after);files.push({name,before,after});
  }
  for(const f of files)assert((await read(c,root+"/"+f.name)).equals(f.before),"Concurrent live edit");
  for(const f of files){
   const target=root+"/"+f.name,stage=target+".recommendations-stage";
   assert.equal(await read(c,stage),null);
   assert((await read(c,target)).equals(f.before));
   try{
    await c.uploadFrom(Readable.from(f.after),stage);
    assert((await read(c,stage)).equals(f.after));
    await c.rename(stage,target);
    assert((await read(c,target)).equals(f.after));
   }finally{await c.remove(stage).catch(()=>{});}
   console.log("Published",f.name);
  }
 }finally{c.close();}
 const css=await fetch("https://www.szakmester.hu/css/ad-profile-layout-v2.css?v="+version);
 assert.equal(css.status,200);assert.equal(sha(Buffer.from(await css.arrayBuffer())),sha(files[0].after));
 const home=await fetch("https://www.szakmester.hu/?recommendations-check=20261115");
 assert((await home.text()).includes("ad-card-presentation.js?v="+version));
 await save("receipt.json",JSON.stringify(files.map(f=>({name:f.name,before:sha(f.before),after:sha(f.after)})),null,2));
 console.log("PASS live stylesheet hash and rendered cache version");
})().catch(e=>{console.error(e.message);process.exitCode=1;});
