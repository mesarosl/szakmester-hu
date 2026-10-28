"use strict";
const ts=require("typescript"),fs=require("node:fs/promises"),{Readable}=require("node:stream"),{execFileSync}=require("node:child_process");
const {connect}=require("../hu-cleanup/capture-at-copy.cjs"),{read,sha}=require("../daily-tips/remote.cjs");
const {publishBundleTransform}=require("../hu-public-repair/publish-footer-category-label.cjs");
function removePanel(source){
 const ast=ts.createSourceFile("current-live.js",source,ts.ScriptTarget.Latest,true,ts.ScriptKind.JS),matches=[];
 function visit(n){
  if(ts.isObjectLiteralExpression(n)&&n.properties.some(p=>p.initializer&&ts.isStringLiteral(p.initializer)&&((p.name?.text==="id"&&p.initializer.text==="job-search-filters")||(p.name?.text==="className"&&p.initializer.text==="job-search__panel")))){
   const call=n.parent;
   if(!ts.isCallExpression(call)||call.arguments[0]?.text!=="section")throw Error("Unexpected search panel boundary");
   matches.push(call);
  }
  ts.forEachChild(n,visit);
 }
 visit(ast);
 if(matches.length!==1)throw Error("Expected exactly one redundant job search panel");
 const node=matches[0];
 return source.slice(0,node.getStart(ast))+"null"+source.slice(node.end);
}
function patchUi(source){
 const block='    const mapFilters = document.querySelector("[data-hu-map-activity] .nmf-form");\n    if (isJobRoute() && mapFilters && !document.querySelector(".job-search__panel#job-search-filters")) mapFilters.id = "job-search-filters";\n';
 const anchor="  function positionResults(main) {\n";
 if(source.includes(anchor+block))return source;
 source=source.replace(block,"");
 if(source.split(anchor).length!==2)throw Error("Unexpected job UI scan boundary");
 return source.replace(anchor,anchor+block);
}
async function main(){
 if(!process.argv.includes("--live"))throw Error("Explicit --live required");
 const root="/szakmester.hu/public_html",name="/js/hu-job-board-ui.js",c=await connect();
 let version,fallbackVersion;
 try{
  const before=await read(c,root+name);if(!before)throw Error("Missing public job renderer");
  const after=Buffer.from(patchUi(before.toString()));execFileSync("node",["--check"],{input:after});
  version=sha(after).slice(0,12);
  if(!after.equals(before)){
   const backup="generated-artifacts/job-map-search-only";await fs.mkdir(backup,{recursive:true});await fs.writeFile(backup+"/job-ui.before.js",before);
   const temp=root+name+".map-search-stage";
   try{
    if(sha(await read(c,root+name))!==sha(before))throw Error("Concurrent job renderer change");
    await c.uploadFrom(Readable.from(after),temp);
    if(sha(await read(c,temp))!==sha(after))throw Error("Job renderer stage mismatch");
    await c.rename(temp,root+name);
    if(sha(await read(c,root+name))!==sha(after))throw Error("Job renderer readback mismatch");
   }finally{await c.remove(temp,true).catch(()=>{});}
  }
  const fallbackName="/js/job-search-live-v1.js",fallbackBefore=await read(c,root+fallbackName);
  if(!fallbackBefore)throw Error("Missing legacy job fallback");
  const fallback=fallbackBefore.toString(),old='if (path() !== route || document.querySelector(".job-search__panel")) return;';
  const next='if (path() !== route || document.querySelector("main.job-search") || document.querySelector(".job-search__panel")) return;';
  if(!fallback.includes(old)&&!fallback.includes(next))throw Error("Unexpected job fallback guard");
  const fallbackAfter=Buffer.from(fallback.replace(old,next));execFileSync("node",["--check"],{input:fallbackAfter});
  fallbackVersion=sha(fallbackAfter).slice(0,12);
  if(!fallbackAfter.equals(fallbackBefore)){
   await fs.mkdir("generated-artifacts/job-map-search-only",{recursive:true});
   await fs.writeFile("generated-artifacts/job-map-search-only/fallback.before.js",fallbackBefore);
   const temp=root+fallbackName+".map-search-stage";
   try{
    if(sha(await read(c,root+fallbackName))!==sha(fallbackBefore))throw Error("Concurrent fallback edit");
    await c.uploadFrom(Readable.from(fallbackAfter),temp);
    if(sha(await read(c,temp))!==sha(fallbackAfter))throw Error("Fallback staging mismatch");
    await c.rename(temp,root+fallbackName);
    if(sha(await read(c,root+fallbackName))!==sha(fallbackAfter))throw Error("Fallback readback mismatch");
   }finally{await c.remove(temp,true).catch(()=>{});}
  }
 }finally{c.close();}
 await publishBundleTransform({
  connectClient:connect,assetTag:"job-map-search-only",transformBundle:process.argv.includes("--anchor-only")?source=>{
   if(source.includes('className: "job-search__panel"'))throw Error("Panel still present during anchor update");
   return source;
  }:removePanel,
  transformEntry:html=>{
   const rx=/\/js\/hu-job-board-ui\.js(?:\?[^"'<>\\\s]*)?/g;
   if(!rx.test(html))throw Error("Job renderer loader missing");
   return html.replace(rx,"/js/hu-job-board-ui.js?v="+version).replace(/\/js\/job-search-live-v1\.js(?:\?[^"'<>\\\s]*)?/g,"/js/job-search-live-v1.js?v="+fallbackVersion);
  },
 });
}
module.exports={removePanel,patchUi};
if(require.main===module)main().catch(e=>{console.error(e.message);process.exitCode=1;});
