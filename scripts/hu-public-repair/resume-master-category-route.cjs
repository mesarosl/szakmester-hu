"use strict";
// Resume the already prepared, validated release with bounded FTPS sessions.
const fs=require("node:fs/promises"),{Readable}=require("node:stream");
const {connect}=require("../hu-cleanup/capture-at-copy.cjs"),{read,sha}=require("../daily-tips/remote.cjs");
const ROOT="/szakmester.hu/public_html",OUT="generated-artifacts/hu-category-rewrite";
async function main(){
 const config=JSON.parse(await fs.readFile(OUT+"/after/php/master-category-route-assets.json","utf8"));
 const previous=JSON.parse(await fs.readFile(OUT+"/receipt.json","utf8"));
 const names=[...new Set(Object.values(config.scripts).map(p=>p.slice(1)))];
 const immutable=names.map(name=>({name}));
 const mutable=["js/master-category-route.js","php/master-category-route-assets.json","szakmesterek.php"].map(name=>({name}));
 for(const entry of [...immutable,...mutable])entry.after=await fs.readFile(OUT+"/after/"+entry.name);
 const check=await connect();
 try{
  const modulePath=new URL(config.original,"https://www.szakmester.hu").pathname;
  if(sha(await read(check,ROOT+modulePath))!==previous.existingLiveBundle)throw Error("Original application changed");
  const ht=await read(check,ROOT+"/.htaccess");
  if(!ht?.includes(Buffer.from(previous.rule)))throw Error("Required exact rewrite changed");
 }finally{check.close();}
 async function publish(entry){
  for(let attempt=0;attempt<2;attempt++){
   const c=await connect();
   try{
    const current=await read(c,ROOT+"/"+entry.name);
    if(current?.equals(entry.after)){console.log("verified",entry.name);return;}
    const permitted=previous.files.find(f=>f.name===entry.name)?.sha256;
    if(current&&sha(current)!==permitted)throw Error("Unreviewed target: "+entry.name);
    const stage=ROOT+"/"+entry.name+".seo-stage";
    await c.uploadFrom(Readable.from(entry.after),stage);
    if(!(await read(c,stage))?.equals(entry.after))throw Error("Stage readback mismatch");
    await c.rename(stage,ROOT+"/"+entry.name);
    console.log("published",entry.name);return;
   }catch(error){if(attempt||/Unreviewed/.test(error.message))throw error;}
   finally{c.close();}
  }
 }
 let cursor=0;
 await Promise.all([0,1,2].map(async()=>{while(cursor<immutable.length)await publish(immutable[cursor++]);}));
 for(const entry of mutable)await publish(entry);
 const result={...previous,files:[...immutable,...mutable].map(e=>({name:e.name,sha256:sha(e.after)})),
  scopedScripts:immutable.length};
 await fs.writeFile(OUT+"/receipt.json",JSON.stringify(result,null,2));
 console.log("Completed verified scoped live search release",immutable.length);
}
main().catch(e=>{console.error("Resume stopped",e.code||e.message);process.exitCode=1;});
