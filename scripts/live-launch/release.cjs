"use strict";
const fs=require("node:fs/promises"),path=require("node:path"),{Readable}=require("node:stream");
const {connect,read,sha}=require("../daily-tips/remote.cjs");
const root="/szakmester.hu/public_html",out="generated-artifacts/hu-live-launch";
async function main(){
 const plan=JSON.parse(await fs.readFile(out+"/plan.json")),stamp=new Date().toISOString().replace(/[^0-9]/g,""),backup="admin-data/hu-live-launch-"+stamp;
 const receipt={at:new Date().toISOString(),backup,changes:[],removed:[],realAccountStoresTouched:false};
 let c=await connect(),count=0;
 const refresh=async()=>{if(++count%12===0){c.close();c=await connect();}};
 async function put(name,bytes){await c.ensureDir(path.posix.dirname(root+"/"+name));await c.uploadFrom(Readable.from(bytes),root+"/"+name);if(!(await read(c,root+"/"+name))?.equals(bytes))throw Error("Readback failed: "+name);}
 async function record(){await fs.writeFile(out+"/receipt.json",JSON.stringify(receipt,null,2),{mode:0o600});}
 try{
  // Check every reviewed baseline before changing anything.
  for(const item of [...plan.changes,...plan.remove]){await refresh();const b=await read(c,root+"/"+item.file);if((b?sha(b):null)!==item.before)throw Error("Live drift: "+item.file);}
  await put(backup+"/.htaccess",Buffer.from("Require all denied\nOptions -Indexes\n"));
  await put(backup+"/manifest.json",Buffer.from(JSON.stringify(plan,null,2)));
  const denied=await fetch("https://www.szakmester.hu/"+backup+"/manifest.json",{signal:AbortSignal.timeout(20000)});
  if(denied.status!==403)throw Error("Private backup HTTP protection not confirmed");
  for(const item of [...plan.changes,...plan.remove]){
   if(!item.before)continue;await refresh();const b=await fs.readFile(out+"/before/"+item.file);
   if(sha(b)!==item.before)throw Error("Local backup mismatch");
   await put(backup+"/"+item.file,b);
  }
  receipt.backupVerified=true;await record();
  const changes=[...plan.changes].sort((a,b)=>Number(b.file==="data/hu-settlements.json")-Number(a.file==="data/hu-settlements.json"));
  for(const item of changes){
   await refresh();const current=await read(c,root+"/"+item.file);
   if((current?sha(current):null)!==item.before)throw Error("Concurrent live update: "+item.file);
   const b=await fs.readFile(out+"/after/"+item.file);if(sha(b)!==item.after)throw Error("Staged content mismatch");
   const stage=item.file+".hu-live-"+stamp;
   await put(stage,b);
   if((await read(c,root+"/"+item.file))?.toString("hex")!==current?.toString("hex"))throw Error("Concurrent promotion change");
   await c.rename(root+"/"+stage,root+"/"+item.file);
   if(sha(await read(c,root+"/"+item.file))!==item.after)throw Error("Final verification failed");
   receipt.changes.push(item);await record();console.log("Verified live:",item.file);
  }
  // Delete only the four reviewed, backed-up synthetic campaign files.
  for(const item of plan.remove){
   await refresh();const b=await read(c,root+"/"+item.file);
   if(!b||sha(b)!==item.before)throw Error("Deletion baseline changed");
   if(sha(await read(c,root+"/"+backup+"/"+item.file))!==item.before)throw Error("Deletion backup missing");
   await c.remove(root+"/"+item.file);
   if(await read(c,root+"/"+item.file))throw Error("Deletion verification failed");
   receipt.removed.push(item.file);await record();console.log("Removed retired test source:",item.file);
  }
 }finally{c.close();}
 // Mirror the exact live patch only; never rebuild and overwrite the live application.
 for(const item of plan.changes){const dest="artifacts/szakmester/public/"+item.file;await fs.mkdir(path.dirname(dest),{recursive:true});await fs.copyFile(out+"/after/"+item.file,dest);}
 for(const item of plan.remove)await fs.unlink("artifacts/szakmester/public/"+item.file).catch(e=>{if(e.code!=="ENOENT")throw e;});
 console.log("HU live release finished; real account/approval stores untouched. Private rollback backup verified.");
}
main().catch(e=>{console.error("Live release stopped:",e.message);process.exitCode=1;});
