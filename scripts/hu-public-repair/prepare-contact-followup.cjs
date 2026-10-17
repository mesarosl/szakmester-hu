"use strict";
const fs=require("node:fs/promises"),path=require("node:path"),{connect,read,sha}=require("../daily-tips/remote.cjs");
const out="generated-artifacts/hu-audit-fixes",root="/szakmester.hu/public_html";
(async()=>{
 const prior=JSON.parse(await fs.readFile(out+"/released.json","utf8"));
 await fs.writeFile(out+"/batch-1-release.json",JSON.stringify(prior,null,2));
 const owned=new Map(prior.files.map(x=>[x.name,x.after])),ftp=await connect(),changes=[];
 try{
  for(const name of ["php/contact.php","js/email-registration-open.js","css/hu-audit-fixes.css","js/hu-audit-fixes.js"]){
   const before=await read(ftp,root+"/"+name);
   if(owned.has(name)&&(!before||sha(before)!==owned.get(name)))throw Error("Concurrent prior-release change: "+name);
   let after;
   if(name==="js/email-registration-open.js"){
    const original=await fs.readFile(out+"/baseline/"+name);
    if(!before||sha(before)!==sha(original))throw Error("Registration baseline changed");
    const marker='    const route=(url.hash.startsWith("#/")?url.hash.slice(1):pathname).split("?")[0].replace(/\\/+$/,"");';
    const source=await fs.readFile("artifacts/szakmester/public/"+name,"utf8");
    const start=source.indexOf(marker),end=source.indexOf("    if(!/(?:^|\\/)",start);
    if(start<0||end<0)throw Error("Missing source login route insertion");
    const text=before.toString();if(!text.includes(marker))throw Error("Missing live registration marker");
    after=Buffer.from(text.replace(marker,source.slice(start,end).trimEnd()));
   }else{
    if(name==="php/contact.php"&&before)throw Error("Contact endpoint already exists; inspect before writing");
    after=await fs.readFile("artifacts/szakmester/public/"+name);
   }
   if(before){await fs.mkdir(path.dirname(out+"/followup-baseline/"+name),{recursive:true});await fs.writeFile(out+"/followup-baseline/"+name,before);}
   await fs.mkdir(path.dirname(out+"/staged/"+name),{recursive:true});await fs.writeFile(out+"/staged/"+name,after);
   changes.push({name,before:before?sha(before):null,after:sha(after)});
  }
  await fs.writeFile(out+"/changes.json",JSON.stringify(changes,null,2));console.log("Staged contact/remaining fixes",changes.map(x=>x.name));
 }finally{ftp.close();}
})().catch(e=>{console.error(e.message);process.exitCode=1;});
