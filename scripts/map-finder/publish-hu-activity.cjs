"use strict";
const fs=require("node:fs/promises"),{Readable}=require("node:stream"),{execFileSync}=require("node:child_process");
const {connect,read,sha}=require("../daily-tips/remote.cjs");
const root="/szakmester.hu/public_html",out="generated-artifacts/hu-map-activity";
const hash=bytes=>bytes===null?null:sha(bytes);
(async()=>{
 if(!process.argv.includes("--live"))throw Error("Explicit --live required");
 const c=await connect(),plans=[];
 try{
  await fs.mkdir(out,{recursive:true});
  for(const[name,marker]of [["php/hu-public-masters.php","function huPublicPublishedRecords"],["php/public-workers.php","PUBLIC_WORKERS_TEST_MODE"],["php/hu-public-jobs.php","function huPublicJobProjection"]]){
   const file=await read(c,root+"/"+name);if(!file?.toString().includes(marker))throw Error("Current publication dependency missing");
  }
  const beforeIndex=await read(c,root+"/index.html");if(!beforeIndex)throw Error("Live index missing");
  let html=beforeIndex.toString();
  const entries=[...html.matchAll(/<script\b[^>]*type=["']module["'][^>]*src=["']([^"']+)["'][^>]*>/g)];
  if(entries.length!==1)throw Error("Ambiguous module entry");
  const entry=new URL(entries[0][1],"https://www.szakmester.hu/");
  if(!/^\/assets\/[a-zA-Z0-9._-]+\.js$/.test(entry.pathname))throw Error("Unexpected asset path");
  const oldName=entry.pathname.slice(1),oldBundle=await read(c,root+"/"+oldName);
  if(!oldBundle)throw Error("Current entry missing");
  let bundle=oldBundle.toString();
  if(!bundle.includes('"data-hu-map-placeholder"')){
   const old=bundle.match(/^function HungaryMap\([^\n]*\) \{[\s\S]*?^\}/m)?.[0];
   if(!old||!old.includes("openGroup")||!old.includes("home-trade-links"))throw Error("Unexpected old map implementation");
   bundle=bundle.replace(old,'function HungaryMap() {\n  return jsxRuntimeExports.jsx("div", { "data-hu-map-placeholder": true });\n}');
   if((bundle.match(/\bTradeLink\b/g)||[]).length===1)bundle=bundle.replace(/^function TradeLink\([^\n]*\) \{[\s\S]*?^\}\n/m,"");
   if((bundle.match(/\bCOUNTY_PATHS\b/g)||[]).length===1)bundle=bundle.replace(/^const COUNTY_PATHS = \[[\s\S]*?^\];\n/m,"");
  }
  if(bundle.includes('id: "home-trade-links"'))throw Error("Legacy map trade panel remains");
  execFileSync("node",["--input-type=module","--check"],{input:bundle,stdio:["pipe","ignore","pipe"]});
  const bytes=Buffer.from(bundle),nextName=oldName.replace(/(?:\.hu-map-[a-f0-9]{12})?\.js$/,".hu-map-"+sha(bytes).slice(0,12)+".js");
  if(!bytes.equals(oldBundle))plans.push({name:oldName,before:oldBundle,next:bytes});
  const fingerprint=await read(c,root+"/"+nextName);
  if(fingerprint&&!fingerprint.equals(bytes))throw Error("Asset hash collision");
  if(!fingerprint)plans.push({name:nextName,before:null,next:bytes});
  for(const name of ["php/map-activity-core.php","php/map-activity-demos.php","php/map-activity.php","js/map-finder.js"]){
   const before=await read(c,root+"/"+name),next=await fs.readFile("artifacts/szakmester/public/"+name);
   execFileSync(name.endsWith(".php")?"php":"node",[name.endsWith(".php")?"-l":"--check"],{input:next,stdio:["pipe","ignore","pipe"]});
   if(!before||!next.equals(before))plans.push({name,before,next});
  }
  html=html.replaceAll(entry.pathname,"/"+nextName);
  const runtime=plans.find(p=>p.name==="js/map-finder.js")?.next||await read(c,root+"/js/map-finder.js");
  const version=sha(runtime).slice(0,16);
  const loaders=html.match(/<script\b[^>]*data-unified-map-search=["'][^"']*["'][^>]*>[\s\S]*?<\/script>/g)||[];
  if(loaders.length!==1)throw Error("Missing or duplicate map loader");
  html=html.replace(loaders[0],'<script defer data-unified-map-search="'+version+'" data-site="szakmester" data-base="/" src="/js/map-finder.js?v='+version+'"></script>');
  if(!html.includes("map-finder.js?v="+version))throw Error("Map loader version missing");
  if(html!==beforeIndex.toString())plans.push({name:"index.html",before:beforeIndex,next:Buffer.from(html)});
  const formBefore=await read(c,root+"/munka-feladas.php");
  if(!formBefore||!formBefore.toString().includes("</body>"))throw Error("Live job intake shell missing");
  const formLoaders=formBefore.toString().match(/<script\b[^>]*data-unified-map-search=["'][^"']*["'][^>]*>[\s\S]*?<\/script>/g)||[];
  if(formLoaders.length>1)throw Error("Duplicate job intake map loader");
  const formClean=formLoaders.length?formBefore.toString().replace(formLoaders[0],""):formBefore.toString();
  const formNext=Buffer.from(formClean.replace("</body>",'<script defer data-unified-map-search="'+version+'" data-site="szakmester" data-base="/" src="/js/map-finder.js?v='+version+'"></script></body>'));
  if(!formNext.equals(formBefore))plans.push({name:"munka-feladas.php",before:formBefore,next:formNext});
  for(const p of plans){
   if(hash(await read(c,root+"/"+p.name))!==hash(p.before))throw Error("Concurrent live change");
   if(p.before)await fs.writeFile(out+"/"+p.name.replaceAll("/","_")+".before",p.before,{mode:0o600});
  }
  const receipt=[];
  for(const p of plans){
   const stage=root+"/"+p.name+".map-activity-stage";
   try{
    await c.uploadFrom(Readable.from(p.next),stage);
    if(hash(await read(c,stage))!==hash(p.next))throw Error("Stage verification failed");
    if(hash(await read(c,root+"/"+p.name))!==hash(p.before))throw Error("Concurrent target change");
    await c.rename(stage,root+"/"+p.name);
    if(hash(await read(c,root+"/"+p.name))!==hash(p.next))throw Error("Readback failed");
    receipt.push({name:p.name,before:hash(p.before),after:hash(p.next)});
   }finally{await c.remove(stage).catch(()=>{});}
  }
  await fs.writeFile(out+"/release.json",JSON.stringify({at:new Date().toISOString(),files:receipt,scope:"HU county overview/search only; existing public data and all other page content preserved"},null,2));
  console.log("PASS: HU map release/readback verified; "+receipt.length+" files; obsolete map accordion removed from active entry.");
 }finally{c.close();}
})().catch(error=>{console.error("HU map publication stopped: "+(error.message||"unknown error"));process.exitCode=1;});
