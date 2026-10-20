"use strict";
const fs=require("node:fs/promises"),{Readable}=require("node:stream"),{execFileSync}=require("node:child_process");
const{connect,read,sha}=require("../daily-tips/remote.cjs");
const root="/szakmester.hu/public_html",base="artifacts/szakmester/public/",pointer="/tmp/hu-search-release-location";
const access=process.argv.includes("--access");
const files=access
 ?["php/hu-job-board-core.php","php/hu-public-jobs.php","php/hu-job-board.php","js/hu-job-intake.js","munka-feladas.php","js/hu-job-board-ui.js"]
 :["php/hu-job-board-core.php","php/hu-job-board.php","css/hu-job-board-ui.css","js/hu-job-board-map.js","js/hu-job-board-ui.js"];
(async()=>{
 const c=await connect();
 try{
  if(!process.argv.includes("--activate")){
   const dir=await fs.mkdtemp("/tmp/hu-search-release-");await fs.chmod(dir,0o700);
   const manifest={files:[],protected:[]};
   const version=sha(Buffer.concat(await Promise.all(files.map(n=>fs.readFile(base+n))))).slice(0,14);
   async function add(name,before,next){
    const i=manifest.files.length;
    if(!before)throw Error("Missing live baseline: "+name);
    if(name.endsWith(".php"))execFileSync("php",["-l"],{input:next});
    if(name.endsWith(".js"))execFileSync("node",["--check"],{input:next});
    await fs.writeFile(dir+"/"+i+"-before",before,{mode:0o600});await fs.writeFile(dir+"/"+i+"-next",next,{mode:0o600});
    manifest.files.push({name,index:i,before:sha(before),next:sha(next)});
   }
   for(const name of files){
    const before=await read(c,root+"/"+name);let next=await fs.readFile(base+name);
    if(name==="munka-feladas.php"){
     const marker="<?php endif;?></main><footer>",head="require_once __DIR__.'/php/hu-live-launch.php';",live=before?.toString(),local=next.toString();
     if(!live?.includes(marker)||!local.includes(marker)||!live.includes(head)||!local.includes(head))throw Error("Intake boundaries missing");
     next=Buffer.from(live.slice(0,live.indexOf(head))+local.slice(local.indexOf(head),local.indexOf(marker))+live.slice(live.indexOf(marker)));
    }
    await add(name,before,next);
   }
   for(const name of ["index.html","index.static.html"]){
    const before=await read(c,root+"/"+name);if(!before)continue;
    let html=before.toString();
    for(const file of ["hu-job-board-map","hu-job-board-ui"]){
     const re=new RegExp(file+"\\.js(?:\\?[^\"'<>\\s]*)?","g");
     if(!html.includes(file+".js"))throw Error("Missing search loader "+name);
     html=html.replace(re,file+".js?v=search-"+version);
    }
    await add(name,before,Buffer.from(html));
   }
   for(const name of ["data/jobs-munkaborze.json","data/categories.json","admin/index.php","index.php","php/live-catalog-bootstrap.php"]){
    const bytes=await read(c,root+"/"+name);if(!bytes)throw Error("Missing protected file "+name);
    manifest.protected.push({name,hash:sha(bytes)});
   }
   await fs.writeFile(dir+"/manifest.json",JSON.stringify(manifest,null,2),{mode:0o600});
   await fs.writeFile(pointer,dir,{mode:0o600});console.log("Prepared for diff review: "+dir);return;
  }
  const dir=(await fs.readFile(pointer,"utf8")).trim(),m=JSON.parse(await fs.readFile(dir+"/manifest.json","utf8"));
  for(const item of m.protected)if(sha(await read(c,root+"/"+item.name))!==item.hash)throw Error("Protected live change: "+item.name);
  for(const item of m.files){
   const now=await read(c,root+"/"+item.name),hash=sha(now);
   if(hash!==item.before&&hash!==item.next)throw Error("Concurrent live change: "+item.name);
   const next=await fs.readFile(dir+"/"+item.index+"-next");if(sha(next)!==item.next)throw Error("Payload changed");
   if(hash!==item.next){
    const stage=root+"/"+item.name+".search-stage";
    try{
     await c.uploadFrom(Readable.from(next),stage);
     if(sha(await read(c,stage))!==item.next)throw Error("Stage mismatch");
     await c.rename(stage,root+"/"+item.name);
     if(sha(await read(c,root+"/"+item.name))!==item.next)throw Error("Readback mismatch");
    }finally{await c.remove(stage,true).catch(()=>{});}
   }
   console.log("Verified "+item.name);
  }
  for(const item of m.protected)if(sha(await read(c,root+"/"+item.name))!==item.hash)throw Error("Protected live change: "+item.name);
  const r=await fetch("https://www.szakmester.hu/php/hu-job-board.php?page=1",{cache:"no-store"}),data=await r.json();
  if(!r.ok||data.pagination?.pageSize!==20||!Array.isArray(data.jobs)||data.jobs.length>20)throw Error("Live paging response invalid");
  const html=await(await fetch("https://www.szakmester.hu/?search-check="+Date.now(),{cache:"no-store"})).text();
  if(!/hu-job-board-ui\.js\?v=search-/.test(html))throw Error("Actual HTML serves old search");
  console.log("PASS live API: page size 20, current search loaders, protected jobs/categories/admin/entry unchanged.");
 }finally{c.close();}
})().catch(e=>{console.error(e.message);process.exitCode=1});
