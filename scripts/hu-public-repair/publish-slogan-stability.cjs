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
   '{fontFamily:\'"Szakmester Slogan Reference", cursive\',fontSize:"20px",lineHeight:"28px",fontWeight:"700",textTransform:"none",textAlign:"center",minWidth:"0",color:"#f97316"}'],
  ['    oldSlogan.textContent = "Ide egy szakmester kell!";','    oldSlogan.textContent = logoSlogan;']
];
(async()=>{
 if(!process.argv.includes("--live"))throw Error("Explicit --live required");
 const c=await connect(),plans=[];
 try{
  await fs.mkdir(out,{recursive:true});
   const initialIndex=await read(c,root+"/index.html");
   if(!initialIndex)throw Error("Live index missing");
   const entries=[...initialIndex.toString().matchAll(/<script\b[^>]*type=["']module["'][^>]*src=["']([^"']+)["'][^>]*>/g)];
   if(entries.length!==1)throw Error("Ambiguous live module entry");
   const entry=new URL(entries[0][1],"https://www.szakmester.hu/");
   if(entry.hostname!=="www.szakmester.hu"||!/^\/assets\/[a-zA-Z0-9._-]+\.js$/.test(entry.pathname))throw Error("Unexpected module path");
   const bundleName=entry.pathname.slice(1),bundleBefore=await read(c,root+"/"+bundleName);
   if(!bundleBefore)throw Error("Current live bundle missing");
   const original=bundleBefore.toString();
   let bundle=original.replaceAll('"Ide egy szakmester kell!"','"Dolgozzunk együtt!"');
   const oldMerge='slogan: typeof data.slogan === "string" ? data.slogan : DEFAULT_CONFIG.slogan,';
   if(bundle.includes(oldMerge)){
    if(bundle.split(oldMerge).length!==2)throw Error("Ambiguous slogan settings merge");
    bundle=bundle.replace(oldMerge,'slogan: DEFAULT_CONFIG.slogan,');
   }else if(!bundle.includes('slogan: DEFAULT_CONFIG.slogan,'))throw Error("Unrecognized slogan settings merge");
   if(!bundle.includes('slogan: "Dolgozzunk együtt!",')||bundle.includes("Ide egy szakmester kell!")||bundle.includes("Dolgozzunk össze!"))throw Error("Noncanonical initial slogan");
   execFileSync("node",["--input-type=module","--check"],{input:bundle,stdio:["pipe","ignore","pipe"]});
   const bundleNext=Buffer.from(bundle),fingerprint=sha(bundleNext).slice(0,12);
   const nextBundleName=bundleName.replace(/(?:\.slogan-[a-f0-9]{12})?\.js$/,".slogan-"+fingerprint+".js");
   if(!bundleNext.equals(bundleBefore)){
    await fs.writeFile(out+"/active-bundle.before.js",bundleBefore,{mode:0o600});
    plans.push({name:bundleName,before:bundleBefore,next:bundleNext});
   }
   const existingFingerprint=await read(c,root+"/"+nextBundleName);
   if(existingFingerprint&&!existingFingerprint.equals(bundleNext))throw Error("Fingerprint asset collision");
   if(!existingFingerprint)plans.push({name:nextBundleName,before:null,next:bundleNext});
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
     if(!before.equals(initialIndex))throw Error("Index changed during preparation");
     text=text.replaceAll(entry.pathname,"/"+nextBundleName);
     text=text.replace(/network-ad-slider\.js\?v=[a-zA-Z0-9._-]+/g,"network-ad-slider.js?v=hu-slogan-initial-"+fingerprint);
     if(!text.includes("network-ad-slider.js?v=hu-slogan-initial-"+fingerprint))throw Error("Live slider reference missing");
   }
   const next=Buffer.from(text);if(next.equals(before))continue;
   await fs.writeFile(out+"/"+name.replaceAll("/","_")+".before",before,{mode:0o600});
   plans.push({name,before,next});
  }
   const hash=value=>value===null?null:sha(value);
   for(const p of plans)if(hash(await read(c,root+"/"+p.name))!==hash(p.before))throw Error("Concurrent live change");
  const receipt=[];
  for(const p of plans){
   const stage=root+"/"+p.name+".slogan-stage";
   try{
    await c.uploadFrom(Readable.from(p.next),stage);
    if(sha(await read(c,stage))!==sha(p.next))throw Error("Stage mismatch");
     if(hash(await read(c,root+"/"+p.name))!==hash(p.before))throw Error("Concurrent target change");
    await c.rename(stage,root+"/"+p.name);
    if(sha(await read(c,root+"/"+p.name))!==sha(p.next))throw Error("Readback mismatch");
     receipt.push({name:p.name,before:hash(p.before),after:sha(p.next)});
   }finally{await c.remove(stage).catch(()=>{});}
  }
   await fs.writeFile(out+"/release.json",JSON.stringify({at:new Date().toISOString(),files:receipt,scope:"HU slogans only: initial bundle default, settings merge and finder creation; no layout/account/data/mail changes"},null,2));
  console.log("PASS: narrow HU slogan fix and cache reference verified; "+receipt.length+" files.");
 }finally{c.close();}
})().catch(()=>{console.error("Targeted slogan release stopped; private details withheld.");process.exitCode=1;});
