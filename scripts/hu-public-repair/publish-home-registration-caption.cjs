"use strict";
const fs=require("node:fs/promises"),{Readable}=require("node:stream"),{execFileSync}=require("node:child_process");
const{connect,read,sha}=require("../daily-tips/remote.cjs");
const root="/szakmester.hu/public_html",out="generated-artifacts/hu-home-registration-caption";
(async()=>{
 if(!process.argv.includes("--live"))throw Error("Explicit --live required");
 const local=await fs.readFile("artifacts/szakmester/public/js/hu-function-repairs-v2.js","utf8");
 const marker="    // Suppress only the old homepage caption;",anchor="    // Remove the unrequested shortcut strip";
 const a=local.indexOf(marker),b=local.indexOf(anchor,a);if(a<0||b<a)throw Error("Local caption correction missing");
 const injection=local.slice(a,b),c=await connect(),plans=[];
 try{
  const htmlSource=await fs.readFile("artifacts/szakmester/index.html","utf8");
  const criticalStyle=htmlSource.match(/<style id="hu-home-registration-caption">[^<]*<\/style>/)?.[0];
  if(!criticalStyle)throw Error("Critical caption style missing");
  await fs.mkdir(out,{recursive:true});
  for(const name of ["js/hu-function-repairs-v2.js","php/international-seo/render.php","index.html"]){
   const before=await read(c,root+"/"+name);if(!before)throw Error("Required live file missing");
   let text=before.toString();
   if(name.endsWith(".js")){
    if(text.includes(marker)){
     const start=text.indexOf(marker),end=text.indexOf(anchor,start);
     if(end<start)throw Error("Existing correction differs");
     text=text.slice(0,start)+injection+text.slice(end);
    }else{if(text.split(anchor).length!==2)throw Error("Live anchor differs");text=text.replace(anchor,injection+anchor);}
    execFileSync("node",["--check"],{input:text,stdio:["pipe","ignore","pipe"]});
   }else{
    text=text.replace(/(hu-function-repairs-v2\.js\?v=)[a-zA-Z0-9._-]+/g,"$1hu-no-home-registration-caption-v2-20261018");
    if(name==="index.html"){
     const styles=text.match(/<style id="hu-home-registration-caption">[^<]*<\/style>/g)||[];
     if(styles.length>1)throw Error("Ambiguous critical style");
     if(styles.length)text=text.replace(styles[0],criticalStyle);
     else{
      if(text.split("</head>").length!==2)throw Error("Ambiguous HTML head");
      text=text.replace("</head>",criticalStyle+"\n</head>");
     }
    }
    if(name.endsWith(".php"))execFileSync("php",["-l"],{input:text,stdio:["pipe","ignore","pipe"]});
   }
   const next=Buffer.from(text);if(next.equals(before))continue;
   await fs.writeFile(out+"/"+name.replaceAll("/","_")+".before",before,{mode:0o600});plans.push({name,before,next});
  }
  for(const p of plans)if(sha(await read(c,root+"/"+p.name))!==sha(p.before))throw Error("Concurrent live change");
  const receipt=[];
  for(const p of plans){
   const stage=root+"/"+p.name+".caption-stage";
   try{
    await c.uploadFrom(Readable.from(p.next),stage);
    if(sha(await read(c,stage))!==sha(p.next))throw Error("Stage mismatch");
    if(sha(await read(c,root+"/"+p.name))!==sha(p.before))throw Error("Concurrent target change");
    await c.rename(stage,root+"/"+p.name);
    if(sha(await read(c,root+"/"+p.name))!==sha(p.next))throw Error("Readback mismatch");
    receipt.push({name:p.name,before:sha(p.before),after:sha(p.next)});
   }finally{await c.remove(stage).catch(()=>{});}
  }
  await fs.writeFile(out+"/release.json",JSON.stringify({at:new Date().toISOString(),files:receipt,scope:"HU homepage caption only; other notices and registration functionality untouched"},null,2));
  console.log("PASS: narrow homepage caption release and readback verified; "+receipt.length+" files.");
 }finally{c.close();}
})().catch(()=>{console.error("Targeted caption release stopped; private details withheld.");process.exitCode=1;});
