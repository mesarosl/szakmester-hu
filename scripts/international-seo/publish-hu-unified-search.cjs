"use strict";
const fs=require("node:fs/promises"),{Readable}=require("node:stream"),{execFileSync}=require("node:child_process");
const {connect,read,sha}=require("../daily-tips/remote.cjs");
(async()=>{
 const client=await connect(),root="/szakmester.hu/public_html/",base="artifacts/szakmester/public/",plans=[];
 try{
  for(const name of ["css/hu-public-repair.css","js/hu-public-repair.js","php/live-catalog-bootstrap.php"]){
   const before=await read(client,root+name),local=await fs.readFile(base+name);let next=local;
   if(!before)throw Error("Missing live file: "+name);
   if(name.endsWith(".php")){
    const text=local.toString(),live=before.toString(),anchor="    /* HU_MASTER_SEARCH_ASSET_VERSION */";
    if(live.includes("HU_UNIFIED_SEARCH_STYLE_VERSION"))continue;
    const start=text.indexOf("    /* HU_UNIFIED_SEARCH_STYLE_VERSION */"),end=text.indexOf("    /* END_HU_UNIFIED_SEARCH_STYLE_VERSION */",start);
    if(start<0||end<start||live.split(anchor).length!==2)throw Error("Ambiguous cache adapter");
    next=Buffer.from(live.replace(anchor,text.slice(start,end+"    /* END_HU_UNIFIED_SEARCH_STYLE_VERSION */".length)+"\n"+anchor));
    execFileSync("php",["-l"],{input:next});
   }else if(!before.equals(next)){
    const inspected=await fs.readFile("/tmp/hu-results-"+name.replaceAll("/","_"));
    if(sha(inspected)!==sha(before))throw Error("Concurrent live edit: "+name);
   }
   if(before.equals(next))continue;
   plans.push({name,before,next});
  }
  console.log("Validated "+plans.length+" scoped HU files; no profile or category changes.");
  if(!process.argv.includes("--live"))return;
  const backup=await fs.mkdtemp("/tmp/hu-unified-search-");await fs.chmod(backup,0o700);
  for(const p of plans){
   if(sha(await read(client,root+p.name))!==sha(p.before))throw Error("Concurrent live edit: "+p.name);
   await fs.writeFile(backup+"/"+p.name.replaceAll("/","__"),p.before,{mode:0o600});
  }
  for(const p of plans){
   const stage=root+p.name+".unified-stage";
   try{
    await client.uploadFrom(Readable.from(p.next),stage);
    if(sha(await read(client,stage))!==sha(p.next))throw Error("Stage mismatch");
    await client.rename(stage,root+p.name);
    if(sha(await read(client,root+p.name))!==sha(p.next))throw Error("Readback mismatch");
    console.log("Verified "+p.name);
   }finally{await client.remove(stage,true).catch(()=>{});}
  }
 }finally{client.close();}
})().catch(error=>{console.error(error.message);process.exitCode=1;});
