"use strict";
const fs=require("node:fs/promises"),path=require("node:path"),{Readable}=require("node:stream"),{execFileSync}=require("node:child_process");
const {connect,read,sha}=require("../daily-tips/remote.cjs");
const root="/szakmester.hu/public_html",local="artifacts/szakmester/public",out="generated-artifacts/hu-full-functionality/release";
const address="8101 Gratkorn";
const loader=`(()=>{const current=document.currentScript;if(!current||document.querySelector("[data-hu-contact-address]"))return;const script=document.createElement("script");script.src=new URL("hu-contact-address.js?v=1",current.src).href;script.dataset.huContactAddress="";document.head.append(script);})();\n`;
(async()=>{
 const c=await connect();c.prepareTransfer=ftpPasv(c);
 try{
  const entries=[];
  async function change(name,transform,optional=false){
   const before=await read(c,root+"/"+name);
   if(!before&&optional)return;
   const after=Buffer.from(await transform(before));
   if(before?.equals(after))return;
   entries.push({name,before,after});
  }
  await change("js/hu-contact-address.js",()=>fs.readFile(local+"/js/hu-contact-address.js"));
  await change("js/hu-content-completion.js",before=>{
   if(!before)throw Error("Missing live content runtime");
   return before.includes("data-hu-contact-address")?before:loader+before.toString();
  });
  await change("api/content.php",before=>{
   if(!before)throw Error("Missing content API");
   const text=before.toString();
   if(!/'address'\s*=>\s*'[^']*'/.test(text))throw Error("Content address default boundary changed");
   return text.replace(/('address'\s*=>\s*)'[^']*'/,"$1'"+address+"'");
  });
  await change("admin-data/site-config.json",before=>{
   const config=JSON.parse(before.toString());
   if(!config||Array.isArray(config)||typeof config!=="object")throw Error("Invalid live site configuration");
   config.address=address;return JSON.stringify(config,null,2)+"\n";
  },true);
  await change("php/sos-view.php",before=>{
   if(!before)throw Error("Missing SOS view");
   return before.toString().replace(/<link\b[^>]*href=["']\/css\/master-finder-slider\.css(?:\?[^"']*)?["'][^>]*>\s*\n?/g,"");
  });
  await change("css/sos.css",before=>{
   if(!before)throw Error("Missing SOS stylesheet");
   return before.toString().replace(/@import\s+url\(["']https:\/\/fonts\.googleapis\.com\/css2\?family=Inter[^"']*["']\);\s*\n?/g,"");
  });
  await change("index.html",before=>{
   if(!before||!before.includes("hu-content-completion.js"))throw Error("Missing content loader");
   return before.toString().replace(/(js\/hu-content-completion\.js)(?:\?[^"'<> ]*)?/g,"$1?v=hu-functions-20261102");
  });
  for(const e of entries){
   if(e.name.endsWith(".php"))execFileSync("php",["-l"],{input:e.after,stdio:["pipe","pipe","pipe"]});
   if(e.name.endsWith(".js"))execFileSync("node",["--check"],{input:e.after,stdio:["pipe","pipe","pipe"]});
   if(e.before){await fs.mkdir(path.dirname(out+"/before/"+e.name),{recursive:true});await fs.writeFile(out+"/before/"+e.name,e.before);}
  }
  for(const e of entries){const actual=await read(c,root+"/"+e.name);if(e.before?!actual?.equals(e.before):actual!==null)throw Error("Concurrent live change: "+e.name);}
  const receipt=[];
  for(const e of entries){
   const actual=await read(c,root+"/"+e.name);
   if(e.before?!actual?.equals(e.before):actual!==null)throw Error("Concurrent live change: "+e.name);
   const stage=root+"/"+e.name+".hu-functions-stage";
   try{
    await c.uploadFrom(Readable.from(e.after),stage);
    if(!(await read(c,stage))?.equals(e.after))throw Error("Stage readback mismatch: "+e.name);
    await c.rename(stage,root+"/"+e.name);
    if(!(await read(c,root+"/"+e.name))?.equals(e.after))throw Error("Published readback mismatch: "+e.name);
   }finally{await c.remove(stage).catch(()=>{});}
   receipt.push({name:e.name,sha:sha(e.after)});console.log("LIVE VERIFIED",e.name);
  }
  await fs.mkdir(out,{recursive:true});
  await fs.writeFile(out+"/receipt.json",JSON.stringify({scope:"HU postal contact address and unused SOS external font requests",files:receipt},null,2));
 }finally{c.close();}
})().catch(e=>{console.error("HU repair release failed:",e.code||e.message);process.exitCode=1});
function ftpPasv(client){
 const {enterPassiveModeIPv4}=require("../node_modules/basic-ftp");
 return ftp=>enterPassiveModeIPv4(ftp);
}
