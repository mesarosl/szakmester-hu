"use strict";
const fs=require("node:fs/promises"),path=require("node:path"),{Readable}=require("node:stream"),{execFileSync}=require("node:child_process");
const {connect,read,sha}=require("../daily-tips/remote.cjs");
const root="/szakmester.hu/public_html",out="generated-artifacts/hu-live-catalog";
const files=["php/catalog-counts-core.php","php/live-catalog-bootstrap.php","js/live-catalog-counts.js","php/public-catalog-summary.php","php/public-stats.php","js/hu-audit-fixes.js"];
(async()=>{
 const runtime=await fs.readFile("artifacts/szakmester/public/js/live-catalog-counts.js");
 const version="catalog-"+sha(runtime).slice(0,12),c=await connect(),entries=[];
 try{
  for(const name of [...files,"index.html","index.php"]){
   const before=await read(c,root+"/"+name);
   let after;
   if(name==="index.html"){
    if(!before)throw Error("Missing live HTML");
    let text=before.toString();
    if(text.includes("live-catalog-counts.js"))text=text.replace(/live-catalog-counts\.js(?:\?[^"'<> ]*)?/g,"live-catalog-counts.js?v="+version);
    else{
     const end=text.indexOf("</head>");if(end<0)throw Error("Missing HTML head boundary");
     text=text.slice(0,end)+'<script defer src="/js/live-catalog-counts.js?v='+version+'"></script>\n'+text.slice(end);
    }
    after=Buffer.from(text);
   }else if(name==="index.php"){
    if(!before)throw Error("Missing PHP entry point");
    let text=before.toString();
    if(!text.includes("require_once __DIR__.'/php/live-catalog-bootstrap.php';")){
     const opening=text.match(/^<\?php\s*(?:declare\s*\(\s*strict_types\s*=\s*1\s*\)\s*;\s*)?/);
     if(!opening)throw Error("Unrecognized PHP opening");
     text=text.slice(0,opening[0].length)+"require_once __DIR__.'/php/live-catalog-bootstrap.php';\n"+text.slice(opening[0].length);
    }
    after=Buffer.from(text);
   }else{
    after=await fs.readFile("artifacts/szakmester/public/"+name);
    if(name==="php/live-catalog-bootstrap.php")after=Buffer.from(after.toString().replace("catalog-live-1",version));
    // Existing endpoints must still match the inspected catalogue/export contract.
    if(name==="php/public-stats.php"&&before&&!before.toString().includes("data/stats.json"))throw Error("Unexpected live stats endpoint");
    if(name==="php/public-catalog-summary.php"&&before&&!before.toString().includes("categories.json")&&!before.toString().includes("catalog-counts-core.php"))throw Error("Unexpected live summary endpoint");
   }
   if(name.endsWith(".php"))execFileSync("php",["-l"],{input:after,stdio:["pipe","pipe","pipe"]});
   if(name.endsWith(".js"))execFileSync("node",["--check"],{input:after,stdio:["pipe","pipe","pipe"]});
   for(const [part,bytes]of [["before",before],["after",after]])if(bytes){const target=out+"/"+part+"/"+name;await fs.mkdir(path.dirname(target),{recursive:true});await fs.writeFile(target,bytes);}
   entries.push({name,before,after});
  }
  for(const e of entries){
   const current=await read(c,root+"/"+e.name);
   if((current===null)!==(e.before===null)||(current&&!current.equals(e.before)))throw Error("Concurrent live change: "+e.name);
  }
  for(const e of entries){
   const current=await read(c,root+"/"+e.name);
   if((current===null)!==(e.before===null)||(current&&!current.equals(e.before)))throw Error("Concurrent live change: "+e.name);
   const stage=root+"/"+e.name+".catalog-stage";
   try{
    await c.uploadFrom(Readable.from(e.after),stage);
    if(!(await read(c,stage))?.equals(e.after))throw Error("Staging mismatch: "+e.name);
    await c.rename(stage,root+"/"+e.name);
    if(!(await read(c,root+"/"+e.name))?.equals(e.after))throw Error("Readback mismatch: "+e.name);
   }finally{await c.remove(stage).catch(()=>{});}
  }
  await fs.writeFile(out+"/release.json",JSON.stringify({version,files:entries.map(e=>({name:e.name,sha:sha(e.after)}))},null,2));
  console.log("Published and readback-verified "+entries.length+" HU counter files; managed catalogue, profile, job and private data unchanged.");
 }finally{c.close();}
})().catch(e=>{console.error(e.message);process.exitCode=1;});
