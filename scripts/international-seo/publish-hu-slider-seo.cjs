"use strict";
const fs=require("node:fs/promises"),{execFileSync}=require("node:child_process"),{Readable}=require("node:stream");
const {connect,read,sha}=require("../daily-tips/remote.cjs");
(async()=>{
 const baseline=JSON.parse(await fs.readFile("/tmp/hu-slider-baselines.json","utf8"));
 const c=await connect(),root="/szakmester.hu/public_html/",base="artifacts/szakmester/public/",plans=[];
 try{
  for(const name of ["js/hu-slider-seo.js","services/HuSliderSeo.php","api/banners.php","slider-kepek-meta.php","slider-kepek-sitemap.php","php/international-seo/render.php","robots.txt"]){
   const before=await read(c,root+name),local=await fs.readFile(base+name);let next=local;
   if(before?.equals(local))continue;
   if(name==="php/international-seo/render.php"){
    if(!before)throw Error("Missing live renderer");
    if(before.includes("require_once dirname(__DIR__,2).'/services/HuSliderSeo.php';"))continue;
    if(sha(before)!==baseline[name])throw Error("Concurrent renderer edit");
    const marker="    /* END_HU_SEARCH_INTENT_FINAL_AUTHORITY */";
    if(before.toString().split(marker).length!==2)throw Error("Ambiguous final SEO hook");
    const hook="        require_once dirname(__DIR__,2).'/services/HuSliderSeo.php';\n        $result=\\HuSliderSeo::document($result,$c['path'],$c['canonical'],$c['private']||!empty($queryForHu));\n";
    next=Buffer.from(before.toString().replace(marker,hook+marker));
   }else if(name==="robots.txt"){
    const line="Sitemap: https://www.szakmester.hu/slider-kepek-sitemap.php";
    if(before?.includes(line))continue;
    if(!before||sha(before)!==baseline[name])throw Error("Concurrent robots edit");
    next=before.includes(line)?before:Buffer.from(before.toString().trimEnd()+"\n"+line+"\n");
   }else if(name==="api/banners.php"){
    if(!before||sha(before)!==baseline[name])throw Error("Concurrent banner API edit");
    const original=execFileSync("git",["show","HEAD:"+base+name]);
    if(sha(original)!==sha(before))throw Error("Banner projection differs from inspected source");
   }else if(name==="services/HuSliderSeo.php"&&before){
    const inspected=await fs.readFile("/tmp/hu-slider-service-before.php");
    if(sha(inspected)!==sha(before))throw Error("Concurrent slider service edit");
   }else if(before&&!before.equals(next))throw Error("Unrelated existing file: "+name);
   if(before?.equals(next))continue;
   if(name.endsWith(".php"))execFileSync("php",["-l"],{input:next});
   if(name.endsWith(".js"))execFileSync("node",["--check"],{input:next});
   plans.push({name,before,next});
  }
  console.log("Validated "+plans.length+" HU-only files. No image, account, category or ad-data replacement.");
  if(!process.argv.includes("--live"))return;
  const backup=await fs.mkdtemp("/tmp/hu-slider-release-");await fs.chmod(backup,0o700);
  for(const p of plans){
   const current=await read(c,root+p.name);
   if((current?sha(current):null)!==(p.before?sha(p.before):null))throw Error("Concurrent edit: "+p.name);
   if(p.before)await fs.writeFile(backup+"/"+p.name.replaceAll("/","__"),p.before,{mode:0o600});
  }
  for(const p of plans){
   const stage=root+p.name+".slider-stage";
   try{
    await c.uploadFrom(Readable.from(p.next),stage);
    if(sha(await read(c,stage))!==sha(p.next))throw Error("Stage mismatch: "+p.name);
    await c.rename(stage,root+p.name);
    if(sha(await read(c,root+p.name))!==sha(p.next))throw Error("Readback mismatch: "+p.name);
    console.log("Verified "+p.name);
   }finally{await c.remove(stage,true).catch(()=>{});}
  }
 }finally{c.close();}
})().catch(error=>{console.error(error.message);process.exitCode=1;});
