"use strict";
// Targeted HU release. Never replace live knowledge, provider keys, analytics, or the main admin.
const fs=require("node:fs/promises"),path=require("node:path"),{Readable}=require("node:stream"),{execFileSync}=require("node:child_process");
const ftp=require("../node_modules/basic-ftp"),{connect,read,sha}=require("../daily-tips/remote.cjs");
const root="/szakmester.hu/",local="artifacts/szakmester/public/",baseline="/tmp/hu-ai-learning-baseline/";
async function main(){
 const files=["php/ibox-history.php","php/ibox-feedback.php","php/ibox-store.php","admin/ai-history-panel.php",
  "admin/ai-controller.php","admin/ai-panel.php","js/hu-ibox.js"];
 const updates=[];
 for(const name of files){
  let before=null;
  try{before=await fs.readFile(baseline+name.replaceAll("/","--"));}catch(e){if(e.code!=="ENOENT")throw e;}
  updates.push({name,before,after:await fs.readFile(local+name)});
 }
 const wrapper=await fs.readFile(baseline+"php--hu-document-contract.php");
 const old=wrapper.toString(),matches=old.match(/data-hu-ibox-loader src="\/js\/hu-ibox\.js\?v=[^"]+/g);
 if(matches?.length!==1)throw Error("Ambiguous live helper loader");
 const next=old.replace(/(data-hu-ibox-loader src="\/js\/hu-ibox\.js\?v=)[^"]+/g,"$1hu-helper-learning-20261106");
 updates.push({name:"php/hu-document-contract.php",before:wrapper,after:Buffer.from(next)});
 for(const f of updates)if(f.name.endsWith(".php"))execFileSync("php",["-l"],{input:f.after});
 let c;
 const fresh=async()=>{c?.close();c=await connect();c.prepareTransfer=ftp.enterPassiveModeIPv4;};
 const get=async name=>{await fresh();return read(c,name);};
 const backup=root+"private-data/ai-learning-backups/"+new Date().toISOString().replace(/[^0-9]/g,"")+"/";
 try{
  for(const f of updates){
   const b=await get(root+"public_html/"+f.name);
   if(b?.equals(f.after))continue;
   if(f.before?!b?.equals(f.before):b!==null)throw Error("Live baseline changed: "+f.name);
  }
  await c.ensureDir(backup);
  for(const f of updates)if(f.before){
   const name=backup+f.name.replaceAll("/","--");
   await fresh();await c.uploadFrom(Readable.from(f.before),name);
   if(!(await get(name))?.equals(f.before))throw Error("Backup mismatch");
  }
  for(const f of updates){
   const target=root+"public_html/"+f.name,stage=target+".learning-stage.php";
   if((await get(target))?.equals(f.after)){console.log("Already verified",f.name);continue;}
   try{
    await c.uploadFrom(Readable.from(f.after),stage);
    if(!(await get(stage))?.equals(f.after))throw Error("Incomplete staged upload");
    const current=await get(target);
    if(f.before?!current?.equals(f.before):current!==null)throw Error("Concurrent live change");
    await c.rename(stage,target);
    if(!(await get(target))?.equals(f.after))throw Error("Live hash mismatch");
    console.log("Verified",f.name);
   }finally{await c.remove(stage,true).catch(()=>{});}
  }
  const out="generated-artifacts/ibox/learning-release";await fs.mkdir(out,{recursive:true});
  await fs.writeFile(out+"/receipt.json",JSON.stringify({backup,files:updates.map(f=>({name:f.name,sha:sha(f.after)}))},null,2));
 }finally{c?.close();}
}
main().catch(e=>{console.error(e.message);process.exitCode=1;});
