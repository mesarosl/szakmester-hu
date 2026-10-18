"use strict";
const fs=require("node:fs/promises"),path=require("node:path");
const {connect,read,sha}=require("../daily-tips/remote.cjs");
const out="generated-artifacts/hu-second-repair",root="/szakmester.hu/public_html";
const names=["index.php","index.html",".htaccess","php/international-seo/render.php","php/international-seo/site.json",
 "js/hu-audit-fixes.js","css/hu-audit-fixes.css","php/contact.php",
 "js/platform-shell-v1.js","php/public-catalog-summary.php","data/stats.json","php/master-suite-market-view.php"];
(async()=>{
 const ftp=await connect(),manifest=[];
 try{
  for(const name of names){
   const bytes=await read(ftp,root+"/"+name);
   manifest.push({name,hash:bytes?sha(bytes):null,bytes:bytes?.length||0});
   if(bytes){await fs.mkdir(path.dirname(out+"/baseline/"+name),{recursive:true});await fs.writeFile(out+"/baseline/"+name,bytes);}
  }
  await fs.writeFile(out+"/baseline.json",JSON.stringify({at:new Date().toISOString(),files:manifest},null,2));
  console.log(JSON.stringify(manifest));
 }finally{ftp.close();}
})().catch(e=>{console.error("Capture failed:",e.code||e.name);process.exitCode=1;});
