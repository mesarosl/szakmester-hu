"use strict";
// Correct legacy static-shell titles without changing routing, guards or data.
const fs=require("node:fs/promises"),{Readable}=require("node:stream");
const {connect,read,sha}=require("../daily-tips/remote.cjs"),{build}=require("./model.cjs"),{renderStatic}=require("./release.cjs");
const out="generated-artifacts/international-seo";
async function main(){
 const sites=JSON.parse(await fs.readFile(out+"/baseline.json")),model=build(sites),ftp=await connect(),receipt=[];
 const javascript=await fs.readFile(__dirname+"/client.js"),renderer=await fs.readFile(__dirname+"/render.php"),script="/js/international-seo-"+sha(javascript).slice(0,12)+".js";
 try{
  for(const site of sites){
   const root="/"+site.domain+"/public_html",configPath="php/international-seo/site.json";
   const oldConfig=await read(ftp,root+"/"+configPath);
   if(!oldConfig)throw Error("SEO_NOT_INSTALLED "+site.site);
   const config={...JSON.parse(oldConfig),...model,site:site.site,domain:site.domain,script};
   const file=out+"/"+site.site+"-final-config.json";
   await fs.writeFile(file,JSON.stringify(config));
   async function put(name,bytes,before){
    if(sha(bytes)===sha(before))return;
    await fs.writeFile(out+"/"+site.site+"-metadata-"+name.replaceAll("/","_")+".baseline",before,{mode:0o600});
    const stage=root+"/"+name+".seo-stage";await ftp.uploadFrom(Readable.from(bytes),stage);
    if(sha(await read(ftp,stage))!==sha(bytes))throw Error("SEO_METADATA_STAGE_MISMATCH");
    if(sha(await read(ftp,root+"/"+name)||Buffer.alloc(0))!==sha(before))throw Error("CONCURRENT_SEO_METADATA_CHANGE");
    await ftp.rename(stage,root+"/"+name);
    if(sha(await read(ftp,root+"/"+name))!==sha(bytes))throw Error("SEO_METADATA_READBACK_MISMATCH");
    receipt.push({site:site.site,file:name,sha256:sha(bytes)});
   }
   await put(script.slice(1),javascript,await read(ftp,root+script)||Buffer.alloc(0));
   await put("php/international-seo/render.php",renderer,await read(ftp,root+"/php/international-seo/render.php"));
   await put(configPath,Buffer.from(JSON.stringify(config)),oldConfig);
   for(const name of Object.keys(site.files).filter(x=>x.endsWith(".html"))){
    const old=await read(ftp,root+"/"+name);if(!old)throw Error("SEO_STATIC_ENTRY_MISSING");
    const uri=name==="index.html"?"/":"/"+name.replace(/index\.html$/,"");
    const updated=Buffer.from(renderStatic(old.toString(),file,uri));
    if(old.toString().split(/<\/head>/i)[1]!==updated.toString().split(/<\/head>/i)[1])throw Error("SEO_BODY_CHANGE_REJECTED");
    await put(name,updated,old);
   }
   await fs.writeFile("artifacts/"+site.site+"/public/"+configPath,JSON.stringify(config));
   await fs.writeFile("artifacts/"+site.site+"/public"+script,javascript);
   await fs.writeFile("artifacts/"+site.site+"/public/php/international-seo/render.php",renderer);
   const localIndex="artifacts/"+site.site+"/index.html",index=await fs.readFile(localIndex,"utf8");
   await fs.writeFile(localIndex,renderStatic(index,file,"/"));
   console.log("SEO METADATA FINAL",site.site);
  }
 }finally{ftp.close();await fs.writeFile(out+"/metadata-release.json",JSON.stringify(receipt,null,2));}
}
main().catch(e=>{console.error("SEO_METADATA_REFRESH_FAILED",e.message);process.exitCode=1});
