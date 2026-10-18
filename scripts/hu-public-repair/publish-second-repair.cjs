"use strict";
const fs=require("node:fs/promises"),{Readable}=require("node:stream");
const {connect,read,sha}=require("../daily-tips/remote.cjs");
const root="/szakmester.hu/public_html",out="generated-artifacts/hu-second-repair";
const allowed=new Set(["php/hu-route-integrity.php","php/contact-input.php","php/public-stats.php","js/hu-function-repairs-v2.js",
 "php/master-suite-market-view.php","php/international-seo/render.php","php/contact.php","index.php",".htaccess"]);
(async()=>{
 if(!process.argv.includes("--upload"))throw Error("Explicit --upload required");
 const followup=process.argv.includes("--followup");
 const manifest=JSON.parse(await fs.readFile(out+(followup?"/followup-changes.json":"/changes.json"),"utf8")),ftp=await connect(),receipt=[];
 try{
  for(const item of manifest){
   if(!allowed.has(item.name))throw Error("Out of scope");
   const current=await read(ftp,root+"/"+item.name);
   if((current?sha(current):null)!==item.before)throw Error("Live changed: "+item.name);
   if(sha(await fs.readFile(out+"/staged/"+item.name))!==item.after)throw Error("Candidate changed");
  }
  for(const item of manifest){
   const current=await read(ftp,root+"/"+item.name);
   if((current?sha(current):null)!==item.before)throw Error("Concurrent write: "+item.name);
   const temporary=root+"/"+item.name+".hu-audit-stage",bytes=await fs.readFile(out+"/staged/"+item.name);
   await ftp.uploadFrom(Readable.from(bytes),temporary);
   if(sha(await read(ftp,temporary))!==item.after)throw Error("Stage mismatch");
   await ftp.rename(temporary,root+"/"+item.name);
   if(sha(await read(ftp,root+"/"+item.name))!==item.after)throw Error("Readback mismatch");
   receipt.push(item);await fs.writeFile(out+(followup?"/followup-release.json":"/release.json"),JSON.stringify({at:new Date().toISOString(),files:receipt},null,2));
   console.log("LIVE VERIFIED",item.name);
  }
 }finally{ftp.close();}
})().catch(e=>{console.error(e.message);process.exitCode=1;});
