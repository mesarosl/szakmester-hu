"use strict";
// Targeted HU-only release. Private data/configuration are never downloaded or uploaded.
const fs=require("node:fs/promises"),path=require("node:path"),{Readable}=require("node:stream"),{execFileSync}=require("node:child_process");
const {connect,read,sha}=require("../daily-tips/remote.cjs");
const root="/szakmester.hu/public_html",out="generated-artifacts/community-invitations";
const files=[
 ["php/community-invitations.php","community-invitations.php"],
 ["php/community-suggestions.php","community-suggestions.php"],
 ["admin/community-admin.php","community-admin.php"],
 ["css/community-forms.css","community-forms.css"],
 ["js/community-forms.js","community-forms.js"],
 ["images/szakmester-allaskeresok-kozossege.webp",null],
 ["js/section-review.js",null]
];
(async()=>{
 const entries=[];
 for(const [name,source]of files){
  const after=await fs.readFile(source?path.join(__dirname,source):"artifacts/szakmester/public/"+name);
  if(name.endsWith(".php"))execFileSync("php",["-l"],{input:after});
  if(name.endsWith(".js"))execFileSync("node",["--check"],{input:after});
  entries.push({name,after});
 }
 const version="invite-"+sha(Buffer.concat(entries.map(e=>e.after))).slice(0,12);
 const refresh=text=>text.replace(/((?:community-forms|network-ad-slider|section-review)\.(?:js|css))(?:\?v=[a-zA-Z0-9._-]+)?/g,"$1?v="+version);
 for(const name of ["js/network-ad-slider.js","index.html"]){
  const before=await fs.readFile(out+"/before/"+name);
  entries.push({name,after:Buffer.from(refresh(before.toString()))});
 }
 if(process.argv.includes("--prepare-only")){
  for(const e of entries.filter(e=>e.name!=="index.html")){
   const target="artifacts/szakmester/public/"+e.name;await fs.mkdir(path.dirname(target),{recursive:true});await fs.writeFile(target,e.after);
  }
  const index="artifacts/szakmester/index.html";await fs.writeFile(index,refresh(await fs.readFile(index,"utf8")));
  console.log("Prepared HU invitation assets and loaders.");return;
 }
 if(process.argv.length>2)throw Error("Unknown option");
 const c=await connect();
 try{
  for(const name of ["php/email-registration-mailer.php","php/email-registration-vendor/PHPMailer.php"]){
   if(await read(c,root+"/"+name)===null)throw Error("Missing required live mail dependency");
  }
  for(const e of entries){
   try{e.before=await fs.readFile(out+"/before/"+e.name);}
   catch(error){if(error.code!=="ENOENT")throw error;e.before=null;}
   const live=await read(c,root+"/"+e.name);
   if((live===null)!==(e.before===null)||(live&&sha(live)!==sha(e.before)))throw Error("Concurrent or uninspected live file: "+e.name);
  }
  const receipt=[];
  for(const e of entries){
   if(e.before?.equals(e.after))continue;
   const current=await read(c,root+"/"+e.name);
   if((current===null)!==(e.before===null)||(current&&sha(current)!==sha(e.before)))throw Error("Concurrent live change: "+e.name);
   const stage=root+"/"+e.name+".invitation-stage";
   try{
    await c.uploadFrom(Readable.from(e.after),stage);
    if(sha(await read(c,stage))!==sha(e.after))throw Error("Stage mismatch: "+e.name);
    await c.rename(stage,root+"/"+e.name);
    if(sha(await read(c,root+"/"+e.name))!==sha(e.after))throw Error("Readback mismatch: "+e.name);
   }finally{await c.remove(stage).catch(()=>{});}
   receipt.push({name:e.name,sha:sha(e.after)});
  }
  await fs.mkdir(out,{recursive:true});
  await fs.writeFile(out+"/release.json",JSON.stringify({scope:"HU invitation forms, worker group image, one reference per community card",version,files:receipt},null,2));
  console.log("Published and readback-verified "+receipt.length+" HU files; private data and other countries untouched.");
 }finally{c.close();}
})().catch(error=>{console.error(error.message);process.exitCode=1;});
