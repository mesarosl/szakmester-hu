"use strict";
const fs=require("node:fs/promises"),{Readable}=require("node:stream"),{execFileSync}=require("node:child_process");
const{connect,read,sha}=require("../daily-tips/remote.cjs");
const root="/szakmester.hu/public_html",local="artifacts/szakmester/public",out="generated-artifacts/hu-content-completion";
async function main(){
 if(!process.argv.includes("--live"))throw Error("Explicit --live required");
 const contentVersion="hu-content-"+sha(await fs.readFile(local+"/js/hu-content-completion.js")).slice(0,12);
 const c=await connect(),plans=[],protectedFiles=[];
 try{
  await fs.mkdir(out,{recursive:true});
  const add=async(name,next)=>{const before=await read(c,root+"/"+name);if(!before?.equals(next))plans.push({name,before,next});};
  for(const name of ["admin/index.php","admin-data/pricing.json","admin-data/approved-masters.json","admin-data/pending-mester.json","admin-data/master-packages.json","data/masters.json","php/submit.php","php/master-onboarding.php"]){
   const b=await read(c,root+"/"+name);protectedFiles.push({name,hash:b?sha(b):null});
  }
  const guard=await read(c,root+"/admin-data/.htaccess");
  if(!guard||(!/^\s*Deny from all\s*$/i.test(guard.toString())&&!guard.equals(await fs.readFile(__dirname+"/private-data.htaccess"))))throw Error("Unexpected private-directory guard");
  await add("admin-data/.htaccess",await fs.readFile(__dirname+"/private-data.htaccess"));
  await add("js/hu-content-completion.js",await fs.readFile(local+"/js/hu-content-completion.js"));
  await add("js/package-panels.js",await fs.readFile("scripts/home-packages/package-panels.js"));
  for(const name of ["php/hu-route-integrity.php","php/international-seo/render.php"]){
   const b=await read(c,root+"/"+name);if(!b)throw Error("Missing existing HU render helper");
   let text=b.toString();
   if(!text.includes("hu-content-completion.js")){
    const variable=name.includes("hu-route")?"$html":"$result";
    const anchor="    return "+variable+";";
    if(text.split(anchor).length!==2)throw Error("Ambiguous render anchor");
    const injection="    if (!str_contains("+variable+", 'hu-content-completion.js')) "+variable+" = str_replace('</body>', '<script defer src=\"/js/hu-content-completion.js?v="+contentVersion+"\"></script></body>', "+variable+");\n";
    text=text.replace(anchor,injection+anchor);
   }
   text=text.replace(/hu-content-completion\.js\?v=hu-content-[a-zA-Z0-9.-]+/g,"hu-content-completion.js?v="+contentVersion);
   await add(name,Buffer.from(text));
  }
  // The shared slider loads the modal helper dynamically; bust its child URL.
  const slider=await read(c,root+"/js/network-ad-slider.js");
  if(!slider)throw Error("Missing live package-loader source");
  const updated=slider.toString().replace(/package-panels\.js\?v=[a-zA-Z0-9.-]+/g,"package-panels.js?v=hu-content-1");
  if(!updated.includes("package-panels.js?v=hu-content-1"))throw Error("Package loader anchor missing");
  await add("js/network-ad-slider.js",Buffer.from(updated));
  const html=await read(c,root+"/index.html");if(!html)throw Error("Missing live HTML");
  let next=html.toString().replace(/network-ad-slider\.js\?v=[a-zA-Z0-9.-]+/g,"network-ad-slider.js?v=hu-content-1");
  if(!next.includes("network-ad-slider.js?v=hu-content-1"))throw Error("Slider loader anchor missing");
  if(!next.includes("hu-content-completion.js")){
   if(next.split("</body>").length!==2)throw Error("Ambiguous HTML body");
   next=next.replace("</body>",'<script defer src="/js/hu-content-completion.js?v='+contentVersion+'"></script></body>');
  }
  next=next.replace(/hu-content-completion\.js\?v=hu-content-[a-zA-Z0-9.-]+/g,"hu-content-completion.js?v="+contentVersion);
  await add("index.html",Buffer.from(next));
  for(const p of plans){
   const bpath=out+"/before/"+p.name;await fs.mkdir(bpath.slice(0,bpath.lastIndexOf("/")),{recursive:true});
   if(p.before)await fs.writeFile(bpath,p.before,{mode:0o600});
   if(p.name.endsWith(".php"))execFileSync("php",["-l"],{input:p.next,stdio:["pipe","ignore","pipe"]});
   if(p.name.endsWith(".js"))execFileSync("node",["--check"],{input:p.next,stdio:["pipe","ignore","pipe"]});
  }
  for(const p of plans){const b=await read(c,root+"/"+p.name);if((b?sha(b):null)!==(p.before?sha(p.before):null))throw Error("Concurrent live change");}
  const receipt=[];
  for(const p of plans){
   const stage=root+"/"+p.name+".content-stage";
   try{
    await c.uploadFrom(Readable.from(p.next),stage);
    if(sha(await read(c,stage))!==sha(p.next))throw Error("Stage hash mismatch");
    const current=await read(c,root+"/"+p.name);if((current?sha(current):null)!==(p.before?sha(p.before):null))throw Error("Concurrent target change");
    await c.rename(stage,root+"/"+p.name);
    if(sha(await read(c,root+"/"+p.name))!==sha(p.next))throw Error("Readback mismatch");
    receipt.push({name:p.name,before:p.before?sha(p.before):null,after:sha(p.next)});
    console.log("LIVE VERIFIED",p.name);
   }finally{await c.remove(stage).catch(()=>{});}
  }
  for(const p of protectedFiles){const b=await read(c,root+"/"+p.name);if((b?sha(b):null)!==p.hash)throw Error("Protected business data changed");}
  await fs.writeFile(out+"/release.json",JSON.stringify({at:new Date().toISOString(),files:receipt,protectedFiles,scope:"HU only; no account changes or mail"},null,2));
  console.log("PASS: code-only HU release; original admin, price data and profile/package stores unchanged.");
 }finally{c.close();}
}
main().catch(e=>{console.error(/password|credential|token/i.test(e.message)?"Release failed; private details withheld":e.message);process.exitCode=1;});
