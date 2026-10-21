"use strict";
const fs=require("node:fs/promises"),{Readable}=require("node:stream"),{execFileSync}=require("node:child_process");
const{connect,read,sha}=require("../daily-tips/remote.cjs");
(async()=>{
 const c=await connect(),name="/szakmester.hu/public_html/php/live-catalog-bootstrap.php";
 try{
  const before=await read(c,name);if(!before)throw Error("Live HTML bootstrap missing");
  const source=await fs.readFile("artifacts/szakmester/public/php/live-catalog-bootstrap.php","utf8");
  const start="    /* HU_MASTER_SEARCH_ASSET_VERSION */",end="    /* END_HU_MASTER_SEARCH_ASSET_VERSION */";
  const a=source.indexOf(start),b=source.indexOf(end,a);if(a<0||b<a)throw Error("Version block missing");
  const block=source.slice(a,b+end.length);
  let text=before.toString(),oldStart=text.indexOf(start);
  if(oldStart>=0){const oldEnd=text.indexOf(end,oldStart);if(oldEnd<oldStart)throw Error("Invalid old version block");text=text.slice(0,oldStart)+block+text.slice(oldEnd+end.length);}
  else{
   const marker="    /* END_HU_EXACT_MASTER_STYLE */";
   if(text.split(marker).length!==2)throw Error("Ambiguous live style boundary");
   text=text.replace(marker,marker+"\n"+block);
  }
  const next=Buffer.from(text);execFileSync("php",["-l"],{input:next});
  if(sha(await read(c,name))!==sha(before))throw Error("Concurrent bootstrap change");
  const stage=name+".master-search-cache-stage";
  try{await c.uploadFrom(Readable.from(next),stage);if(sha(await read(c,stage))!==sha(next))throw Error("Stage mismatch");await c.rename(stage,name);if(sha(await read(c,name))!==sha(next))throw Error("Readback mismatch");}
  finally{await c.remove(stage,true).catch(()=>{});}
  const asset=await read(c,"/szakmester.hu/public_html/js/hu-public-repair.js");
  const response=await fetch("https://www.szakmester.hu/",{headers:{"Cache-Control":"no-cache"},signal:AbortSignal.timeout(20000)});
  const html=await response.text(),expected="/js/hu-public-repair.js?v="+sha(asset).slice(0,16);
  if(!response.ok||!html.includes(expected))throw Error("Rendered PHP entry still has stale script version");
  console.log("PASS rendered live PHP entry uses "+expected+"; all unrelated bootstrap rules preserved.");
 }finally{c.close();}
})().catch(e=>{console.error(e.message);process.exitCode=1});
