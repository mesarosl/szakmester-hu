"use strict";
const fs=require("node:fs/promises"),{Readable}=require("node:stream"),{execFileSync}=require("node:child_process");
const {connect,read,sha}=require("../daily-tips/remote.cjs");
const dir="artifacts/szakmester",root="/szakmester.hu/public_html",out="generated-artifacts/home-promotions";
const jsName="js/hu-home-promotions.js",imageName="images/szakmester-magyarorszag-kozos-munkalehetosegek.webp";
function inject(html,base,version){
 const tag='<script defer data-hu-home-promotions src="'+base+jsName+'?v='+version+'"></script>';
 const cleaned=html.replace(/<script\b[^>]*data-hu-home-promotions[^>]*>\s*<\/script>\s*/gi,"");
 if(!/<\/head>/i.test(cleaned))throw Error("Missing HTML head");
 return cleaned.replace(/<\/head>/i,tag+"\n</head>");
}
(async()=>{
 if(process.argv.slice(2).some(a=>a!=="--prepare-only"))throw Error("HU target only");
 const runtime=await fs.readFile(__dirname+"/community-action.js");
 execFileSync("node",["--check"],{input:runtime});
 const image=await fs.readFile(dir+"/public/"+imageName);
 if(image.length>300000)throw Error("Image must be optimized below 300 KB");
 const version=sha(Buffer.concat([runtime,image])).slice(0,12);
 await fs.mkdir(dir+"/public/js",{recursive:true});
 await fs.writeFile(dir+"/public/"+jsName,runtime);
 const indexPath=dir+"/index.html",local=await fs.readFile(indexPath,"utf8");
 // Vite adds BASE_PATH to public /js URLs itself; including it here doubles it.
 await fs.writeFile(indexPath,inject(local,"/",version));
 if(process.argv.includes("--prepare-only")){console.log("Prepared HU-only promotion runtime, optimized image and preview loader.");return;}
 const c=await connect();
 try{
  const beforeIndex=await read(c,root+"/index.html");
  if(!beforeIndex)throw Error("Missing live index");
  const entries=[
   {name:imageName,after:image},
   {name:jsName,after:runtime},
   {name:"index.html",after:Buffer.from(inject(beforeIndex.toString(),"/",version))}
  ];
  await fs.mkdir(out+"/before",{recursive:true});
  await fs.writeFile(out+"/before/index.html",beforeIndex);
  for(const e of entries)e.before=e.name==="index.html"?beforeIndex:await read(c,root+"/"+e.name);
  const receipt=[];
  for(const e of entries){
   if(e.before?.equals(e.after))continue;
   const current=await read(c,root+"/"+e.name);
   if((current===null)!==(e.before===null)||(current&&sha(current)!==sha(e.before)))throw Error("Concurrent live change: "+e.name);
   const stage=root+"/"+e.name+".promotion-stage";
   try{
    await c.uploadFrom(Readable.from(e.after),stage);
    if(sha(await read(c,stage))!==sha(e.after))throw Error("Stage mismatch: "+e.name);
    await c.rename(stage,root+"/"+e.name);
    if(sha(await read(c,root+"/"+e.name))!==sha(e.after))throw Error("Readback mismatch: "+e.name);
   }finally{await c.remove(stage).catch(()=>{});}
   receipt.push({name:e.name,sha:sha(e.after)});
  }
  await fs.writeFile(out+"/release.json",JSON.stringify({domain:"szakmester.hu",version,files:receipt},null,2));
  console.log("PASS: HU section 1.50 image, scoped runtime and loader published; readbacks verified; existing content and all other countries untouched.");
 }finally{c.close();}
})().catch(e=>{console.error(e.message);process.exitCode=1;});
