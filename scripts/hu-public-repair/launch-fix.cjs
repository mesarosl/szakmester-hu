const fs=require("node:fs/promises"),path=require("node:path"),{Readable}=require("node:stream"),{execFileSync}=require("node:child_process");
const {connect,read,sha}=require("../daily-tips/remote.cjs");
const out="generated-artifacts/hu-live-launch",root="/szakmester.hu/public_html",local="artifacts/szakmester/public";
const names=["php/hu-live-launch.php","munka-feladas.php","js/hu-job-intake.js","js/hu-function-repairs-v2.js","php/hu-public-jobs.php",".htaccess"];
(async()=>{const c=await connect();try{
 const initial=JSON.parse(await fs.readFile(out+"/release.json","utf8")),receipt=[];
 const files=[];
 for(const name of names){
  const old=await read(c,root+"/"+name),expected=initial.files.find(f=>f.name===name)?.after;
  if(expected&&(!old||sha(old)!==expected))throw Error("Concurrent live change: "+name);
  if(name==="php/hu-public-jobs.php"&&old)throw Error("Public projection already exists; inspect");
  let bytes;
  if(name===".htaccess"){
   if(!old)throw Error("Missing routing file");
   let text=old.toString();
   if(text.includes("hu-public-jobs.php"))throw Error("Job rule already exists");
   const marker="RewriteEngine On";
   if(!text.includes(marker))throw Error("Routing marker absent");
   text=text.replace(marker,marker+"\n# Moderated jobs: first 24h and private contacts are enforced server-side.\nRewriteRule ^data/jobs-munkaborze[.]json$ php/hu-public-jobs.php [L]");
   bytes=Buffer.from(text);
  }else bytes=await fs.readFile(local+"/"+name);
  if(name.endsWith(".php"))execFileSync("php",["-l"],{input:bytes});
  if(name.endsWith(".js"))execFileSync("node",["--check"],{input:bytes});
  await fs.mkdir(path.dirname(out+"/fix-baseline/"+name),{recursive:true});
  if(old)await fs.writeFile(out+"/fix-baseline/"+name,old);
  files.push({name,before:old?sha(old):null,after:sha(bytes),bytes});
 }
 // All preflight checks precede any write. PHP projection precedes its routing rule.
 for(const file of files){
  const old=await read(c,root+"/"+file.name);
  if((old?sha(old):null)!==file.before)throw Error("Live changed: "+file.name);
  const temp=root+"/"+file.name+".hu-launch-fix";
  await c.uploadFrom(Readable.from(file.bytes),temp);
  if(sha(await read(c,temp))!==file.after)throw Error("Stage readback failed");
  await c.rename(temp,root+"/"+file.name);
  if(sha(await read(c,root+"/"+file.name))!==file.after)throw Error("Live readback failed");
  const {bytes,...entry}=file;receipt.push(entry);console.log("LIVE VERIFIED",file.name);
  await fs.writeFile(out+"/fix-release.json",JSON.stringify({at:new Date().toISOString(),files:receipt},null,2));
 }
}finally{c.close()}})().catch(e=>{console.error(e.message);process.exitCode=1});
