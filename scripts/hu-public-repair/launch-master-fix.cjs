const fs=require("node:fs/promises"),path=require("node:path"),{Readable}=require("node:stream"),{execFileSync}=require("node:child_process");
const {connect,read,sha}=require("../daily-tips/remote.cjs");
const out="generated-artifacts/hu-live-launch",root="/szakmester.hu/public_html",local="artifacts/szakmester/public";
(async()=>{const c=await connect();try{
 const receipts=await Promise.all(["release.json","fix-release.json","worker-release.json"].map(async n=>JSON.parse(await fs.readFile(out+"/"+n,"utf8"))));
 const expected=new Map(receipts.flatMap(r=>r.files).map(r=>[r.name,r.after])),files=[],done=[];
 for(const name of ["mester-adatlap-feladas.php","registration.php","js/hu-function-repairs-v2.js"]){
  const old=await read(c,root+"/"+name);let text=await fs.readFile(local+"/"+name,"utf8");
  if(name==="mester-adatlap-feladas.php"&&old)throw Error("New master entry exists; inspect");
  if(expected.has(name)&&(!old||sha(old)!==expected.get(name)))throw Error("Concurrent live change: "+name);
  if(name==="registration.php"){
   const marker="$details='/#'.$context['prefix'].'/'.$detailRoutes[$context['locale']].'?view=details'.($context['locale']==='sr-Cyrl'?'&script=cyr':'');";
   if(!old.toString().includes(marker))throw Error("Master-link marker changed");
   text=old.toString().replace(marker,marker+"\nif($context['country']==='hu')$details='/mester-adatlap-feladas.php';");
  }
  const bytes=Buffer.from(text);execFileSync(name.endsWith(".php")?"php":"node",name.endsWith(".php")?["-l"]:["--check"],{input:bytes});
  await fs.mkdir(path.dirname(out+"/master-baseline/"+name),{recursive:true});
  if(old)await fs.writeFile(out+"/master-baseline/"+name,old);
  files.push({name,before:old?sha(old):null,after:sha(bytes),bytes});
 }
 for(const file of files){
  const old=await read(c,root+"/"+file.name);if((old?sha(old):null)!==file.before)throw Error("Live changed");
  const temp=root+"/"+file.name+".hu-master-stage";await c.uploadFrom(Readable.from(file.bytes),temp);
  if(sha(await read(c,temp))!==file.after)throw Error("Stage mismatch");await c.rename(temp,root+"/"+file.name);
  if(sha(await read(c,root+"/"+file.name))!==file.after)throw Error("Live mismatch");
  const {bytes,...entry}=file;done.push(entry);console.log("LIVE VERIFIED",file.name);
  await fs.writeFile(out+"/master-release.json",JSON.stringify({at:new Date().toISOString(),files:done},null,2));
 }
}finally{c.close()}})().catch(e=>{console.error(e.message);process.exitCode=1});
