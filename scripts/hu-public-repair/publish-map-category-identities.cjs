"use strict";
const fs=require("node:fs/promises"),path=require("node:path"),{Readable}=require("node:stream");
const {execFileSync}=require("node:child_process");
const {connect,read,sha}=require("../daily-tips/remote.cjs");
const {rewrite}=require("../hu-cleanup/compile-at-copy.cjs");
const ROOT="/szakmester.hu/public_html/",OUT="generated-artifacts/szakmester-category-full-audit/map-identity-release";
async function main(){
  const client=await connect();
  try{
    if(process.argv.includes("--cleanup")){
      const plan=JSON.parse(await fs.readFile(OUT+"/plan.json","utf8"));
      const map=await read(client,ROOT+"php/master-category-route-assets.json"),html=await read(client,ROOT+"index.html");
      if(map.toString().includes(plan.oldVariant)||html.toString().includes(plan.oldVariant))throw Error("Old helper is still referenced");
      const old=await read(client,ROOT+plan.oldVariant.slice(1));
      const backup=await fs.readFile(OUT+"/before-old-variant.js");
      if(old&&!old.equals(backup))throw Error("Old helper changed; refusing removal");
      if(old)await client.remove(ROOT+plan.oldVariant.slice(1));
      console.log("Removed only the verified, unreferenced previous HU map helper.");return;
    }
    await fs.mkdir(OUT,{recursive:true});
    const original="js/map-finder.js",mapName="php/master-category-route-assets.json";
    const before=await read(client,ROOT+original),html=await read(client,ROOT+"index.html"),map=await read(client,ROOT+mapName);
    const expected=execFileSync("git",["show","HEAD:artifacts/szakmester/public/"+original]);
    const after=await fs.readFile("artifacts/szakmester/public/"+original);
    if(!before?.equals(expected))throw Error("Live map helper differs from the reviewed baseline");
    execFileSync("node",["scripts/hu-public-repair/map-category-identity-tests.cjs"],{stdio:"inherit"});
    const compiled=Buffer.from(rewrite(after.toString()));
    for(const bytes of [after,compiled])execFileSync("node",["--check","--input-type=module"],{input:bytes});
    const config=JSON.parse(map.toString()),oldVariant=config.scripts["/"+original];
    if(!oldVariant||!oldVariant.startsWith("/js/map-finder.category-"))throw Error("Unexpected previous helper mapping");
    const variant="/js/map-finder.category-"+sha(compiled).slice(0,12)+".js";
    config.scripts["/"+original]=variant;
    const matches=[...html.toString().matchAll(/\/js\/map-finder\.js(?:\?[^"'<> ]*)?/g)];
    if(matches.length!==1)throw Error("Expected one native map helper reference");
    const nextHtml=Buffer.from(html.toString().replace(matches[0][0],"/"+original+"?v="+sha(after).slice(0,16)));
    const entries=[
      {name:variant.slice(1),before:await read(client,ROOT+variant.slice(1)),after:compiled},
      {name:original,before,after},
      {name:mapName,before:map,after:Buffer.from(JSON.stringify(config))},
      {name:"index.html",before:html,after:nextHtml},
    ];
    await fs.writeFile(OUT+"/before-old-variant.js",await read(client,ROOT+oldVariant.slice(1)));
    for(const e of entries){
      if(e.before)await fs.writeFile(OUT+"/before-"+path.basename(e.name),e.before);
      await fs.writeFile(OUT+"/after-"+path.basename(e.name),e.after);
    }
    await fs.writeFile(OUT+"/plan.json",JSON.stringify({oldVariant,variant,entries:entries.map(e=>({
      name:e.name,beforeHash:e.before?sha(e.before):null,afterHash:sha(e.after)}))},null,2));
    if(!process.argv.includes("--publish")){console.log("Prepared HU map identity repair; no live changes.");return;}
    // Both versions and their map are published before HTML changes its cache key.
    for(const e of entries){
      const target=ROOT+e.name,current=await read(client,target);
      if(current?.equals(e.after))continue;
      if((current?sha(current):null)!==(e.before?sha(e.before):null))throw Error("Concurrent target change: "+e.name);
      const stage=target+".identity-stage";
      try{
        await client.uploadFrom(Readable.from(e.after),stage);
        if(!(await read(client,stage))?.equals(e.after))throw Error("Stage mismatch");
        const immediate=await read(client,target);
        if((immediate?sha(immediate):null)!==(e.before?sha(e.before):null))throw Error("Target changed before commit");
        await client.rename(stage,target);
        if(!(await read(client,target))?.equals(e.after))throw Error("Live readback mismatch");
        console.log("LIVE verified",e.name);
      }finally{await client.remove(stage,true).catch(()=>{});}
    }
  }finally{client.close();}
}
main().catch(e=>{console.error(e.message);process.exitCode=1;});
