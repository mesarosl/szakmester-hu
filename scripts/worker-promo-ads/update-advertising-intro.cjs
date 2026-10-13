"use strict";
const fs=require("node:fs/promises"),{Readable}=require("node:stream"),{connect,read,sha}=require("../daily-tips/remote.cjs");
const {sites}=require("./update-advertising-copy.cjs");
async function main(){
 const ftp=await connect();
 const oldText="Ha jelenlegi munkahelye mellett",newText="Amennyiben jelenlegi munkahelye mellett";
 try{for(const [site,domain] of Object.entries(sites)){
  const target="/"+domain+"/public_html/js/job-seeker-toolkit-v1.js",old=await read(ftp,target);
  if(!old)throw Error("MISSING_AD_INTRO "+site);
  const bytes=Buffer.from(old.toString().replaceAll(oldText,newText));
  if(sha(old)!==sha(bytes)){
   await fs.writeFile("generated-artifacts/advertising-copy/"+site+"-intro-before.js",old);
   await ftp.uploadFrom(Readable.from(bytes),target+".copy-stage");
   if(sha(await read(ftp,target+".copy-stage"))!==sha(bytes))throw Error("INTRO_STAGE_FAILED");
   if(sha(await read(ftp,target))!==sha(old))throw Error("CONCURRENT_INTRO_CHANGE");
   await ftp.rename(target+".copy-stage",target);
   if(sha(await read(ftp,target))!==sha(bytes))throw Error("INTRO_READBACK_FAILED");
  }
  console.log("AD INTRO LIVE",domain);
 }}finally{ftp.close();}
}
main().catch(e=>{console.error("AD_INTRO_FAILED",e.message);process.exitCode=1;});
