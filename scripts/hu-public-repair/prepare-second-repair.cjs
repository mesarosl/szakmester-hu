"use strict";
const fs=require("node:fs/promises"),path=require("node:path"),{execFileSync}=require("node:child_process");
const {connect,read,sha}=require("../daily-tips/remote.cjs"),patch=require("./second-repair-transforms.cjs");
const out="generated-artifacts/hu-second-repair",local="artifacts/szakmester/public",root="/szakmester.hu/public_html";
(async()=>{
 const baseline=JSON.parse(await fs.readFile(out+"/baseline.json","utf8")),known=new Map(baseline.files.map(f=>[f.name,f.hash])),entries=[];
 const sources=[
  ["php/hu-route-integrity.php"],["php/contact-input.php"],["php/public-stats.php"],["js/hu-function-repairs-v2.js"],
  ["php/master-suite-market-view.php",patch.market],["php/international-seo/render.php",patch.seo],
  ["php/contact.php",patch.contact],["index.php",patch.index],[".htaccess",patch.htaccess]
 ];
 const ftp=await connect();
 try{
  for(const [name,transform] of sources){
   const before=await read(ftp,root+"/"+name);
   if(known.has(name)&&(before?sha(before):null)!==known.get(name))throw Error("Baseline changed: "+name);
   if(!transform&&before)throw Error("New dependency already exists; inspect: "+name);
   const bytes=transform?Buffer.from(transform(before.toString())):await fs.readFile(local+"/"+name);
   if(name.endsWith(".php"))execFileSync("php",["-l"],{input:bytes,encoding:"utf8"});
   if(name.endsWith(".js"))execFileSync("node",["--check"],{input:bytes,encoding:"utf8"});
   await fs.mkdir(path.dirname(out+"/staged/"+name),{recursive:true});
   await fs.writeFile(out+"/staged/"+name,bytes);
   entries.push({name,before:before?sha(before):null,after:sha(bytes),bytes:bytes.length});
  }
  for(const name of ["data/categories.json","admin-data/subcategories.json"]){
   if(await ftp.size(root+"/"+name)<2)throw Error("Missing catalogue dependency");
  }
  await fs.writeFile(out+"/changes.json",JSON.stringify(entries,null,2));
  console.log("Prepared and linted:",entries.map(e=>e.name));
 }finally{ftp.close();}
})().catch(e=>{console.error(e.message);process.exitCode=1;});
