"use strict";
const fs=require("node:fs/promises"),path=require("node:path"),{Readable}=require("node:stream"),{spawnSync}=require("node:child_process");
const {connect}=require("../hu-cleanup/capture-at-copy.cjs"),{read,sha}=require("../daily-tips/remote.cjs");
const ROOT="/szakmester.hu/public_html",OUT="generated-artifacts/hu-owner-requested-seo";
async function main(){
 const names=["js/owner-requested-seo.js","php/owner-requested-seo.php","js/master-category-route.js","szakmesterek.php","index.php"];
 const entries=[];
 for(const name of names){
  const c=await connect();let before;
  try{before=await read(c,ROOT+"/"+name);}finally{c.close();}
  let after=await fs.readFile("artifacts/szakmester/public/"+name);
  if(name==="index.php"){
   if(!before?.toString().startsWith("<?php"))throw Error("Unexpected live PHP entry");
   const text=before.toString(),line="require_once __DIR__.'/php/owner-requested-seo.php';";
   after=Buffer.from(text.includes(line)?text:text.replace("<?php","<?php\n"+line));
  }
  for(const [folder,bytes]of [["before",before],["after",after]]){
   if(!bytes)continue;const file=OUT+"/"+folder+"/"+name;await fs.mkdir(path.dirname(file),{recursive:true});
   if(folder==="before"){try{await fs.writeFile(file,bytes,{flag:"wx"});}catch(e){if(e.code!=="EEXIST")throw e;}}
   else await fs.writeFile(file,bytes);
  }
  const validation=spawnSync(name.endsWith(".php")?"php":"node",name.endsWith(".php")?["-l"]:["--check"],{input:after,encoding:"utf8"});
  if(validation.status)throw Error("Syntax check failed: "+name+" "+validation.stderr);
  entries.push({name,before,after});
 }
 const checks=["/","/kontakt","/arjegyzek","/szakmesterek/asztalos","/szakmesterek/villanyszerelo"];
 const baseline=await Promise.all(checks.map(async url=>{
  const response=await fetch("https://www.szakmester.hu"+url),html=await response.text();
  return {url,status:response.status,title:html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1]};
 }));
 await fs.writeFile(OUT+"/http-before.json",JSON.stringify(baseline,null,2));
 if(process.argv.includes("--prepare-only")){console.log("Prepared exact owner SEO text; no live writes");return;}
 for(const entry of entries){
  const c=await connect();try{
   const target=ROOT+"/"+entry.name,current=await read(c,target);
   if((current?sha(current):null)!==(entry.before?sha(entry.before):null))throw Error("Concurrent change: "+entry.name);
   if(current?.equals(entry.after))continue;
   const stage=target+".owner-seo-stage";
   await c.uploadFrom(Readable.from(entry.after),stage);
   if(!(await read(c,stage))?.equals(entry.after))throw Error("Stage readback mismatch");
   await c.rename(stage,target);
   if(!(await read(c,target))?.equals(entry.after))throw Error("Published readback mismatch");
   console.log("Verified live update",entry.name);
  }finally{c.close();}
 }
 await fs.writeFile(OUT+"/receipt.json",JSON.stringify({scope:"HU home/search metadata text only",files:entries.map(e=>({name:e.name,before:e.before?sha(e.before):null,after:sha(e.after)}))},null,2));
 // Keep the existing clean-route release receipt consistent with its maintained entry files.
 const file="generated-artifacts/hu-category-rewrite/receipt.json";
 try{
  const receipt=JSON.parse(await fs.readFile(file,"utf8"));
  for(const entry of entries){const stored=receipt.files.find(f=>f.name===entry.name);if(stored){stored.sha256=sha(entry.after);await fs.writeFile("generated-artifacts/hu-category-rewrite/after/"+entry.name,entry.after);}}
  await fs.writeFile(file,JSON.stringify(receipt,null,2));
 }catch(e){if(e.code!=="ENOENT")throw e;}
}
main().catch(e=>{console.error("Owner SEO release stopped:",e.code||e.message);process.exitCode=1;});
