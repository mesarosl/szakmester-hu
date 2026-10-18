"use strict";
const fs=require("node:fs/promises"),{Readable}=require("node:stream"),{execFileSync}=require("node:child_process");
const{connect,read,sha}=require("../daily-tips/remote.cjs");
const root="/szakmester.hu/public_html",out="generated-artifacts/hu-slogan-stability";
const replacements=[
 ['var code = market(), slogan = window.PlatformSlogan && window.PlatformSlogan.slogan;',
  'var code = market(), token = window.PlatformSlogan;\n    var slogan = token && token.slogan, logoSlogan = token && token.logoSlogan;'],
 ['if (!slogan || location.pathname.indexOf("/admin") !== -1) return;',
  'if (!slogan || !logoSlogan || location.pathname.indexOf("/admin") !== -1) return;'],
 ['      if (node.textContent !== slogan) node.textContent = slogan;',
  '      var logo = !!node.closest("header") || node.hasAttribute("data-logo-slogan");\n      if (logo && !node.hasAttribute("data-logo-slogan")) node.setAttribute("data-logo-slogan", "");\n      if (logo && !node.hasAttribute("data-platform-slogan-font")) node.setAttribute("data-platform-slogan-font", "");\n      var display = logo ? logoSlogan : slogan;\n      if (node.textContent !== display) node.textContent = display;'],
 ['      brandSlogan.textContent = slogan;',
  '      brandSlogan.dataset.logoSlogan = "";\n      brandSlogan.dataset.platformSloganFont = "";\n      brandSlogan.textContent = logoSlogan;'],
 ['{fontSize:"clamp(.85rem,1.5vw,1.1rem)",fontWeight:"600",textAlign:"center",minWidth:"0",color:"#f97316"}',
  '{fontFamily:\'"Szakmester Slogan Reference", cursive\',fontSize:"20px",lineHeight:"28px",fontWeight:"700",textTransform:"none",textAlign:"center",minWidth:"0",color:"#f97316"}']
];
(async()=>{
 if(!process.argv.includes("--live"))throw Error("Explicit --live required");
 const c=await connect(),plans=[];
 try{
  await fs.mkdir(out,{recursive:true});
  for(const name of ["js/network-ad-slider.js","index.html"]){
   const before=await read(c,root+"/"+name);if(!before)throw Error("Required live file missing");
   let text=before.toString();
   if(name.endsWith(".js")){
    for(const[old,next]of replacements){
     if(text.includes(next))continue;
     if(text.split(old).length!==2)throw Error("Ambiguous live slogan anchor");
     text=text.replace(old,next);
    }
    execFileSync("node",["--check"],{input:text,stdio:["pipe","ignore","pipe"]});
   }else{
    text=text.replace(/network-ad-slider\.js\?v=[a-zA-Z0-9._-]+/g,"network-ad-slider.js?v=hu-slogan-stable-20261018");
    if(!text.includes("network-ad-slider.js?v=hu-slogan-stable-20261018"))throw Error("Live slider reference missing");
   }
   const next=Buffer.from(text);if(next.equals(before))continue;
   await fs.writeFile(out+"/"+name.replaceAll("/","_")+".before",before,{mode:0o600});
   plans.push({name,before,next});
  }
  for(const p of plans)if(sha(await read(c,root+"/"+p.name))!==sha(p.before))throw Error("Concurrent live change");
  const receipt=[];
  for(const p of plans){
   const stage=root+"/"+p.name+".slogan-stage";
   try{
    await c.uploadFrom(Readable.from(p.next),stage);
    if(sha(await read(c,stage))!==sha(p.next))throw Error("Stage mismatch");
    if(sha(await read(c,root+"/"+p.name))!==sha(p.before))throw Error("Concurrent target change");
    await c.rename(stage,root+"/"+p.name);
    if(sha(await read(c,root+"/"+p.name))!==sha(p.next))throw Error("Readback mismatch");
    receipt.push({name:p.name,before:sha(p.before),after:sha(p.next)});
   }finally{await c.remove(stage).catch(()=>{});}
  }
  await fs.writeFile(out+"/release.json",JSON.stringify({at:new Date().toISOString(),files:receipt,scope:"HU slogan presentation only; uppercase marketing tokens preserved; no account/data/mail changes"},null,2));
  console.log("PASS: narrow HU slogan fix and cache reference verified; "+receipt.length+" files.");
 }finally{c.close();}
})().catch(()=>{console.error("Targeted slogan release stopped; private details withheld.");process.exitCode=1;});
