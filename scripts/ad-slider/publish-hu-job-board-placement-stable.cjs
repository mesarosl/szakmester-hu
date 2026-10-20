"use strict";
const fs=require("node:fs/promises"),{Readable}=require("node:stream"),{execFileSync}=require("node:child_process");
const{connect,read,sha}=require("../daily-tips/remote.cjs");
function block(source,name){
 const a=source.indexOf("  function "+name+"("),b=source.indexOf("\n  function ",a+1);
 if(a<0||b<=a)throw Error("Unrecognized function "+name);
 return{a,b,text:source.slice(a,b)};
}
(async()=>{
 const root="/szakmester.hu/public_html",c=await connect(),entries=[],backup=await fs.mkdtemp("/tmp/hu-job-placement-stable-");
 await fs.chmod(backup,0o700);
 async function add(name,transform){
  const before=await read(c,root+"/"+name);if(!before)throw Error("Missing "+name);
  const after=Buffer.from(transform(before.toString()));
  if(name.endsWith(".php"))execFileSync("php",["-l"],{input:after});
  if(name.endsWith(".js"))execFileSync("node",["--check"],{input:after});
  entries.push({name,before,after});
 }
 try{
  const renderer=await fs.readFile("artifacts/szakmester/public/js/banner-studio-live.js","utf8");
  await add("js/banner-studio-live.js",live=>{
   const a=block(live,"placeOtherSlot"),b=block(renderer,"placeOtherSlot");
   if(!live.includes("function currentRoute()"))throw Error("Canonical route resolver missing");
   return live.slice(0,a.a)+b.text+live.slice(a.b);
  });
  const slider=await fs.readFile("artifacts/szakmester/public/js/ad-slider-trial.js","utf8"),helper=block(slider,"jobBoardOwnsScroll");
  await add("js/ad-slider-trial.js",live=>{
   const old='window.location.search.indexOf("adpreview=1") !== -1 && !root.dataset.previewScrolled';
   if(!live.includes("function jobBoardOwnsScroll(")){
    const anchor="  function durationMilliseconds(";
    if(!live.includes(anchor))throw Error("Slider boundary changed");
    live=live.replace(anchor,helper.text+"\n\n"+anchor);
   }
   if(!live.includes(old+" && !jobBoardOwnsScroll()")){
    if(live.split(old).length!==2)throw Error("Preview scroll boundary changed");
    live=live.replace(old,old+" && !jobBoardOwnsScroll()");
   }
   return live;
  });
  const localBootstrap=await fs.readFile("artifacts/szakmester/public/php/live-catalog-bootstrap.php","utf8");
  const versions=localBootstrap.match(/    \/\* HU_JOB_AD_PLACEMENT_VERSIONS[\s\S]*?    \/\* END_HU_JOB_AD_PLACEMENT_VERSIONS \*\//)?.[0];
  if(!versions)throw Error("Version authority missing");
  await add("php/live-catalog-bootstrap.php",live=>{
   if(live.includes("/* HU_JOB_AD_PLACEMENT_VERSIONS"))return live.replace(/    \/\* HU_JOB_AD_PLACEMENT_VERSIONS[\s\S]*?    \/\* END_HU_JOB_AD_PLACEMENT_VERSIONS \*\//,versions);
   const rule=/    \/\* HU_BANNER_NO_ERROR_POPUP \*\/\r?\n[^\r\n]*banner-studio-live[^\r\n]*/;
   if(!rule.test(live))throw Error("Live renderer override changed");
   return live.replace(rule,versions);
  });
  await add("index.php",live=>live.replace(/str_contains\(\$html, 'banner-studio-live\.js\?[^']+'\)/g,"str_contains($html, 'banner-studio-live.js')"));
  const rendererVersion=sha(entries[0].after).slice(0,12),sliderVersion=sha(entries[1].after).slice(0,12);
  for(const name of ["index.html","index.static.html"])await add(name,live=>live
   .replace(/banner-studio-live\.js(?:\?[^"'<> \t\r\n]*)?/g,"banner-studio-live.js?v=hu-job-placement-"+rendererVersion)
   .replace(/ad-slider-trial\.js(?:\?[^"'<> \t\r\n]*)?/g,"ad-slider-trial.js?v=hu-job-placement-"+sliderVersion));
  const protectedFiles=["data/jobs-munkaborze.json","data/categories.json","admin/index.php"];
  const protectedHashes=new Map();
  for(const name of protectedFiles)protectedHashes.set(name,sha(await read(c,root+"/"+name)));
  for(const e of entries)await fs.writeFile(backup+"/"+e.name.replaceAll("/","_"),e.before,{mode:0o600});
  if(!process.argv.includes("--activate")){console.log("Prepared narrow HU-only fix: "+backup);return;}
  const receipt=[];
  for(const e of entries){
   if(!e.before.equals(e.after)){
    if(!(await read(c,root+"/"+e.name))?.equals(e.before))throw Error("Concurrent change "+e.name);
    const stage=root+"/"+e.name+".placement-stage";
    try{
     await c.uploadFrom(Readable.from(e.after),stage);
     if(!(await read(c,stage))?.equals(e.after))throw Error("Stage mismatch");
     await c.rename(stage,root+"/"+e.name);
     if(!(await read(c,root+"/"+e.name))?.equals(e.after))throw Error("Live mismatch");
    }finally{await c.remove(stage,true).catch(()=>{});}
   }
   receipt.push({name:e.name,hash:sha(e.after)});
   await fs.writeFile(backup+"/receipt.json",JSON.stringify(receipt,null,2),{mode:0o600});
   console.log("Verified "+e.name);
  }
  for(const[name,hash]of protectedHashes)if(sha(await read(c,root+"/"+name))!==hash)throw Error("Protected data changed: "+name);
  const response=await fetch("https://www.szakmester.hu/?placement-final="+Date.now(),{cache:"no-store"}),html=await response.text();
  if(!html.includes("banner-studio-live.js?v=hu-job-placement-"+rendererVersion)||!html.includes("ad-slider-trial.js?v=hu-job-placement-"+sliderVersion))throw Error("Actual PHP response still serves stale controller versions");
  if((html.match(/src=["'][^"']*banner-studio-live\.js/g)||[]).length!==1)throw Error("Duplicate live banner controller");
  console.log("PASS actual PHP entry: fresh renderer + slider, one controller; protected data unchanged. "+backup+"/receipt.json");
 }finally{c.close();}
})().catch(e=>{console.error(e.message);process.exitCode=1});
