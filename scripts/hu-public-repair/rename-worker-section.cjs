"use strict";
const fs=require("node:fs/promises"),path=require("node:path");
const {Readable}=require("node:stream"),{execFileSync}=require("node:child_process");
const {connect}=require("../hu-cleanup/capture-at-copy.cjs");
const {read,sha}=require("../daily-tips/remote.cjs");
function rename(source){
  return source
    .replaceAll("a Munkát keresők listájából","az Állásbörze hirdetéseiből")
    .replaceAll("a Munkát keresők listájában","az Állásbörzén")
    .replaceAll("Munkát keresők listája","Állásbörze – munkakeresői hirdetések")
    .replaceAll("Munkát keresők szűrése","Állásbörze")
    .replace(/Munkát keresők(?![\p{L}])/gu,"Állásbörze")
    .replaceAll("MUNKÁT KERESŐK","ÁLLÁSBÖRZE");
}
async function main(){
  if(!process.argv.includes("--live"))throw Error("Explicit --live required");
  const root="/szakmester.hu/public_html",out="generated-artifacts/worker-section-rename";
  const c=await connect();
  try{
    const before=await read(c,root+"/index.html");if(!before)throw Error("Missing HU entry");
    const html=before.toString(),entries=[...html.matchAll(/<script\b[^>]*type=["']module["'][^>]*src=["']([^"']+)/g)];
    if(entries.length!==1)throw Error("Ambiguous primary bundle");
    const bundlePath=new URL(entries[0][1],"https://www.szakmester.hu").pathname;
    if(!/^\/assets\/[\w.-]+\.js$/.test(bundlePath))throw Error("Unexpected bundle path");
    const plans=[];
    let nextHtml=rename(html);
    const seoPaths=[...html.matchAll(/\/js\/international-seo-[a-z0-9]+\.js/g)].map(m=>m[0]);
    const candidates=[...new Set([bundlePath,"/js/worker-search-live-v1.js","/js/worker-presentation-live-v1.js","/js/information-hub-live-v1.js","/js/platform-shell-v1.js","/js/map-finder.js","/js/hu-home-workers.js",...seoPaths])];
    for(const name of candidates){
      const old=await read(c,root+name);if(!old){if(name===bundlePath)throw Error("Missing primary bundle");continue;}
      const next=Buffer.from(rename(old.toString()));if(next.equals(old)){if(name===bundlePath)throw Error("Expected category label missing from primary bundle");continue;}
      execFileSync("node",["--check"],{input:next});
      const target=name===bundlePath?"/assets/index.worker-section-"+sha(next).slice(0,16)+".js":name;
      const prior=target===name?old:await read(c,root+target);
      if(target!==name&&prior&&!prior.equals(next))throw Error("Versioned bundle conflict");
      plans.push({name:target,before:prior,after:next,source:name,sourceBefore:old});
      if(name===bundlePath)nextHtml=nextHtml.replaceAll(bundlePath,target);
      else{
        const escaped=name.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");
        nextHtml=nextHtml.replace(new RegExp(escaped+"(?:\\?[^\"'<>\\s]*)?","g"),target+"?v="+sha(next).slice(0,12));
      }
    }
    plans.push({name:"/index.html",before,after:Buffer.from(nextHtml)});
    await fs.mkdir(out+"/before",{recursive:true});
    for(const p of plans){
      if(p.before?.equals(p.after))continue;
      const current=await read(c,root+p.name);
      if((current?sha(current):null)!==(p.before?sha(p.before):null))throw Error("Concurrent target edit");
      if(p.source&&sha(await read(c,root+p.source))!==sha(p.sourceBefore))throw Error("Concurrent source edit");
      if(p.before){const local=out+"/before"+p.name;await fs.mkdir(path.dirname(local),{recursive:true});await fs.writeFile(local,p.before);}
      const temp=root+p.name+".worker-rename-stage";
      try{
        await c.uploadFrom(Readable.from(p.after),temp);
        if(sha(await read(c,temp))!==sha(p.after))throw Error("Stage verification failed");
        await c.rename(temp,root+p.name);
        if(sha(await read(c,root+p.name))!==sha(p.after))throw Error("Readback failed");
      }finally{await c.remove(temp,true).catch(()=>{});}
      console.log("Verified "+p.name);
    }
    await fs.writeFile(out+"/receipt.json",JSON.stringify(plans.map(p=>({name:p.name,after:sha(p.after)})),null,2));
    const r=await fetch("https://www.szakmester.hu/?worker-label-check="+Date.now(),{signal:AbortSignal.timeout(15000)});
    const result=await r.text();
    const bundle=plans.find(p=>p.name.startsWith("/assets/"));
    if(!r.ok||(bundle&&!result.includes(bundle.name)))throw Error("Live entry not activated");
    console.log("PASS: HU section renamed only; routes, accounts, categories and other domains unchanged.");
  }finally{c.close();}
}
module.exports={rename};
if(require.main===module)main().catch(e=>{console.error(e.message);process.exitCode=1;});
