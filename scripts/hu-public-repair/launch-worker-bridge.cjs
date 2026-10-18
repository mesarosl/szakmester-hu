const fs=require("node:fs/promises"),path=require("node:path"),{Readable}=require("node:stream"),{execFileSync}=require("node:child_process");
const {connect,read,sha}=require("../daily-tips/remote.cjs");
const out="generated-artifacts/hu-live-launch",root="/szakmester.hu/public_html",local="artifacts/szakmester/public";
(async()=>{const c=await connect();try{
 const previous=await Promise.all(["release.json","fix-release.json","worker-release.json","master-release.json"].map(async n=>JSON.parse(await fs.readFile(out+"/"+n,"utf8"))));
 const expected=new Map(previous.flatMap(r=>r.files).map(r=>[r.name,r.after])),files=[],done=[];
 for(const name of ["php/hu-live-launch.php","js/hu-worker-intake-bridge.js","php/registration-access-gate.php","php/submit.php","munkakereso-jelentkezes.php"]){
  const old=await read(c,root+"/"+name);let text;
  if(expected.has(name)&&(!old||sha(old)!==expected.get(name)))throw Error("Concurrent live change: "+name);
  if(name==="js/hu-worker-intake-bridge.js"&&old)throw Error("Bridge exists; inspect");
  if(name==="munkakereso-jelentkezes.php"){
   const marker='<script defer src="/js/worker-register-live-v1.js';
   if(!old||!old.toString().includes(marker))throw Error("Native worker bootstrap changed");
   text=old.toString().replace(marker,'<script defer src="/js/hu-worker-intake-bridge.js?v=1"></script>\n  '+marker);
  }else if(name==="php/submit.php"){
   const source=await fs.readFile(local+"/"+name,"utf8"),a="if ($type === 'register-worker' && huLiveLaunchEnabled()) {",b="if ($huJobAccount !== null) {";
   const block=source.slice(source.indexOf(a),source.indexOf(b,source.indexOf(a)));
   const marker="if (!is_array($data)) $data = [];\n";
   if(!old.toString().includes(marker)||!block.startsWith(a))throw Error("Worker input boundary changed");
   text=old.toString().replace(marker,marker+block);
  }else text=await fs.readFile(local+"/"+name,"utf8");
  const bytes=Buffer.from(text);execFileSync(name.endsWith(".php")?"php":"node",name.endsWith(".php")?["-l"]:["--check"],{input:bytes});
  await fs.mkdir(path.dirname(out+"/bridge-baseline/"+name),{recursive:true});
  if(old)await fs.writeFile(out+"/bridge-baseline/"+name,old);
  files.push({name,before:old?sha(old):null,after:sha(bytes),bytes});
 }
 for(const file of files){
  const old=await read(c,root+"/"+file.name);if((old?sha(old):null)!==file.before)throw Error("Live changed");
  const temp=root+"/"+file.name+".hu-worker-bridge";await c.uploadFrom(Readable.from(file.bytes),temp);
  if(sha(await read(c,temp))!==file.after)throw Error("Stage mismatch");await c.rename(temp,root+"/"+file.name);
  if(sha(await read(c,root+"/"+file.name))!==file.after)throw Error("Live mismatch");
  const {bytes,...entry}=file;done.push(entry);console.log("LIVE VERIFIED",file.name);
  await fs.writeFile(out+"/bridge-release.json",JSON.stringify({at:new Date().toISOString(),files:done},null,2));
 }
}finally{c.close()}})().catch(e=>{console.error(e.message);process.exitCode=1});
