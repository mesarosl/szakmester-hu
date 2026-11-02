"use strict";
const fs=require("node:fs/promises"),path=require("node:path"),{Readable}=require("node:stream"),{execFileSync}=require("node:child_process");
const {connect,read,sha}=require("../daily-tips/remote.cjs");
const out="generated-artifacts/hu-performance",root="/szakmester.hu/public_html";
async function main(){
 const previous=JSON.parse(await fs.readFile("generated-artifacts/hu-live-launch/receipt.json"));
 if((await fetch("https://www.szakmester.hu/"+previous.backup+"/manifest.json")).status!==403)throw Error("Protected backup unavailable");
 const backup=previous.backup+"/performance-"+Date.now(),c=await connect(),receipt={at:new Date().toISOString(),backup,changes:[]};
 try{
  // Activate the map controller before the document that reserves its space.
  for(const file of ["js/map-finder.js","munka-feladas.php","php/hu-category-public.php"]){
   const before=await read(c,root+"/"+file);if(!before)throw Error("Missing live source: "+file);
   const local=await fs.readFile("artifacts/szakmester/public/"+file,"utf8");let text=before.toString();
   if(file==="js/map-finder.js"){
    const anchor='    else if (original) original.insertAdjacentElement("beforebegin", root);';
    if(!text.includes(anchor)||text.includes('root.dataset.huReservedMap'))throw Error("Map mount contract changed");
    const block=local.slice(local.indexOf('    else if(main.querySelector("[data-hu-map-reserve]"))'),local.indexOf(anchor));
    if(!block.includes("replaceWith(root)"))throw Error("Map candidate missing");
    text=text.replace(anchor,block+anchor);
   }else if(file==="munka-feladas.php"){
    const css=local.match(/<style data-hu-map-reserve-style>[\s\S]*?<\/style>/)?.[0];
    const heading="<h1>Munka meghirdetése</h1>";
    if(!css||!text.includes(heading)||text.includes("data-hu-map-reserve-style"))throw Error("Job form contract changed");
    text=text.replace('<script defer data-master-new-advertisers',css+'\n<script defer data-master-new-advertisers');
    text=text.replace(heading,heading+'<div data-hu-map-reserve role="status">Térkép és kereső betöltése…</div>');
    const refs=text.match(/src="\/js\/map-finder\.js\?v=[^"]+"/g)||[];
    if(refs.length!==1)throw Error("Native map cache reference changed");
    text=text.replace(refs[0],`src="/js/map-finder.js?v=<?= (int) filemtime(__DIR__.'/js/map-finder.js') ?>"`);
   }else{
    const anchor="        $end=stripos($html,'</head>');",start=local.indexOf("        // Start the actual search data/controller");
    const block=local.slice(start,local.indexOf(anchor));
    if(start<0||!text.includes(anchor)||text.includes("data-hu-first-paint")||!block.includes("fetchpriority"))throw Error("Shared document contract changed");
    text=text.replace(anchor,block+anchor);
   }
   const candidate=Buffer.from(text),dest=out+"/patch/"+file;await fs.mkdir(path.dirname(dest),{recursive:true,mode:0o700});await fs.writeFile(dest,candidate,{mode:0o600});
   execFileSync(file.endsWith(".php")?"php":"node",file.endsWith(".php")?["-l",dest]:["--check",dest],{stdio:"pipe"});
   await c.ensureDir(root+"/"+backup+"/"+path.dirname(file));await c.uploadFrom(Readable.from(before),root+"/"+backup+"/"+file);
   if(sha(await read(c,root+"/"+backup+"/"+file))!==sha(before))throw Error("Backup readback mismatch");
   const staged=root+"/"+file+".performance-stage";await c.uploadFrom(Readable.from(candidate),staged);
   if(sha(await read(c,staged))!==sha(candidate))throw Error("Stage readback mismatch");
   await c.rename(staged,root+"/"+file);
   if(sha(await read(c,root+"/"+file))!==sha(candidate))throw Error("Live readback mismatch");
   await fs.writeFile("artifacts/szakmester/public/"+file,candidate);
   receipt.changes.push({file,before:sha(before),after:sha(candidate)});
   await fs.writeFile(out+"/release.json",JSON.stringify(receipt,null,2),{mode:0o600});console.log("Verified performance release:",file);
  }
 }finally{c.close();}
}
main().catch(e=>{console.error(e.message);process.exitCode=1;});
