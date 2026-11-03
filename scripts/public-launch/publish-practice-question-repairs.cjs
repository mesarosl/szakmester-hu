"use strict";
// Only reviewed Hungarian quiz banks, renderer, stylesheet and their two existing entry references.
const fs=require("node:fs/promises"),path=require("node:path"),{Readable}=require("node:stream");
const {connect,read,sha}=require("../daily-tips/remote.cjs");
const root="/szakmester.hu/public_html",local="artifacts/szakmester/public";
const output="generated-artifacts/hu-practice-test-repair/release",audit="generated-artifacts/hu-practice-test-audit/live";
const entries=["index.html","munkat-keresok/index.html"];
const protectedNames=["job-seeker-tests/manifest.json","js/job-seeker-tests-engine-v1.js","php/worker-quiz-core.php",".htaccess"];
function updateEntry(before){
 let text=before.toString();
 for(const asset of ["css/job-seeker-tests-v1.css","js/job-seeker-tests-ui-v1.js"]){
  const escaped=asset.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");
  const regex=new RegExp(escaped+"(?:\\?[^\"'<>\\s]*)?","g");
  const matches=text.match(regex);if(matches?.length!==1)throw Error("Entry quiz boundary mismatch");
  text=text.replace(regex,asset+"?v=quiz-editorial-20261102");
 }
 return Buffer.from(text);
}
(async()=>{
 const mode=process.argv[2];if(!["capture","publish","resume"].includes(mode))throw Error("Expected capture, publish or resume");
 const manifest=JSON.parse(await fs.readFile(local+"/job-seeker-tests/manifest.json","utf8"));
 if(manifest.questionCount!==35||manifest.secondsPerQuestion!==18||manifest.categories.length!==20)throw Error("Quiz contract changed");
 const assets=manifest.categories.map(c=>c.file).concat(["js/job-seeker-tests-ui-v1.js","css/job-seeker-tests-v1.css"]);
 if(assets.some(p=>!/^job-seeker-tests\/[a-z]+-levels-v2\.json$|^(?:js|css)\/job-seeker-tests-(?:ui-)?v1\.(?:js|css)$/.test(p)))throw Error("Asset allowlist rejected");
 const c=await connect();c.prepareTransfer=require("../node_modules/basic-ftp").enterPassiveModeIPv4;
 try{
  if(mode==="capture"){
   if(await fs.stat(output+"/baseline.json").catch(()=>null))throw Error("Existing baseline must not be overwritten");
   await fs.mkdir(output+"/before",{recursive:true});
   const records={};
   for(const name of [...assets,...entries,...protectedNames]){
    const bytes=await read(c,root+"/"+name);
    if(!bytes){if(entries.includes(name)&&name!=="index.html"){records[name]={absent:true};continue;}throw Error("Missing required public file: "+name);}
    if(assets.includes(name)){
     const expected=await fs.readFile(audit+"/"+path.basename(name));
     if(!bytes.equals(expected))throw Error("Live quiz drift since audit: "+name);
    }
    records[name]={sha256:sha(bytes)};
    if(!protectedNames.includes(name)){
     await fs.mkdir(path.dirname(output+"/before/"+name),{recursive:true});
     await fs.writeFile(output+"/before/"+name,bytes);
    }
   }
   await fs.writeFile(output+"/baseline.json",JSON.stringify(records,null,2));
   console.log(JSON.stringify({captured:Object.keys(records).length,noLiveWrites:true}));return;
  }
  const records=JSON.parse(await fs.readFile(output+"/baseline.json","utf8")),updates=[];
  for(const name of assets){
   const before=await fs.readFile(output+"/before/"+name),after=await fs.readFile(local+"/"+name);
   if(!before.equals(after))updates.push({name,before,after});
  }
  for(const name of entries)if(!records[name].absent){
   const before=await fs.readFile(output+"/before/"+name),after=updateEntry(before);
   if(!before.equals(after))updates.push({name,before,after});
  }
  const approved=new Map(updates.map(e=>[e.name,e]));
  const payload=updates.map(e=>({name:e.name,before:sha(e.before),after:sha(e.after)}));
  const recorded=await fs.readFile(output+"/payload.json","utf8").catch(()=>null);
  if(recorded&&JSON.stringify(JSON.parse(recorded))!==JSON.stringify(payload))throw Error("Approved release payload changed");
  if(!recorded)await fs.writeFile(output+"/payload.json",JSON.stringify(payload,null,2));
  for(const [name,record]of Object.entries(records)){
   const bytes=await read(c,root+"/"+name);
   const completed=mode==="resume"&&approved.has(name)&&bytes?.equals(approved.get(name).after);
   if(!completed&&(record.absent?bytes!==null:!bytes||sha(bytes)!==record.sha256))throw Error("Concurrent live change: "+name);
  }
  const staged=[],promoted=[];
  try{
   for(const entry of updates){
    const stage=root+"/"+entry.name+".quiz-editorial-stage";
    staged.push(stage);
    if(mode==="resume"&&(await read(c,root+"/"+entry.name))?.equals(entry.after))continue;
    const existingStage=await read(c,stage);
    if(existingStage&&!existingStage.equals(entry.after))throw Error("Unrecognized staging payload: "+entry.name);
    if(!existingStage)await c.uploadFrom(Readable.from(entry.after),stage);
    if(!(await read(c,stage))?.equals(entry.after))throw Error("Stage verification failed: "+entry.name);
   }
   for(const entry of updates){
    const current=await read(c,root+"/"+entry.name);
    if(mode==="resume"&&current?.equals(entry.after)){console.log("ALREADY VERIFIED",entry.name);continue;}
    if(!current?.equals(entry.before))throw Error("Concurrent target change: "+entry.name);
    await c.rename(root+"/"+entry.name+".quiz-editorial-stage",root+"/"+entry.name);promoted.push(entry);
    if(!(await read(c,root+"/"+entry.name))?.equals(entry.after))throw Error("Published readback failed: "+entry.name);
    console.log("LIVE VERIFIED",entry.name);
   }
   for(const name of protectedNames){
    const bytes=await read(c,root+"/"+name);if(!bytes||sha(bytes)!==records[name].sha256)throw Error("Protected public contract changed: "+name);
   }
   await fs.writeFile(output+"/receipt.json",JSON.stringify({releasedAt:new Date().toISOString(),files:updates.map(e=>({name:e.name,sha256:sha(e.after)})),engineUnchanged:true,privateDataWritten:false,questionCount:35,secondsPerQuestion:18},null,2));
  }catch(error){
   const recovery=[];
   for(const entry of promoted.reverse()){
    try{
     const current=await read(c,root+"/"+entry.name);
     if(current?.equals(entry.before))continue;
     if(!current?.equals(entry.after))throw Error("External target change");
     await c.uploadFrom(Readable.from(entry.before),root+"/"+entry.name+".quiz-editorial-restore");
     if(!(await read(c,root+"/"+entry.name+".quiz-editorial-restore"))?.equals(entry.before))throw Error("Recovery verification failed");
     await c.rename(root+"/"+entry.name+".quiz-editorial-restore",root+"/"+entry.name);
     recovery.push({name:entry.name,restored:true});
    }catch{recovery.push({name:entry.name,restored:false});}
   }
   await fs.writeFile(output+"/recovery.json",JSON.stringify(recovery,null,2));throw error;
  }finally{for(const file of staged)await c.remove(file).catch(()=>{});}
  console.log(JSON.stringify({published:updates.length,protectedChecks:protectedNames.length}));
 }finally{c.close();}
})().catch(e=>{console.error("Quiz release:",e.code||e.message);process.exitCode=1;});
