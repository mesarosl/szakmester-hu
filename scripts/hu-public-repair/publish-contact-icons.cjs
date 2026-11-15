"use strict";
const fs=require("node:fs/promises"),path=require("node:path"),assert=require("node:assert/strict");
const {Readable}=require("node:stream"),{execFileSync}=require("node:child_process");
const {connect,read,sha}=require("../daily-tips/remote.cjs");
const wrap=process.argv.includes("--wrap");
const root="/szakmester.hu/public_html",out=wrap?"generated-artifacts/contact-icons-wrap":"generated-artifacts/contact-icons-release";
const previous=wrap?"detail-contact-icons-20261116":"detail-shared-cards-20261115";
const version=wrap?"detail-contact-icons-wrap-20261116":"detail-contact-icons-20261116";
async function save(name,data){const target=path.join(out,name);await fs.mkdir(path.dirname(target),{recursive:true});await fs.writeFile(target,data);}
(async()=>{
 const c=await connect(),files=[];
 try{
  for(const name of [...(wrap?[]:["js/ad-profile-layout-v2.js"]),"css/ad-profile-layout-v2.css","index.html","php/live-catalog-bootstrap.php"]){
   const before=await read(c,root+"/"+name);assert(before);
   let after;
   if(/\.(js|css)$/.test(name)){
    const baseline=wrap?await fs.readFile("generated-artifacts/contact-icons-release/after/"+name):execFileSync("git",["show","HEAD:artifacts/szakmester/public/"+name]);
    assert(before.equals(baseline),"Live asset differs from reviewed baseline: "+name);
    after=await fs.readFile("artifacts/szakmester/public/"+name);
    if(name.endsWith(".js"))execFileSync(process.execPath,["--check"],{input:after});
   }else{
    assert(before.toString().includes("ad-card-presentation.js?v="+previous),"Unexpected cache version");
    after=Buffer.from(before.toString().replaceAll("ad-card-presentation.js?v="+previous,"ad-card-presentation.js?v="+version));
    if(name.endsWith(".php"))execFileSync("php",["-l"],{input:after});
   }
   await save("before/"+name,before);await save("after/"+name,after);files.push({name,before,after});
  }
  for(const f of files)assert((await read(c,root+"/"+f.name)).equals(f.before),"Concurrent live edit");
  for(const f of files){
   const target=root+"/"+f.name,stage=target+".contact-icons-stage";
   assert.equal(await read(c,stage),null);assert((await read(c,target)).equals(f.before));
   try{
    await c.uploadFrom(Readable.from(f.after),stage);
    assert((await read(c,stage)).equals(f.after));await c.rename(stage,target);
    assert((await read(c,target)).equals(f.after));
   }finally{await c.remove(stage).catch(()=>{});}
   console.log("Published",f.name);
  }
 }finally{c.close();}
 for(const f of files.filter(f=>/\.(js|css)$/.test(f.name))){
  const response=await fetch("https://www.szakmester.hu/"+f.name+"?v="+version);
  assert.equal(response.status,200);assert.equal(sha(Buffer.from(await response.arrayBuffer())),sha(f.after));
 }
 const html=await(await fetch("https://www.szakmester.hu/")).text();
 assert(html.includes("ad-card-presentation.js?v="+version));
 await save("receipt.json",JSON.stringify(files.map(f=>({name:f.name,before:sha(f.before),after:sha(f.after)})),null,2));
 console.log("PASS live contact JS/CSS hashes and homepage version");
})().catch(e=>{console.error(e.message);process.exitCode=1;});
