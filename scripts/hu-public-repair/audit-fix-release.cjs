"use strict";
const fs=require("node:fs/promises"),path=require("node:path"),{Readable}=require("node:stream");
const {connect,read,sha}=require("../daily-tips/remote.cjs");
const root="/szakmester.hu/public_html",out="generated-artifacts/hu-audit-fixes";
const files=["js/platform-shell-v1.js","js/worker-search-live-v1.js","js/hu-public-repair.js","php/master-suite-dashboard-view.php",
 "site.webmanifest","js/email-registration-form.js","js/email-registration-open.js",
 "css/platform-shell-v1.css","css/email-registration.css","services/platform-category-ads/ui/mobile-navigation.js"];
(async()=>{
 const mode=process.argv[2]||"capture",ftp=await connect();
 try{
  if(mode==="capture"){
   const entries=[];
   for(const name of files){
    const bytes=await read(ftp,root+"/"+name);if(!bytes){console.log("ABSENT",name);continue;}
    await fs.mkdir(path.dirname(out+"/baseline/"+name),{recursive:true});await fs.writeFile(out+"/baseline/"+name,bytes);
    entries.push({name,hash:sha(bytes),bytes:bytes.length});
   }
   await fs.writeFile(out+"/baseline.json",JSON.stringify(entries,null,2));console.log("Captured",entries);
  }else if(mode==="upload"){
   const manifest=JSON.parse(await fs.readFile(out+"/changes.json","utf8"));
   for(const item of manifest){
    if(!/^(?:js\/|css\/|php\/(?:master-suite-dashboard-view|public-catalog-summary|contact)\.php$|site\.webmanifest$)/.test(item.name)||item.name.includes(".."))throw Error("Out-of-scope path");
    const before=await read(ftp,root+"/"+item.name);
    if((before?sha(before):null)!==item.before)throw Error("Live baseline changed: "+item.name);
   }
   for(const item of manifest){
    const bytes=await fs.readFile(out+"/staged/"+item.name);
    if(sha(bytes)!==item.after)throw Error("Stage changed");
    const before=await read(ftp,root+"/"+item.name);
    if((before?sha(before):null)!==item.before)throw Error("Concurrent write");
    const temporary=root+"/"+item.name+".audit-stage";
    await ftp.uploadFrom(Readable.from(bytes),temporary);
    if(sha(await read(ftp,temporary))!==item.after)throw Error("Stage verification failed");
    await ftp.rename(temporary,root+"/"+item.name);
    if(sha(await read(ftp,root+"/"+item.name))!==item.after)throw Error("Upload verification failed");
    console.log("VERIFIED",item.name);
   }
   await fs.writeFile(out+"/released.json",JSON.stringify({at:new Date().toISOString(),files:manifest},null,2));
  }else throw Error("Unknown mode");
 }finally{ftp.close();}
})().catch(e=>{console.error(e.message);process.exitCode=1;});
