"use strict";
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict"),{Readable}=require("node:stream");
const {connect,read,sha}=require("../daily-tips/remote.cjs");
const root="/szakmester.hu/public_html",out="generated-artifacts/header-layout";
const stamp="hu-layout-20261103";
const jobBlock=/    if \(jobRoute && !document\.querySelector\("\[data-hu-live-job-entry\]"\)\) \{[\s\S]*?    \}\n(?=    if \(jobRoute\) for)/g;
function patchScript(code){
 if(!code.includes("data-hu-live-job-entry"))return code;
 assert.equal([...code.matchAll(jobBlock)].length,1,"Unknown job-entry boundary");
 return code.replace(jobBlock,"");
}
function patchCss(code){
 if(code.includes("header:not(main header):not(article header):not(dialog header)"))return code;
 const old="header { background-color: var(--brand-blue-deep) !important; }";
 assert.equal(code.split(old).length,2,"Ambiguous brand header");
 return code.replace(old,"header:not(main header):not(article header):not(dialog header) { background-color: var(--brand-blue-deep) !important; }");
}
function patchEntry(code){
 const count=code.split("#root header").length-1;
 assert(count===0||count===2,"Unexpected header reservations");
 if(count)code=code.replaceAll("#root header","#root > div > header,#root > header");
 return code.replace(/(brand-compat-v1\.css)(?:\?[^"']*)?(?=["'])/g,"$1?v="+stamp);
}
async function main(){
 const c=await connect(),changes=[];fs.mkdirSync(out,{recursive:true});
 try{
  for(const [name,patch]of [
   ["js/hu-function-repairs-v2.js",patchScript],
   ["css/brand-compat-v1.css",patchCss],
   ["php/hu-route-integrity.php",code=>{
     const old="hu-function-repairs-v2.js?v=hu-live-launch-1";
     if(code.includes("hu-function-repairs-v2.js?v="+stamp))return code;
     assert.equal(code.split(old).length,2,"Unknown function repair loader");
     return code.replace(old,"hu-function-repairs-v2.js?v="+stamp);
   }],
   ["php/hu-category-public.php",code=>{
     if(code.includes("#root > div > header,#root > header"))return code;
     assert.equal(code.split("#root header").length,3,"Unexpected first-paint header reservations");
     return code.replaceAll("#root header","#root > div > header,#root > header");
   }],
   ["index.html",patchEntry]
  ]){
   const before=await read(c,root+"/"+name);assert(before,"Missing "+name);
   const after=Buffer.from(patch(before.toString()));
   if(before.equals(after)){console.log("Already current",name);continue;}
   const backup=out+"/before/"+name;fs.mkdirSync(path.dirname(backup),{recursive:true});fs.writeFileSync(backup,before);
   if(name.endsWith(".php")){
    fs.writeFileSync(out+"/candidate.php",after);require("node:child_process").execFileSync("php",["-l",out+"/candidate.php"]);
   }
   if(name.endsWith(".js"))require("node:child_process").execFileSync("node",["--check"],{input:after});
   assert.equal(sha(await read(c,root+"/"+name)),sha(before),"Concurrent edit: "+name);
   const temp=root+"/"+name+".layout-stage";
   try{
    await c.uploadFrom(Readable.from([after]),temp);assert.equal(sha(await read(c,temp)),sha(after));
    assert.equal(sha(await read(c,root+"/"+name)),sha(before));
    await c.rename(temp,root+"/"+name);assert.equal(sha(await read(c,root+"/"+name)),sha(after));
   }finally{await c.remove(temp,true).catch(()=>{});}
   changes.push({name,before:sha(before),after:sha(after)});
   fs.writeFileSync(out+"/receipt.json",JSON.stringify(changes,null,2));
   console.log("Verified",name);
  }
  const html=await fetch("https://www.szakmester.hu/").then(r=>r.text());
  assert(!html.includes("#root header{"));
  assert(html.includes("brand-compat-v1.css?v="+stamp));
  assert(html.includes("hu-function-repairs-v2.js?v="+stamp));
  const script=await fetch("https://www.szakmester.hu/js/hu-function-repairs-v2.js?v="+stamp).then(r=>r.text());
  assert(!script.includes("Munka feladása – beküldés adminisztrátori ellenőrzésre"));
 }finally{c.close();}
}
module.exports={patchScript,patchCss,patchEntry};
if(require.main===module)main().catch(error=>{console.error(error.message);process.exitCode=1;});
