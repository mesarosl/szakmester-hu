"use strict";
// Numbering only. Other country sites and all advertising/content stores are excluded.
const fs=require("node:fs/promises"),path=require("node:path"),{Readable}=require("node:stream"),{execFileSync}=require("node:child_process");
const {connect,read,sha}=require("../daily-tips/remote.cjs");
function html(source,version){
 const tag='<script defer data-section-review-loader src="/js/section-review.js?v='+version+'"></script>';
 const found=source.match(/<script\b[^>]*data-section-review-loader[^>]*>[\s\S]*?<\/script>/g)||[];
 if(found.length>1)throw Error("Duplicate numbering loaders");
 return found.length?source.replace(found[0],tag):source.replace(/<\/body>/i,tag+"</body>");
}
function php(source,version){
 // Repair a previously misplaced loader inside this numbering wrapper's quoted
 // body check, preserving that loader at the actual HTML body boundary.
 let displaced="";
 source=source.replace(/stripos\(\$html,"(<script\b[^>]*data-unified-map-search[^>]*>[\s\S]*?<\/script>)<\/body>"\)/g,function(_,tag){displaced=tag;return 'stripos($html,"</body>")';});
 if(displaced){
  const end=source.lastIndexOf("</body>");
  if(end<0)throw Error("No HTML body boundary for preserved loader");
  source=source.slice(0,end)+displaced+source.slice(end);
 }
 if(source.includes("OWNER_SECTION_REVIEW"))return source.replace(/section-review\.js\?v=[a-zA-Z0-9_-]+/g,"section-review.js?v="+version);
 if(source.includes("data-section-review-loader"))return html(source,version);
 const start=source.match(/^<\?php\s*(?:declare\s*\(\s*strict_types\s*=\s*1\s*\)\s*;\s*)?/);if(!start)throw Error("Unrecognized public template");
 const code='\n/* OWNER_SECTION_REVIEW */\nob_start(static function(string $html):string {\n if(stripos($html,"</body>")===false||str_contains($html,"data-section-review-loader"))return $html;\n return str_ireplace("</body>",\'<script defer data-section-review-loader src="/js/section-review.js?v='+version+'"></script></body>\',$html);\n});\n';
 return source.slice(0,start[0].length)+code+source.slice(start[0].length);
}
async function prepareRuntime(){
  const runtime=Buffer.concat([await fs.readFile(__dirname+"/public.js"),Buffer.from("\n"),await fs.readFile(__dirname+"/home-tips.js"),Buffer.from("\n"),await fs.readFile(__dirname+"/home-masters.js"),Buffer.from("\n"),await fs.readFile(__dirname+"/public-widths.js")]),version=sha(runtime).slice(0,12);
 execFileSync("node",["--check"],{input:runtime});
 await fs.writeFile("artifacts/szakmester/public/js/section-review.js",runtime);
  await fs.copyFile("scripts/proba-test-ads/public.js","artifacts/szakmester/public/js/proba-test-ads.js");
  await fs.copyFile("scripts/hu-public-repair/home-workers.js","artifacts/szakmester/public/js/hu-home-workers.js");
 return {runtime,version};
}
async function run(){
 if(process.argv.slice(2).some(a=>a!=="--registry-only"&&a!=="--prepare-only"))throw Error("HU numbering only; no other target is permitted");
 if(process.argv.includes("--prepare-only")){
  if(process.argv.includes("--registry-only"))throw Error("Choose preparation or registry publishing, not both");
  await prepareRuntime();console.log("Prepared HU-only local runtime; no remote connection.");return;
 }
 const registryOnly=process.argv.includes("--registry-only"),root="/szakmester.hu/public_html",out="generated-artifacts/section-review-hu";
 const prepared=registryOnly?null:await prepareRuntime();
 const c=await connect(),files=[];
 try{
  await fs.mkdir(out,{recursive:true});
  if(registryOnly){
   const bytes=await fs.readFile("artifacts/szakmester/public/data/section-review.json");
   const parsed=JSON.parse(bytes);if(!parsed.routes||!Object.keys(parsed.routes).length)throw Error("Missing numbering references");
   files.push({name:"data/section-review.json",before:await read(c,root+"/data/section-review.json"),after:bytes});
  }else{
   const {runtime,version}=prepared;
   files.push({name:"js/section-review.js",before:await read(c,root+"/js/section-review.js"),after:runtime});
   const parityName="js/public-member-parity.js",parityBefore=await read(c,root+"/"+parityName);
   if(!parityBefore)throw Error("Missing public member renderer");
   let parity=parityBefore.toString();
   if(parity.includes('if(country==="hu"&&type==="workers")continue;'))parity=parity.replace('if(country==="hu"&&type==="workers")continue;','if(country==="hu")continue;');
   if(!parity.includes('if(country==="hu")continue;')){
    const loop='for(const type of ["workers","masters"]){';
    if(!parity.includes(loop))throw Error("Public member renderer changed; inspect before publishing");
    parity=parity.replace(loop,loop+'\n      if(country==="hu")continue;');
   }
   execFileSync("node",["--check"],{input:parity});
   files.push({name:parityName,before:parityBefore,after:Buffer.from(parity)});
   const memberLoaderName="js/worker-promo-ads-v1.js",memberLoaderBefore=await read(c,root+"/"+memberLoaderName);
   if(!memberLoaderBefore)throw Error("Missing public member loader");
   const memberLoader=memberLoaderBefore.toString().replace(/public-member-parity\.js\?v=[a-zA-Z0-9_-]+/g,"public-member-parity.js?v="+version);
   execFileSync("node",["--check"],{input:memberLoader});
   files.push({name:memberLoaderName,before:memberLoaderBefore,after:Buffer.from(memberLoader)});
    const probaBefore=await read(c,root+"/js/proba-test-ads.js");
    if(!probaBefore)throw Error("Missing original test-listing renderer");
    let proba=probaBefore.toString();
    if(!proba.includes("HU_HOME_STABLE_MOUNT")){
     const start='  const host=main();if(!host)return;',mount='   if(result){if(section.parentElement!==result)result.prepend(section);}';
     if(!proba.includes(start)||!proba.includes(mount))throw Error("Test renderer changed; review before publishing");
     proba=proba.replace(start,start+'\n  // HU_HOME_STABLE_MOUNT: one renderer owns initial placement.\n  const huHome=kind==="home"&&(["szakmester.hu","www.szakmester.hu"].includes(location.hostname)||base.pathname==="/szakmester/");\n  const huLayout=huHome?window.HuHomeMastersStrip:null,huParent=huLayout?.parent();\n  if(huHome&&!huParent)return;')
      .replace(mount,'   if(huHome){huLayout.prepare(section,huParent);if(section.parentElement!==huParent)huParent.append(section);}\n   else if(result){if(section.parentElement!==result)result.prepend(section);}');
    }
    execFileSync("node",["--check"],{input:proba});
    files.push({name:"js/proba-test-ads.js",before:probaBefore,after:Buffer.from(proba)});
    const workerName="js/hu-home-workers.js",workerBefore=await read(c,root+"/"+workerName);
    if(!workerBefore)throw Error("Missing original worker renderer");
    let workers=workerBefore.toString();
    if(!workers.includes("data-hu-latest-before-news")){
     const mount="shell.append(heading,link,content);section.append(shell);anchor.after(section);";
     if(!workers.includes(mount))throw Error("Worker renderer changed; inspect before publishing");
     workers=workers.replace(mount,'const stats=document.querySelector(".editorial-stats"),news=document.querySelector(".promotions-editorial");\n      const relocated=anchor.hasAttribute("data-hu-latest-before-news")||!!(news&&(anchor.compareDocumentPosition(news)&Node.DOCUMENT_POSITION_FOLLOWING));\n      const placement=relocated&&stats?.parentElement===anchor.parentElement?stats:anchor;\n      shell.append(heading,link,content);section.append(shell);placement.after(section);');
    }
    execFileSync("node",["--check"],{input:workers});
    files.push({name:workerName,before:workerBefore,after:Buffer.from(workers)});
    const refreshProba=text=>text.replace(/(proba-test-ads|hu-home-workers|worker-promo-ads-v1)\.js\?v=[a-zA-Z0-9_-]+/g,"$1.js?v="+version).replace(/(home-tips-trial-[a-f0-9]+\.js)(?:\?v=[a-zA-Z0-9_-]+)?/g,"$1?v="+version);
   const names=["index.html","regisztracio/index.html","munkakereso-jelentkezes.php","registration.php","munka-feladas.php","mester-adatlap-feladas.php","sos-mentoszolgalat.php","php/platform-ad-page-shell.php","php/master-suite-market-view.php"];
   for(const name of names){
    const before=await read(c,root+"/"+name);if(!before)continue;
     const source=refreshProba(before.toString());
     const after=Buffer.from(name.endsWith(".php")?php(source,version):html(source,version));
    if(name.endsWith(".php"))try{execFileSync("php",["-l"],{input:after});}catch(error){throw Error(name+": "+String(error.stdout||error.stderr||"PHP syntax error").slice(0,350));}
    files.push({name,before,after});
   }
   const tipScripts=new Set(files.flatMap(f=>f.before?.toString().match(/home-tips-trial-[a-f0-9]+\.js/g)||[]));
   if(!tipScripts.size)throw Error("No active home tips renderer found; inspect before publishing");
   for(const filename of tipScripts){
    const name="js/"+filename,before=await read(c,root+"/"+name);
    if(!before)throw Error("Missing active tips renderer: "+name);
    let text=before.toString();
    if(!text.includes("section[data-hu-latest-before-news]")){
     const anchor='document.querySelector(\'section[aria-labelledby="home-promotions-title"]\')';
     if(!text.includes(anchor))throw Error("Tips mount changed; inspect "+name);
     text=text.replace(anchor,'document.querySelector(\'section[data-hu-latest-before-news]\') || '+anchor);
    }
    execFileSync("node",["--check"],{input:text});
    files.push({name,before,after:Buffer.from(text)});
   }
   const name="js/platform-shell-v1.js",before=await read(c,root+"/"+name);
   if(before){
     let text=refreshProba(before.toString());
    if(text.includes("OWNER_SECTION_REVIEW"))text=text.replace(/section-review\.js\?v=[a-zA-Z0-9_-]+/g,"section-review.js?v="+version);
    else text+='\n/* OWNER_SECTION_REVIEW */\n(()=>{const s=document.currentScript;if(!s||document.querySelector("[data-section-review-loader]"))return;const n=document.createElement("script");n.src=new URL("section-review.js?v='+version+'",s.src).href;n.dataset.sectionReviewLoader="";document.head.appendChild(n);})();\n';
    execFileSync("node",["--check"],{input:text});files.push({name,before,after:Buffer.from(text)});
   }
  }
  const receipt=[];
  for(const f of files){
   if(f.before?.equals(f.after))continue;
   if((await read(c,root+"/"+f.name))?.toString("base64")!==f.before?.toString("base64"))throw Error("Concurrent live change");
   const backup=out+"/before/"+f.name;await fs.mkdir(path.dirname(backup),{recursive:true});if(f.before)await fs.writeFile(backup,f.before);
   const stage=root+"/"+f.name+".numbering-stage";
   try{await c.uploadFrom(Readable.from(f.after),stage);if(sha(await read(c,stage))!==sha(f.after))throw Error("Stage verification failed");await c.rename(stage,root+"/"+f.name);if(sha(await read(c,root+"/"+f.name))!==sha(f.after))throw Error("Readback failed");}finally{await c.remove(stage).catch(()=>{});}
   receipt.push({name:f.name,before:f.before?sha(f.before):null,after:sha(f.after)});
  }
  await fs.writeFile(out+(registryOnly?"/registry-release.json":"/release.json"),JSON.stringify({scope:"szakmester.hu numbering ONLY",at:new Date().toISOString(),files:receipt},null,2));
  console.log("PASS: HU numbering only; "+receipt.length+" files verified; no other website or advertising/content data changed.");
 }finally{c.close();}
}
if(require.main===module)run().catch(e=>{console.error(e.message);process.exitCode=1;});
module.exports={html,php};
