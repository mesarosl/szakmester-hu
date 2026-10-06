"use strict";
const fs=require("node:fs/promises"),{Readable}=require("node:stream");
const {connect,read,sha}=require("../daily-tips/remote.cjs");
const dir="/tmp/category-manager-release";
(async()=>{
 const manifest=JSON.parse(await fs.readFile(dir+"/manifest.json","utf8"));
 const domains=JSON.parse(await fs.readFile(dir+"/domains.json","utf8"));
 if(!manifest.length || manifest.some(x=>/^(?:data|admin-data)(?:\/|-)/.test(x.remote)))throw Error("Release must contain code only.");
 const client=await connect(),receipt=[];
 const remote=x=>"/"+domains[x.site].domain+"/public_html/"+x.remote;
 try{
  for(const entry of manifest){
   const current=await read(client,remote(entry));
   if((current?sha(current):null)!==entry.expected)throw Error("Live source drift: "+entry.site+"/"+entry.remote);
   if(sha(await fs.readFile(entry.local))!==entry.sha)throw Error("Candidate changed after preparation.");
  }
  const order=x=>x.remote==="admin/index.php"?98:x.remote===".htaccess"?99:x.remote==="php/worker-professions-core.php"?95:1;
  manifest.sort((a,b)=>order(a)-order(b));
  for(const entry of manifest){
   const dest=remote(entry),current=await read(client,dest);
   if((current?sha(current):null)!==entry.expected)throw Error("Concurrent source change: "+entry.site+"/"+entry.remote);
   const bytes=await fs.readFile(entry.local);
   await client.ensureDir(dest.substring(0,dest.lastIndexOf("/")));
   const temp=dest+".cm-upload-"+Date.now();
   await client.uploadFrom(Readable.from(bytes),temp);await client.rename(temp,dest);
   if(sha(await read(client,dest))!==entry.sha)throw Error("Upload verification failed.");
   receipt.push({site:entry.site,remote:entry.remote,sha:entry.sha});
   await fs.writeFile(dir+"/receipt.json",JSON.stringify(receipt),{mode:0o600});
  }
  console.log("Verified code-only Loopia release:",receipt.length,"targets; no catalogue, profile or token files uploaded.");
 }finally{client.close()}
})().catch(e=>{console.error(e.message);process.exitCode=1});
