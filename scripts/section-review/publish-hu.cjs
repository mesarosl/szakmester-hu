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
async function run(){
 if(process.argv.slice(2).some(a=>a!=="--registry-only"))throw Error("HU numbering only; no other target is permitted");
 const registryOnly=process.argv.includes("--registry-only"),root="/szakmester.hu/public_html",out="generated-artifacts/section-review-hu";
 const c=await connect(),files=[];
 try{
  await fs.mkdir(out,{recursive:true});
  if(registryOnly){
   const bytes=await fs.readFile("artifacts/szakmester/public/data/section-review.json");
   const parsed=JSON.parse(bytes);if(!parsed.routes||!Object.keys(parsed.routes).length)throw Error("Missing numbering references");
   files.push({name:"data/section-review.json",before:await read(c,root+"/data/section-review.json"),after:bytes});
  }else{
   const runtime=await fs.readFile(__dirname+"/public.js"),version=sha(runtime).slice(0,12);
   execFileSync("node",["--check"],{input:runtime});
   await fs.copyFile(__dirname+"/public.js","artifacts/szakmester/public/js/section-review.js");
   files.push({name:"js/section-review.js",before:await read(c,root+"/js/section-review.js"),after:runtime});
   const names=["index.html","regisztracio/index.html","munkakereso-jelentkezes.php","registration.php","munka-feladas.php","mester-adatlap-feladas.php","sos-mentoszolgalat.php","php/platform-ad-page-shell.php","php/master-suite-market-view.php"];
   for(const name of names){
    const before=await read(c,root+"/"+name);if(!before)continue;
    const after=Buffer.from(name.endsWith(".php")?php(before.toString(),version):html(before.toString(),version));
    if(name.endsWith(".php"))try{execFileSync("php",["-l"],{input:after});}catch(error){throw Error(name+": "+String(error.stdout||error.stderr||"PHP syntax error").slice(0,350));}
    files.push({name,before,after});
   }
   const name="js/platform-shell-v1.js",before=await read(c,root+"/"+name);
   if(before){
    let text=before.toString();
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
