"use strict";
// Targeted HU-only release. Never uploads accounts, media, drafts or configuration.
const fs=require("node:fs/promises"),path=require("node:path"),crypto=require("node:crypto");
const {execFileSync}=require("node:child_process"),{Readable}=require("node:stream");
const {connect,read,sha}=require("../daily-tips/remote.cjs");
const names=["php/public-member-registrations.php","php/hu-master-media.php"];
const local="artifacts/szakmester/public",remote="/szakmester.hu/public_html";
const output="generated-artifacts/logo-privacy-release";
(async()=>{
 const plan=[];
 for(const name of names){
  const file=local+"/"+name;
  const before=execFileSync("git",["show","HEAD:"+file],{maxBuffer:1024*1024});
  const after=await fs.readFile(file);
  if(sha(before)===sha(after))throw Error("Expected targeted change missing: "+name);
  plan.push({name,before,after});
 }
 await fs.mkdir(output+"/before",{recursive:true,mode:0o700});
 const receipt={scope:"HU logo consent; two PHP modules only",files:[],complete:false};
 const client=await connect();
 try{
  // Validate all baselines before the first upload.
  for(const entry of plan){
   const actual=await read(client,remote+"/"+entry.name);
   if(!actual||sha(actual)!==sha(entry.before))throw Error("Live source differs from reviewed baseline: "+entry.name);
   const backup=output+"/before/"+entry.name;
   await fs.mkdir(path.dirname(backup),{recursive:true,mode:0o700});
   await fs.writeFile(backup,actual,{mode:0o600});
  }
  for(const entry of plan){
   const target=remote+"/"+entry.name;
   // Retain PHP execution semantics while staged; never expose PHP as plain text.
   const stage=target.replace(/\.php$/,".logo-privacy-"+crypto.randomBytes(8).toString("hex")+".php");
   try{
    await client.uploadFrom(Readable.from(entry.after),stage);
    if(sha(await read(client,stage))!==sha(entry.after))throw Error("Staged bytes differ");
    if(sha(await read(client,target))!==sha(entry.before))throw Error("Concurrent live edit detected");
    await client.rename(stage,target);
    if(sha(await read(client,target))!==sha(entry.after))throw Error("Live readback differs");
    receipt.files.push({path:entry.name,beforeSha:sha(entry.before),afterSha:sha(entry.after)});
    await fs.writeFile(output+"/receipt.json",JSON.stringify(receipt,null,2));
    console.log("Verified live bytes: "+entry.name);
   }finally{await client.remove(stage).catch(()=>{});}
  }
  receipt.complete=true;
  await fs.writeFile(output+"/receipt.json",JSON.stringify(receipt,null,2));
 }finally{client.close();}
})().catch(error=>{console.error(error.message);process.exitCode=1;});
