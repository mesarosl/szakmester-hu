"use strict";
const fs=require("node:fs/promises"),path=require("node:path"),assert=require("node:assert/strict");
const {Readable}=require("node:stream"),{execFileSync}=require("node:child_process");
const {connect,read,sha}=require("../daily-tips/remote.cjs");
const root="/szakmester.hu/public_html",out="generated-artifacts/detail-navigation-release",version="detail-browse-social-20261116";
async function save(name,data){const target=path.join(out,name);await fs.mkdir(path.dirname(target),{recursive:true});await fs.writeFile(target,data);}
(async()=>{
 const c=await connect(),files=[];
 try{
  for(const name of ["js/hu-public-repair.js","js/ad-profile-layout-v2.js","css/ad-profile-layout-v2.css","index.html","php/live-catalog-bootstrap.php"]){
   const before=await read(c,root+"/"+name);assert(before);
   let after;
   if(name==="js/hu-public-repair.js"){
    const baseline=await fs.readFile("generated-artifacts/shared-recommendation-release/after/"+name);
    assert(before.equals(baseline),"Unreviewed public renderer change");
    const local=await fs.readFile("artifacts/szakmester/public/"+name,"utf8");
    const anchor="  window.HuPublicRepair.openMaster = openMaster;\n";
    const start=local.indexOf(anchor),end=local.indexOf("\n  function sortedRows(",start);
    assert(start>=0&&end>start&&before.toString().includes(anchor));
    assert(!before.toString().includes("getMasterNavigation"));
    after=Buffer.from(before.toString().replace(anchor,local.slice(start,end)));
    execFileSync(process.execPath,["--check"],{input:after});
   }else if(/\.(js|css)$/.test(name)){
    const baseline=await fs.readFile((name.endsWith(".js")?"generated-artifacts/contact-icons-release/after/":"generated-artifacts/contact-icons-wrap/after/")+name);
    assert(before.equals(baseline),"Unreviewed detail asset change: "+name);
    after=await fs.readFile("artifacts/szakmester/public/"+name);
    if(name.endsWith(".js"))execFileSync(process.execPath,["--check"],{input:after});
   }else{
    assert(before.toString().includes("ad-card-presentation.js?v=detail-contact-icons-wrap-20261116"));
    let source=before.toString().replaceAll("ad-card-presentation.js?v=detail-contact-icons-wrap-20261116","ad-card-presentation.js?v="+version);
    if(name==="index.html")source=source.replace(/hu-public-repair\.js(?:\?[^"'<> \t\r\n]*)?/g,"hu-public-repair.js?v="+sha(files[0].after).slice(0,16));
    after=Buffer.from(source);
    if(name.endsWith(".php"))execFileSync("php",["-l"],{input:after});
   }
   await save("before/"+name,before);await save("after/"+name,after);files.push({name,before,after});
  }
  for(const f of files)assert((await read(c,root+"/"+f.name)).equals(f.before),"Concurrent live edit");
  for(const f of files){
   const target=root+"/"+f.name,stage=target+".detail-navigation-stage";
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
 assert(html.includes('hu-public-repair.js?v='+sha(files[0].after).slice(0,16)));
 await save("receipt.json",JSON.stringify(files.map(f=>({name:f.name,before:sha(f.before),after:sha(f.after)})),null,2));
 console.log("PASS live assets and actual homepage renderer versions");
})().catch(e=>{console.error(e.message);process.exitCode=1;});
