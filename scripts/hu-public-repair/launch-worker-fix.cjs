const fs=require("node:fs/promises"),path=require("node:path"),{Readable}=require("node:stream"),{execFileSync}=require("node:child_process");
const {connect,read,sha}=require("../daily-tips/remote.cjs");
const out="generated-artifacts/hu-live-launch",root="/szakmester.hu/public_html",local="artifacts/szakmester/public";
(async()=>{const c=await connect();try{
 const previous=JSON.parse(await fs.readFile(out+"/fix-release.json","utf8")),files=[],receipt=[];
 for(const name of ["php/hu-live-launch.php","php/hu-worker-identity.php","js/hu-worker-submission.js","registration.php"]){
  const old=await read(c,root+"/"+name),source=await fs.readFile(local+"/"+name,"utf8");let text=source;
  if(name==="php/hu-live-launch.php"&&sha(old)!==previous.files.find(f=>f.name===name)?.after)throw Error("Launch policy changed");
  if(["php/hu-worker-identity.php","js/hu-worker-submission.js"].includes(name)&&old)throw Error("New file already exists");
  if(name==="registration.php"){
   const marker='<button id="registration-logout" type="button">';
   const start="<?php if($context['country']==='hu'&&$role==='worker'): ?>";
   if(!old||!old.toString().includes(marker)||old.toString().includes('hu-worker-submit-title'))throw Error("Unexpected registration baseline");
   text=old.toString().replace(marker,source.slice(source.indexOf(start),source.indexOf(marker))+marker);
  }
  const bytes=Buffer.from(text);
  execFileSync(name.endsWith(".php")?"php":"node",name.endsWith(".php")?["-l"]:["--check"],{input:bytes});
  await fs.mkdir(path.dirname(out+"/worker-baseline/"+name),{recursive:true});
  if(old)await fs.writeFile(out+"/worker-baseline/"+name,old);
  files.push({name,before:old?sha(old):null,after:sha(bytes),bytes});
 }
 for(const file of files){
  const current=await read(c,root+"/"+file.name);
  if((current?sha(current):null)!==file.before)throw Error("Concurrent change: "+file.name);
  const temp=root+"/"+file.name+".hu-worker-stage";
  await c.uploadFrom(Readable.from(file.bytes),temp);
  if(sha(await read(c,temp))!==file.after)throw Error("Stage readback mismatch");
  await c.rename(temp,root+"/"+file.name);
  if(sha(await read(c,root+"/"+file.name))!==file.after)throw Error("Live readback mismatch");
  const {bytes,...entry}=file;receipt.push(entry);console.log("LIVE VERIFIED",file.name);
  await fs.writeFile(out+"/worker-release.json",JSON.stringify({at:new Date().toISOString(),files:receipt},null,2));
 }
}finally{c.close()}})().catch(e=>{console.error(e.message);process.exitCode=1});
