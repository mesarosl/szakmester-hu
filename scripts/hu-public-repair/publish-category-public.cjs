"use strict";
const fs=require("node:fs/promises"),path=require("node:path"),{Readable}=require("node:stream"),{spawnSync}=require("node:child_process");
const {connect}=require("../hu-cleanup/capture-at-copy.cjs"),{read,sha}=require("../daily-tips/remote.cjs");
const ROOT="/szakmester.hu/public_html",OUT="generated-artifacts/hu-category-icons-seo",PUBLIC="artifacts/szakmester/public";
const block="# BEGIN HU CRAWLABLE CATEGORY PAGES\nRewriteEngine On\nRewriteRule ^szakember-kategoria-mester-kategoriak-mestersegek-leirasai(?:/.*)?$ index.php [QSA,L]\n# END HU CRAWLABLE CATEGORY PAGES\n";
async function main(){
 const icons=JSON.parse(await fs.readFile(PUBLIC+"/data/hu-category-icons.json","utf8")).icons;
 const assetNames=icons.map(x=>x.src.slice(1));
 const names=[...assetNames,"data/hu-category-icons.json","js/hu-category-public.js","php/hu-route-integrity.php","php/hu-category-public.php","sitemap.php","index.php",".htaccess"];
 const entries=[];
 const sources=new Map();const c=await connect();
 try{
  for(const name of names.slice(assetNames.length))sources.set(name,await read(c,ROOT+"/"+name));
 }finally{c.close();}
 for(const name of names){
  let after=await fs.readFile(PUBLIC+"/"+name),before=sources.get(name)??null;
  if(name==="index.php"){
   const current=before?.toString()||"",marker="require_once __DIR__.'/php/owner-requested-seo.php';",line="require_once __DIR__.'/php/hu-category-public.php';";
   if(!current.includes(marker)||current.includes(line))throw Error("Unexpected live entry");
   after=Buffer.from(current.replace(marker,marker+"\n"+line));
  }
  if(name===".htaccess"){
   const current=before?.toString()||"",marker="# END HU DYNAMIC MASTER SITEMAP\n";
   if(!current.includes(marker)||current.includes("HU CRAWLABLE CATEGORY PAGES"))throw Error("Unexpected routing baseline");
   after=Buffer.from(current.replace(marker,marker+block));
  }
  if(before){
   const known=await fs.readFile(OUT+"/before/"+name).catch(()=>null);
   if(known&&!known.equals(before))throw Error("Live baseline changed during repair: "+name);
  }
  const dest=OUT+"/after/"+name;await fs.mkdir(path.dirname(dest),{recursive:true});await fs.writeFile(dest,after);
  if(before){const file=OUT+"/before/"+name;await fs.mkdir(path.dirname(file),{recursive:true});await fs.writeFile(file,before);}
  if(/\.(php|js)$/.test(name)){
   const php=name.endsWith(".php"),check=spawnSync(php?"php":"node",php?["-l"]:["--check"],{input:after,encoding:"utf8"});
   if(check.status)throw Error("Syntax validation: "+name+" "+check.stderr+check.stdout);
  }
  entries.push({name,before,after,asset:assetNames.includes(name)});
 }
 if(process.argv.includes("--prepare-only")){console.log("Prepared",icons.length,"icons and public category SEO; no live writes");return;}
 const setup=await connect();try{await setup.ensureDir(ROOT+"/ikonok/szakmak");}finally{setup.close();}
 async function publish(entry){
  for(let attempt=0;attempt<2;attempt++){
   const transfer=await connect();
   try{
    const target=ROOT+"/"+entry.name,current=await read(transfer,target);
    if(current?.equals(entry.after))return;
    if(entry.asset&&current)throw Error("Unreviewed existing icon: "+entry.name);
    if(!entry.asset&&(current?sha(current):null)!==(entry.before?sha(entry.before):null))throw Error("Concurrent change: "+entry.name);
    const stage=target+".category-public-stage";
    await transfer.uploadFrom(Readable.from(entry.after),stage);
    if(!(await read(transfer,stage))?.equals(entry.after))throw Error("Stage readback mismatch");
    await transfer.rename(stage,target);
    console.log("Published",entry.name);return;
   }catch(error){if(attempt||/Unreviewed|Concurrent/.test(error.message))throw error;}
   finally{transfer.close();}
  }
 }
 let cursor=0;
 await Promise.all([0,1,2,3].map(async()=>{while(cursor<assetNames.length)await publish(entries[cursor++]);}));
 for(const entry of entries.slice(assetNames.length))await publish(entry);
 await fs.writeFile(OUT+"/receipt.json",JSON.stringify({scope:"HU category icons, descriptions and crawler metadata; category records unchanged",
  files:entries.map(e=>({name:e.name,sha256:sha(e.after)}))},null,2));
 console.log("Completed",icons.length,"Hungarian-named standalone icons and live public category SEO");
}
main().catch(e=>{console.error("Category repair release stopped:",e.code||e.message);process.exitCode=1;});
