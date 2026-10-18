"use strict";
const fs=require("node:fs/promises"),{Readable}=require("node:stream"),{execFileSync}=require("node:child_process");
const{connect,read,sha}=require("../daily-tips/remote.cjs");
const root="/szakmester.hu/public_html",out="generated-artifacts/hu-active-navigation";
(async()=>{
 if(!process.argv.includes("--live"))throw Error("Explicit --live required");
 const source=await fs.readFile("artifacts/szakmester/public/js/platform-shell-v1.js","utf8");
 const marker="/* HU active navigation:",start=source.indexOf(marker),end=source.indexOf("\n})();",start);
 if(start<0||end<start)throw Error("Navigation controller missing");
 const controller=source.slice(start,end+6);
 const c=await connect(),plans=[];
 try{
  await fs.mkdir(out,{recursive:true});
  for(const name of ["js/platform-shell-v1.js","index.html"]){
   const before=await read(c,root+"/"+name);if(!before)throw Error("Required live file missing");
   let text=before.toString();
   if(name.endsWith(".js")){
    const a=text.indexOf(marker);
    if(a>=0){const b=text.indexOf("\n})();",a);if(b<a)throw Error("Invalid existing controller");text=text.slice(0,a)+controller+text.slice(b+6);}
    else text=controller+"\n"+text;
    execFileSync("node",["--check"],{input:text,stdio:["pipe","ignore","pipe"]});
   }else{
    text=text.replace(/platform-shell-v1\.js\?v=[a-zA-Z0-9._-]+/g,"platform-shell-v1.js?v=hu-active-nav-footer-20261018");
    if(!text.includes("platform-shell-v1.js?v=hu-active-nav-footer-20261018"))throw Error("Live shell loader missing");
   }
   const next=Buffer.from(text);if(next.equals(before))continue;
   await fs.writeFile(out+"/"+name.replaceAll("/","_")+".before",before,{mode:0o600});
   plans.push({name,before,next});
  }
  for(const p of plans)if(sha(await read(c,root+"/"+p.name))!==sha(p.before))throw Error("Concurrent live change");
  const receipt=[];
  for(const p of plans){
   const stage=root+"/"+p.name+".navigation-stage";
   try{
    await c.uploadFrom(Readable.from(p.next),stage);
    if(sha(await read(c,stage))!==sha(p.next))throw Error("Stage mismatch");
    if(sha(await read(c,root+"/"+p.name))!==sha(p.before))throw Error("Concurrent target change");
    await c.rename(stage,root+"/"+p.name);
    if(sha(await read(c,root+"/"+p.name))!==sha(p.next))throw Error("Readback mismatch");
    receipt.push({name:p.name,before:sha(p.before),after:sha(p.next)});
   }finally{await c.remove(stage).catch(()=>{});}
  }
  await fs.writeFile(out+"/release.json",JSON.stringify({at:new Date().toISOString(),files:receipt,scope:"HU menu colours only; existing live shell preserved; no accounts, data or mail"},null,2));
  console.log("PASS: HU navigation live patch and cache reference verified; "+receipt.length+" files.");
 }finally{c.close();}
})().catch(()=>{console.error("Targeted navigation release stopped; private details withheld.");process.exitCode=1;});
