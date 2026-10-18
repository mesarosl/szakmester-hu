"use strict";
// HU only; source files are updated, protected suggestion data is never uploaded.
const fs=require("node:fs/promises"),path=require("node:path"),{Readable}=require("node:stream"),{execFileSync}=require("node:child_process");
const {connect,read,sha}=require("../daily-tips/remote.cjs");
const root="/szakmester.hu/public_html",out="generated-artifacts/community-worker";
const sources=[
 ["php/community-store.php","community-store.php"],
 ["php/community-suggestions.php","community-suggestions.php"],
 ["admin/community-admin.php","community-admin.php"],
 ["css/community-forms.css","community-forms.css"],
 ["js/community-forms.js","community-forms.js"]
];
(async()=>{
 const entries=[];
 for(const [name,source]of sources){
  const bytes=await fs.readFile(path.join(__dirname,source));
  if(name.endsWith(".php"))execFileSync("php",["-l"],{input:bytes});
  if(name.endsWith(".js"))execFileSync("node",["--check"],{input:bytes});
  entries.push({name,after:bytes});
 }
 const version="worker-"+sha(Buffer.concat(entries.map(e=>e.after))).slice(0,12);
 const refresh=text=>text.replace(/((?:community-forms|network-ad-slider)\.(?:js|css))(?:\?v=[a-zA-Z0-9._-]+)?/g,"$1?v="+version);
 let previous=[];
 try{previous=JSON.parse(await fs.readFile(out+"/release.json","utf8")).files;}
 catch(error){if(error.code!=="ENOENT")throw error;}
 const c=await connect();
 try{
  for(const e of entries){
   e.before=await read(c,root+"/"+e.name);
   if(!e.before)throw Error("Missing live component "+e.name);
   const baseline=await fs.readFile(out+"/before/"+e.name);
   if(!e.before.equals(baseline)&&!e.before.equals(e.after)&&!previous.some(p=>p.name===e.name&&p.sha===sha(e.before)))throw Error("Live source changed since inspection: "+e.name);
  }
  for(const name of ["js/network-ad-slider.js","index.html"]){
   const before=await read(c,root+"/"+name);if(!before)throw Error("Missing live loader "+name);
   let text=before.toString();
   if(name.endsWith(".js"))text=text.replace('document.querySelector("script[data-community-forms]")',`document.querySelector("script[data-community-forms],script[src*='community-forms.js']")`);
   const after=Buffer.from(refresh(text));
   if(name.endsWith(".js"))execFileSync("node",["--check"],{input:after});
   entries.push({name,before,after});
  }
  const receipt=[];
  for(const e of entries){
   if(e.before.equals(e.after))continue;
   if(sha(await read(c,root+"/"+e.name))!==sha(e.before))throw Error("Concurrent live change: "+e.name);
   const stage=root+"/"+e.name+".community-stage";
   try{
    await c.uploadFrom(Readable.from(e.after),stage);
    if(sha(await read(c,stage))!==sha(e.after))throw Error("Stage verification: "+e.name);
    await c.rename(stage,root+"/"+e.name);
    if(sha(await read(c,root+"/"+e.name))!==sha(e.after))throw Error("Readback: "+e.name);
   }finally{await c.remove(stage).catch(()=>{});}
   receipt.push({name:e.name,sha:sha(e.after)});
  }
  for(const e of entries.filter(e=>e.name!=="index.html")){
   const target="artifacts/szakmester/public/"+e.name;
   await fs.mkdir(path.dirname(target),{recursive:true});await fs.writeFile(target,e.after);
  }
  const localIndex="artifacts/szakmester/index.html";
  await fs.writeFile(localIndex,refresh(await fs.readFile(localIndex,"utf8")));
  await fs.writeFile(out+"/release.json",JSON.stringify({scope:"szakmester.hu community worker card only",version,files:receipt},null,2));
  console.log("PASS: HU worker card, private submission/admin handling and cache versions published; "+receipt.length+" files verified; no stored suggestions or other sites changed.");
 }finally{c.close();}
})().catch(error=>{console.error(error.message);process.exitCode=1;});
