"use strict";
const fs=require("node:fs/promises"),path=require("node:path"),{Readable}=require("node:stream"),{execFileSync}=require("node:child_process");
const {connect,read,sha}=require("../daily-tips/remote.cjs");
const ftp=require("../node_modules/basic-ftp");
const root="/szakmester.hu/public_html/",out="generated-artifacts/hu-compact-tips",local="artifacts/szakmester/public/";
function once(text,from,to){if(text.split(from).length!==2)throw Error("Unknown or repeated patch boundary: "+from.slice(0,60));return text.replace(from,to);}
function galleryPatch(text,replacement){
 const start=text.indexOf("/* HU homepage daily-tips gallery enhancement.");
 if(start<0||text.indexOf("/* HU homepage daily-tips gallery enhancement.",start+1)>=0)throw Error("Ambiguous tips runtime");
 const end=text.indexOf("\n})();",start);if(end<0)throw Error("Missing tips runtime end");
 return text.slice(0,start)+replacement.trimEnd()+text.slice(end+6);
}
async function main(){
 await fs.mkdir(out,{recursive:true});
 const state=await fetch("https://www.szakmester.hu/php/platform-heart.php").then(r=>r.json());
 if(state.state!=="awaiting-approval")throw Error("Active owner reference: use the existing approval flow");
 const c=await connect();c.prepareTransfer=ftp.enterPassiveModeIPv4;
 const updates=[],done=[];
 try{
  const gallery=await fs.readFile(__dirname+"/home-tips.js","utf8");
  const repair=await fs.readFile(local+"js/hu-tips-repair.js","utf8");
  const beforeRepair=await read(c,root+"js/hu-tips-repair.js");
  if(!beforeRepair)throw Error("Missing live repair");
  const helper=repair.slice(repair.indexOf("  // Editorial flags win"),repair.indexOf("\n  function updateHomeTips"));
  let expected=once(beforeRepair.toString(),"  window.HuPublicRepair.openTip = openTip;","  window.HuPublicRepair.openTip = openTip;\n"+helper.trimEnd());
  expected=once(expected,'.sn-excerpt,.sn-note-excerpt','.sn-tip,.sn-excerpt,.sn-note-excerpt');
  expected=once(expected,"publishedHomeTips = publishedTips.slice(0,6);","publishedHomeTips = importantTips(publishedTips).slice(0,6);");
  expected=once(expected,"      updateHomeTips();\n      updateArchiveSearch();","      updateHomeTips();\n      updateArchiveSearch();\n      window.dispatchEvent(new Event(\"hu-tips-feed-ready\"));");
  if(expected!==repair)throw Error("Local repair includes unrelated differences");
  const runtime=await read(c,root+"js/section-review.js");if(!runtime)throw Error("Missing live runtime");
  const afterRuntime=Buffer.from(galleryPatch(runtime.toString(),gallery));
  for(const code of [afterRuntime,Buffer.from(repair)])execFileSync(process.execPath,["--check"],{input:code});
  const version=sha(Buffer.concat([afterRuntime,Buffer.from(repair)])).slice(0,12);
  updates.push({name:"js/section-review.js",before:runtime,after:afterRuntime},{name:"js/hu-tips-repair.js",before:beforeRepair,after:Buffer.from(repair)});
  const refresh=text=>text.replace(/((?:section-review|hu-tips-repair)\.js)\?v=[a-zA-Z0-9_-]+/g,"$1?v="+version);
  for(const name of ["index.html","index.static.html","php/live-catalog-bootstrap.php","php/platform-ad-page-shell.php","php/master-suite-market-view.php","php/daily-tips-store.php"]){
   const before=await read(c,root+name);if(!before)continue;
   const after=Buffer.from(refresh(before.toString()));if(!before.equals(after))updates.push({name,before,after});
  }
  for(const u of updates){
   const backup=out+"/before/"+u.name;await fs.mkdir(path.dirname(backup),{recursive:true});await fs.writeFile(backup,u.before);
   if(u.name.endsWith(".php"))execFileSync("php",["-l"],{input:u.after});
   const current=await read(c,root+u.name);if(!current?.equals(u.before))throw Error("Concurrent change: "+u.name);
   const stage=root+u.name+".compact-tips-stage";
   try{
    await c.uploadFrom(Readable.from(u.after),stage);
    if(!(await read(c,stage))?.equals(u.after))throw Error("Stage readback failed");
    if(!(await read(c,root+u.name))?.equals(u.before))throw Error("Concurrent promotion");
    await c.rename(stage,root+u.name);done.push(u);
    if(!(await read(c,root+u.name))?.equals(u.after))throw Error("Live readback failed");
   }finally{await c.remove(stage,true).catch(()=>{});}
   console.log("LIVE verified",u.name);
  }
  // Preserve other local pending work: replace only this module / cache tokens.
  const localRuntime=await fs.readFile(local+"js/section-review.js","utf8");
  await fs.writeFile(local+"js/section-review.js",galleryPatch(localRuntime,gallery));
  for(const file of ["artifacts/szakmester/index.html","artifacts/szakmester/index.static.html",...updates.filter(u=>u.name.endsWith(".php")).map(u=>local+u.name)]){
   let text;try{text=await fs.readFile(file,"utf8")}catch(e){if(e.code==="ENOENT")continue;throw e}
   await fs.writeFile(file,refresh(text));
  }
  await fs.writeFile(out+"/release.json",JSON.stringify({version,files:updates.map(u=>({name:u.name,before:sha(u.before),after:sha(u.after)}))},null,2));
 }catch(error){
  for(const u of done.reverse())if((await read(c,root+u.name))?.equals(u.after))await c.uploadFrom(Readable.from(u.before),root+u.name);
  throw error;
 }finally{c.close();}
}
module.exports={galleryPatch};
if(require.main===module)main().catch(e=>{console.error(e.message);process.exitCode=1});
