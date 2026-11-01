"use strict";
const fs=require("node:fs/promises"),path=require("node:path"),{spawnSync}=require("node:child_process");
const OUT="generated-artifacts/hu-category-icons-seo",PUBLIC="artifacts/szakmester/public";
async function main(){
 const rows=JSON.parse(await fs.readFile(OUT+"/before/data/categories.json","utf8")).filter(x=>x.isActive!==false);
 const files=[...new Set(rows.filter(x=>/^icons\/categories\/\d+\.svg$/.test(x.icon)).map(x=>x.icon))];
 let cursor=0;
 await Promise.all(Array.from({length:6},async()=>{while(cursor<files.length){
  const name=files[cursor++],response=await fetch("https://www.szakmester.hu/"+name,{signal:AbortSignal.timeout(30000)});
  if(!response.ok||!response.headers.get("content-type")?.includes("svg"))throw Error("Original icon unavailable: "+name);
  const bytes=Buffer.from(await response.arrayBuffer()),dest=OUT+"/before/"+name;
  await fs.mkdir(path.dirname(dest),{recursive:true});await fs.writeFile(dest,bytes);
 }}));
 const result=spawnSync("python3",["scripts/hu-public-repair/build-category-icons.py"],{encoding:"utf8"});
 if(result.status)throw Error(result.stderr||result.stdout);
 console.log(result.stdout.trim());
}
main().catch(e=>{console.error("Icon build stopped:",e.message);process.exitCode=1;});
