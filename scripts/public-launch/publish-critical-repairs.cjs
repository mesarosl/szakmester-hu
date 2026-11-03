"use strict";
const fs=require("node:fs/promises"),path=require("node:path"),{Readable}=require("node:stream"),{execFileSync}=require("node:child_process");
const {connect,read,sha}=require("../daily-tips/remote.cjs");
const {renames,canonicalHtaccess,correctLabels,correctReferences,correctPages}=require("./critical-repair-transform.cjs");
const root="/szakmester.hu/public_html",local="artifacts/szakmester/public",out="generated-artifacts/hu-critical-repair/release";
const loader='/* HU CRITICAL UI REPAIRS */\n(()=>{const s=document.currentScript;if(!s||document.querySelector("[data-hu-critical-ui-loader]"))return;const e=document.createElement("script");e.src=new URL("hu-critical-ui-repairs.js?v=20261102",s.src).href;e.dataset.huCriticalUiLoader="";document.head.append(e);})();\n';
const json=object=>JSON.stringify(object,null,2)+"\n";
function install(text,target){
 if(text.includes("require_once __DIR__+'"))throw Error("Unexpected PHP boundary");
 if(text.includes("hu-document-contract.php"))return text;
 const dependency=target.startsWith("premium-shop/")?"/../php/hu-document-contract.php":"/php/hu-document-contract.php";
 const line="\nrequire_once __DIR__.'"+dependency+"';";
 const strict=/declare\s*\(\s*strict_types\s*=\s*1\s*\)\s*;/;
 if(strict.test(text))return text.replace(strict,match=>match+line);
 if(!text.startsWith("<?php"))throw Error("Unexpected PHP entry boundary");
 return text.replace("<?php","<?php"+line);
}
(async()=>{
 const backup=JSON.parse(await fs.readFile("generated-artifacts/hu-critical-repair/full-backup/manifest.json","utf8"));
 if(!backup.complete||backup.errors.length||backup.links.length||!backup.files.every(f=>f.sha256))throw Error("FULL_VERIFIED_BACKUP_REQUIRED");
 const c=await connect();c.prepareTransfer=require("../node_modules/basic-ftp").enterPassiveModeIPv4;
 const entries=[],labels=[];
 try{
  const categoryBytes=await read(c,root+"/data/categories.json");
  const originalCategories=JSON.parse(categoryBytes),categories=correctLabels(originalCategories,labels);
  if(categories.length!==originalCategories.length||renames.some(r=>!categories.some(x=>x.id===r.id&&x.slug===r.slug&&x.name===r.after)))throw Error("Approved category identities do not match");
  const names=new Map(categories.map(r=>[r.slug,r.name]));
  async function change(name,transform,optional=false){
   const before=await read(c,root+"/"+name);
   if(!before&&optional)return;
   const after=Buffer.from(await transform(before));
   if(before?.equals(after))return;
   entries.push({name,before,after});
  }
  await change("js/hu-critical-ui-repairs.js",()=>fs.readFile(local+"/js/hu-critical-ui-repairs.js"));
  await change("php/hu-document-contract.php",()=>fs.readFile(local+"/php/hu-document-contract.php"));
  await change("data/categories.json",before=>{
   if(!before.equals(categoryBytes))throw Error("Category list changed concurrently");
   return json(categories);
  });
  for(const file of ["admin-data/category-pages.json","data/category-pages.json"])
   await change(file,before=>json(correctPages(JSON.parse(before),names)),file.startsWith("data/"));
  for(const file of ["data/category-catalog.json","data/hu-category-icons.json","data/map-finder-config.json",
   "admin-data/map-finder-config.json","admin-data/subcategories.json","php/international-seo/site.json"])
   await change(file,before=>json(correctReferences(correctLabels(JSON.parse(before)))) ,true);
  for(const file of ["index.php","hirdetes.php","sos-mentoszolgalat.php","premium-shop/index.php"])
   await change(file,before=>{if(!before)throw Error("Missing public entry "+file);return install(before.toString(),file);});
  await change("js/hu-content-completion.js",before=>{
   if(!before)throw Error("Missing current content controller");
   return before.includes("HU CRITICAL UI REPAIRS")?before:loader+before.toString();
  });
  await change("index.html",before=>{
   if(!before?.includes("hu-content-completion.js"))throw Error("Missing existing runtime include");
   return before.toString().replace(/(js\/hu-content-completion\.js)(?:\?[^"'<> ]*)?/g,"$1?v=hu-critical-20261102");
  });
  // Install canonical host last, after all public documents have their corrections.
  await change(".htaccess",before=>{if(!before)throw Error("Missing live routing");return canonicalHtaccess(before.toString());});
  for(const entry of entries){
   if(entry.name.endsWith(".php"))execFileSync("php",["-l"],{input:entry.after,stdio:["pipe","pipe","pipe"]});
   if(entry.name.endsWith(".js"))execFileSync("node",["--check"],{input:entry.after,stdio:["pipe","pipe","pipe"]});
   for(const[folder,bytes]of [["before",entry.before],["after",entry.after]]){
    if(bytes){const target=out+"/"+folder+"/"+entry.name;await fs.mkdir(path.dirname(target),{recursive:true});await fs.writeFile(target,bytes,{mode:0o600});}
   }
  }
  const plan={backupFinished:backup.finished,categoryCount:categories.length,labels,files:entries.map(e=>({name:e.name,beforeSha:e.before?sha(e.before):null,afterSha:sha(e.after)}))};
  await fs.writeFile(out+"/plan.json",json(plan));
  if(!process.argv.includes("--apply")){console.log("Prepared verified-backup repair plan:",entries.length,"files;",labels.length,"approved labels;",categories.length,"categories retained");return;}
  for(const entry of entries){const actual=await read(c,root+"/"+entry.name);if(entry.before?!actual?.equals(entry.before):actual!==null)throw Error("Concurrent live change: "+entry.name);}
  const receipt=[];
  for(const entry of entries){
   const actual=await read(c,root+"/"+entry.name);
   if(entry.before?!actual?.equals(entry.before):actual!==null)throw Error("Concurrent live change: "+entry.name);
   const stage=root+"/"+entry.name+".hu-critical-stage";
   try{
    await c.uploadFrom(Readable.from(entry.after),stage);
    if(!(await read(c,stage))?.equals(entry.after))throw Error("Stage readback mismatch: "+entry.name);
    await c.rename(stage,root+"/"+entry.name);
    if(!(await read(c,root+"/"+entry.name))?.equals(entry.after))throw Error("Published readback mismatch: "+entry.name);
   }finally{await c.remove(stage).catch(()=>{});}
   if(entry.name===".htaccess"){
    const health=await fetch("https://www.szakmester.hu/?canonical_release_check=1",{signal:AbortSignal.timeout(20000)});
    if(health.status>=500){await c.uploadFrom(Readable.from(entry.before),root+"/.htaccess");throw Error("Canonical rules failed health check and were restored");}
   }
   receipt.push({name:entry.name,sha:sha(entry.after)});console.log("LIVE VERIFIED",entry.name);
  }
  await fs.writeFile(out+"/receipt.json",json({...plan,published:new Date().toISOString(),verified:receipt}));
  for(const entry of entries){
   if(["js/hu-content-completion.js","index.html","data/categories.json","data/category-pages.json","data/category-catalog.json","data/hu-category-icons.json","php/international-seo/site.json",".htaccess"].includes(entry.name)){
    await fs.mkdir(path.dirname(local+"/"+entry.name),{recursive:true});await fs.writeFile(local+"/"+entry.name,entry.after);
   }
  }
 }finally{c.close();}
})().catch(error=>{console.error("Critical repair release stopped:",error.code||error.message);process.exitCode=1;});
