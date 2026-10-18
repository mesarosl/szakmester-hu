"use strict";
// HU only: remove just the unrequested market shortcut and renew its loader.
const fs=require("node:fs/promises"),{Readable}=require("node:stream"),{execFileSync}=require("node:child_process");
const{connect,read,sha}=require("../daily-tips/remote.cjs");
const root="/szakmester.hu/public_html",out="generated-artifacts/hu-market-header-fix";
const old=`    if (route() === "/webshop" && !document.querySelector("[data-hu-market-entry]")) {
      const main = document.querySelector("main") || document.getElementById("root");
      if (main) {
        const p = document.createElement("p"); p.dataset.huMarketEntry = ""; p.className = "px-6 py-4";
        const a = document.createElement("a"); a.href = shop; a.textContent = "Az eladási és bérlési kategóriák megnyitása →"; a.className = "font-bold underline";
        p.append(a); main.prepend(p);
      }
    }`;
const replacement=`    // Remove the unrequested shortcut strip, including one left after SPA navigation.
    for (const entry of document.querySelectorAll("[data-hu-market-entry]")) entry.remove();`;
(async()=>{
 if(!process.argv.includes("--live"))throw Error("Explicit --live required");
 const c=await connect(),plans=[];
 try{
  await fs.mkdir(out,{recursive:true});
  for(const name of ["js/hu-function-repairs-v2.js","php/international-seo/render.php","index.html"]){
   const before=await read(c,root+"/"+name);if(!before)throw Error("Required live file missing");
   let next=before.toString();
   if(name.endsWith(".js")){
    if(next.includes(old)){if(next.split(old).length!==2)throw Error("Ambiguous shortcut");next=next.replace(old,replacement);}
    else if(!next.includes(replacement))throw Error("Live shortcut differs; refuse broad replacement");
   }else next=next.replace(/(hu-function-repairs-v2\.js\?v=)[a-zA-Z0-9._-]+/g,"$1hu-no-market-strip-20261018");
   const bytes=Buffer.from(next);
   if(bytes.equals(before))continue;
   const destination=out+"/"+name.replaceAll("/","_")+".before";
   await fs.writeFile(destination,before,{mode:0o600});
   if(name.endsWith(".js"))execFileSync("node",["--check"],{input:next,stdio:["pipe","ignore","pipe"]});
   if(name.endsWith(".php"))execFileSync("php",["-l"],{input:next,stdio:["pipe","ignore","pipe"]});
   plans.push({name,before,next:bytes});
  }
  for(const p of plans)if(sha(await read(c,root+"/"+p.name))!==sha(p.before))throw Error("Concurrent live change");
  const receipt=[];
  for(const p of plans){
   const stage=root+"/"+p.name+".market-header-stage";
   try{
    await c.uploadFrom(Readable.from(p.next),stage);
    if(sha(await read(c,stage))!==sha(p.next))throw Error("Stage mismatch");
    if(sha(await read(c,root+"/"+p.name))!==sha(p.before))throw Error("Concurrent target change");
    await c.rename(stage,root+"/"+p.name);
    if(sha(await read(c,root+"/"+p.name))!==sha(p.next))throw Error("Readback mismatch");
    receipt.push({name:p.name,before:sha(p.before),after:sha(p.next)});
   }finally{await c.remove(stage).catch(()=>{});}
  }
  await fs.writeFile(out+"/release.json",JSON.stringify({at:new Date().toISOString(),files:receipt,
   scope:"HU only; remove unwanted top strip; existing navigation and billing untouched"},null,2));
  console.log("PASS: narrow HU live patch and readback verified; "+receipt.length+" files; no database or account changes.");
 }finally{c.close();}
})().catch(()=>{console.error("Targeted release stopped; private details withheld.");process.exitCode=1;});
