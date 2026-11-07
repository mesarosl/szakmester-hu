"use strict";
// Refresh only the existing clean-finder compatibility map after a main-asset release.
const fs=require("node:fs/promises"),path=require("node:path"),{Readable}=require("node:stream");
const {execFileSync}=require("node:child_process");
const {connect,read,sha}=require("../daily-tips/remote.cjs");
const {rewrite}=require("../hu-cleanup/compile-at-copy.cjs");
const ROOT="/szakmester.hu/public_html/",OUT="generated-artifacts/szakmester-category-full-audit/finder-asset-refresh";
async function main({publish=process.argv.includes("--publish")}={}){
  await fs.mkdir(OUT,{recursive:true});
  const client=await connect();
  try{
    const html=await read(client,ROOT+"index.html"),beforeMap=await read(client,ROOT+"php/master-category-route-assets.json");
    if(!html||!beforeMap)throw Error("Missing live finder inputs");
    const modules=[...html.toString().matchAll(/<script\b[^>]*type=["']module["'][^>]*src=["']([^"']+)["']/gi)];
    if(modules.length!==1)throw Error("Expected one current application module");
    const original=new URL(modules[0][1],"https://www.szakmester.hu").pathname;
    const source=await read(client,ROOT+original.slice(1));
    if(!source)throw Error("Missing current main module");
    const approved=JSON.parse(await fs.readFile("generated-artifacts/szakmester-category-full-audit/fast-data-release/plan.json","utf8"));
    if(!approved.entries.some(e=>"/"+e.name===original&&e.afterHash===sha(source)))throw Error("Main module differs from reviewed release");
    const variantBytes=Buffer.from(rewrite(source.toString()));
    if(!variantBytes.toString().includes("__HU_COPY_LOCATION__"))throw Error("Virtual route compilation absent");
    execFileSync("node",["--check","--input-type=module"],{input:variantBytes});
    const variant="/assets/master-category-route-"+sha(variantBytes).slice(0,16)+".js";
    const config=JSON.parse(beforeMap.toString());
    config.original=original;config.variant=variant;
    config.scripts={...config.scripts,[original]:variant};
    const mapBytes=Buffer.from(JSON.stringify(config));
    const entries=[
      {name:variant.slice(1),before:await read(client,ROOT+variant.slice(1)),after:variantBytes},
      {name:"php/master-category-route-assets.json",before:beforeMap,after:mapBytes},
    ];
    for(const e of entries){
      if(e.name.endsWith(".js")&&e.before&&!e.before.equals(e.after))throw Error("Asset collision");
      await fs.writeFile(OUT+"/after-"+path.basename(e.name),e.after);
      if(e.before)await fs.writeFile(OUT+"/before-"+path.basename(e.name),e.before);
    }
    await fs.writeFile(OUT+"/plan.json",JSON.stringify({original,variant,sourceHash:sha(source),
      files:entries.map(e=>({name:e.name,beforeHash:e.before?sha(e.before):null,afterHash:sha(e.after)}))},null,2));
    if(!publish){console.log("Prepared finder compatibility refresh:",original,"=>",variant);return;}
    if(!(await read(client,ROOT+"index.html")).equals(html))throw Error("Concurrent HTML change");
    for(const e of entries){
      const target=ROOT+e.name,current=await read(client,target);
      if(current?.equals(e.after))continue;
      if((current?sha(current):null)!==(e.before?sha(e.before):null))throw Error("Concurrent target change");
      const stage=target+".finder-stage";
      try{
        await client.uploadFrom(Readable.from(e.after),stage);
        if(!(await read(client,stage))?.equals(e.after))throw Error("Stage mismatch");
        const immediate=await read(client,target);
        if((immediate?sha(immediate):null)!==(e.before?sha(e.before):null))throw Error("Concurrent target change before commit");
        await client.rename(stage,target);
        if(!(await read(client,target))?.equals(e.after))throw Error("Live mismatch");
        console.log("LIVE verified",e.name);
      }finally{await client.remove(stage,true).catch(()=>{});}
    }
    console.log("Current finder asset is mapped; description documents and APIs unchanged.");
  }finally{client.close();}
}
module.exports={main};
if(require.main===module)main().catch(e=>{console.error(e.message);process.exitCode=1;});
