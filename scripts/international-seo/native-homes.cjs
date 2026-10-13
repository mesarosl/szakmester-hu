"use strict";
const fs=require("node:fs/promises"),{Readable}=require("node:stream"),{connect,read,sha}=require("../daily-tips/remote.cjs");
async function main(){
 const sites=[["fachmeister","fachmeister.eu","at|de"],["mojmajstor","mojmajstor.eu","hrvatska|slovenija|srbija|bosna|crna-gora|makedonija"]],ftp=await connect();
 try{for(const [site,domain,prefixes] of sites){
  const target="/"+domain+"/public_html/.htaccess",old=await read(ftp,target);
  if(!old)throw Error("SEO_HOME_ROUTING_MISSING");
  const marker="# Native country home documents for international SEO";
  let updated=old.toString();
  if(!updated.includes(marker))updated=marker+"\n<IfModule mod_rewrite.c>\nRewriteEngine On\nRewriteRule ^("+prefixes+")/?$ index.php [L]\n</IfModule>\n"+updated;
  const bytes=Buffer.from(updated);
  if(sha(bytes)!==sha(old)){
   await fs.writeFile("generated-artifacts/international-seo/"+site+"-native-homes.baseline",old,{mode:0o600});
   await ftp.uploadFrom(Readable.from(bytes),target+".seo-stage");
   if(sha(await read(ftp,target+".seo-stage"))!==sha(bytes))throw Error("SEO_HOME_STAGE_FAILED");
   if(sha(await read(ftp,target))!==sha(old))throw Error("CONCURRENT_SEO_HOME_CHANGE");
   await ftp.rename(target+".seo-stage",target);
   if(sha(await read(ftp,target))!==sha(bytes))throw Error("SEO_HOME_READBACK_FAILED");
  }
  await fs.writeFile("artifacts/"+site+"/public/.htaccess",updated);
  console.log("NATIVE SEO HOMES",site);
 }}finally{ftp.close();}
}
main().catch(e=>{console.error("SEO_NATIVE_HOME_FAILED",e.message);process.exitCode=1});
