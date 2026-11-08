"use strict";
// HU master entry styling only. No account/configuration data is an upload target.
const fs=require("node:fs/promises"),path=require("node:path"),crypto=require("node:crypto");
const {execFileSync}=require("node:child_process"),{Readable}=require("node:stream");
const {connect,read,sha}=require("../daily-tips/remote.cjs");
const root="/szakmester.hu/public_html",local="artifacts/szakmester/public";
const folder="generated-artifacts/registration-green-entry";
(async()=>{
 const names=["css/master-registration-entry-green-v1.css","registration.php"];
 const plan=[];
 for(const name of names){
  const after=await fs.readFile(local+"/"+name);
  const before=name.endsWith(".php")?execFileSync("git",["show","HEAD:"+local+"/"+name],{maxBuffer:1024*1024}):null;
  plan.push({name,before,after});
 }
 const client=await connect(),receipt={scope:"HU masters, green email entry styling only",files:[],complete:false};
 await fs.mkdir(folder,{recursive:true,mode:0o700});
 try{
  for(const item of plan){
   const actual=await read(client,root+"/"+item.name);
   if(item.before?(!actual||sha(actual)!==sha(item.before)):actual!==null)
    throw Error("Live baseline changed: "+item.name);
   if(actual)await fs.writeFile(folder+"/registration-before.php",actual,{mode:0o600});
  }
  for(const item of plan){
   const target=root+"/"+item.name,extension=path.extname(item.name);
   const stage=target.slice(0,-extension.length)+".green-entry-"+crypto.randomBytes(8).toString("hex")+extension;
   try{
    await client.uploadFrom(Readable.from(item.after),stage);
    if(sha(await read(client,stage))!==sha(item.after))throw Error("Stage verification failed");
    const current=await read(client,target);
    if(item.before?(!current||sha(current)!==sha(item.before)):current!==null)throw Error("Concurrent live change");
    await client.rename(stage,target);
    if(sha(await read(client,target))!==sha(item.after))throw Error("Live verification failed");
    receipt.files.push({path:item.name,sha:sha(item.after)});
    await fs.writeFile(folder+"/receipt.json",JSON.stringify(receipt,null,2));
    console.log("Verified live: "+item.name);
   }finally{await client.remove(stage).catch(()=>{});}
  }
  receipt.complete=true;
  await fs.writeFile(folder+"/receipt.json",JSON.stringify(receipt,null,2));
 }finally{client.close();}
})().catch(error=>{console.error(error.message);process.exitCode=1;});
