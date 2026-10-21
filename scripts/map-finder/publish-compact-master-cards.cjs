"use strict";
const fs=require("node:fs/promises"),{Readable}=require("node:stream");
const{connect,read,sha}=require("../daily-tips/remote.cjs");
const root="/szakmester.hu/public_html",name="css/hu-master-results-compact.css";
(async()=>{
 if(!process.argv.includes("--live"))throw Error("Explicit --live required");
 const css=await fs.readFile("artifacts/szakmester/public/"+name),version=sha(css).slice(0,16);
 const c=await connect();
 try{
  const before=await read(c,root+"/index.html");if(!before)throw Error("Missing live entry");
  let html=before.toString();
  const tag='<link rel="stylesheet" href="/'+name+'?v='+version+'" data-hu-compact-master-results>';
  const existing=html.match(/<link\b[^>]*data-hu-compact-master-results[^>]*>/g)||[];
  if(existing.length>1)throw Error("Duplicate compact results stylesheet");
  if(existing.length)html=html.replace(existing[0],tag);
  else {if(html.split("</head>").length!==2)throw Error("Ambiguous head boundary");html=html.replace("</head>",tag+"\n</head>");}
  const oldCss=await read(c,root+"/"+name),next=Buffer.from(html);
  const protectedNames=["php/master-suite-core.php","php/worker-account-core.php","data/categories.json","js/hu-public-repair.js"];
  const metadata=async n=>JSON.stringify([await c.size(root+"/"+n),(await c.lastMod(root+"/"+n)).toISOString()]);
  const protectedBefore=new Map();for(const n of protectedNames)protectedBefore.set(n,await metadata(n));
  const backup=await fs.mkdtemp("/tmp/hu-compact-master-cards-");await fs.chmod(backup,0o700);
  await fs.writeFile(backup+"/index.before",before,{mode:0o600});
  if(oldCss)await fs.writeFile(backup+"/css.before",oldCss,{mode:0o600});
  for(const[file,bytes,original]of [[name,css,oldCss],["index.html",next,before]]){
   const current=await read(c,root+"/"+file);
   if(original?!current?.equals(original):current!==null)throw Error("Concurrent change: "+file);
   const stage=root+"/"+file+".compact-results-stage";
   try{
    await c.uploadFrom(Readable.from(bytes),stage);
    if(!bytes.equals(await read(c,stage)))throw Error("Stage mismatch");
    await c.rename(stage,root+"/"+file);
    if(!bytes.equals(await read(c,root+"/"+file)))throw Error("Readback mismatch");
   }finally{await c.remove(stage,true).catch(()=>{});}
   console.log("Verified "+file);
  }
  for(const[n,old]of protectedBefore)if(await metadata(n)!==old)throw Error("Protected data changed: "+n);
  const rendered=await(await fetch("https://www.szakmester.hu/",{signal:AbortSignal.timeout(15000)})).text();
  if(!rendered.includes(name+"?v="+version))throw Error("Rendered stylesheet is stale");
  console.log("PASS only HU results stylesheet and its entry link changed; cards, account data and search handlers preserved.");
 }finally{c.close();}
})().catch(e=>{console.error(e.message);process.exitCode=1});
