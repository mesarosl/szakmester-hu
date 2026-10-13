"use strict";
const fs=require("node:fs/promises"),{Readable}=require("node:stream");
const {headline,context}=require("./advertising-copy.cjs");
const {connect,read,sha}=require("../daily-tips/remote.cjs");
const sites={szakmester:"szakmester.hu",masterbun:"masterbun.ro",dobrymistrz:"dobrymistrz.pl",werkbijons:"werkbijons.eu",fachmeister:"fachmeister.eu",mojmajstor:"mojmajstor.eu"};
function update(data){
 const result=structuredClone(data);
 for(const [locale,phrase] of Object.entries(headline)){
  const ui=result.locales[locale];if(!ui)throw Error("MISSING_AD_LOCALE "+locale);
  const [title,summary,body,retry]=context[locale];
  Object.assign(ui,{title,summary,body,retry,headline:phrase});
 }
 for(const row of result.records){
  const locale=row.country==="rs"&&row.script==="cyr"?"rsCyr":row.country;
  if(!headline[locale])throw Error("UNKNOWN_AD_LOCALE");
  row.headline=headline[locale];row.body=context[locale][2];
 }
 return result;
}
async function main(){
 await fs.mkdir("generated-artifacts/advertising-copy",{recursive:true});
 const ftp=await connect();
 try{
  for(const [site,domain] of Object.entries(sites)){
   const path="/"+domain+"/public_html/data/worker-promo-ads.json",old=await read(ftp,path);
   if(!old)throw Error("AD_DATA_MISSING "+site);
   const bytes=Buffer.from(JSON.stringify(update(JSON.parse(old))));
   await fs.writeFile("generated-artifacts/advertising-copy/"+site+"-before.json",old);
   if(sha(old)!==sha(bytes)){
    await ftp.uploadFrom(Readable.from(bytes),path+".copy-stage");
    if(sha(await read(ftp,path+".copy-stage"))!==sha(bytes))throw Error("AD_COPY_STAGE_MISMATCH");
    if(sha(await read(ftp,path))!==sha(old))throw Error("CONCURRENT_AD_COPY_CHANGE");
    await ftp.rename(path+".copy-stage",path);
    if(sha(await read(ftp,path))!==sha(bytes))throw Error("AD_COPY_READBACK_MISMATCH");
   }
   const localPath="artifacts/"+site+"/public/data/worker-promo-ads.json";
   const local=JSON.parse(await fs.readFile(localPath,"utf8"));
   await fs.writeFile(localPath,JSON.stringify(update(local)));
   await fs.appendFile("artifacts/"+site+"/ADVERTISING-COPY.md","\nHirdetői szöveg: a tulajdonos pontos magyar mondatával, udvarias üzleti megszólítással, országonként helyi nyelven; bosnyák és szerb latin/cirill változat külön. Csak reklámszöveg változott, a képek, azonosítók és egyéb hirdetési adatok megmaradtak.\n");
   console.log("ADVERTISING COPY LIVE",domain);
  }
 }finally{ftp.close();}
}
module.exports={update,sites};
if(require.main===module)main().catch(e=>{console.error("AD_COPY_UPDATE_FAILED",e.message);process.exitCode=1;});
