"use strict";
const fs=require("node:fs/promises"),{Readable}=require("node:stream"),{execFileSync}=require("node:child_process");
const {connect,read,sha}=require("../daily-tips/remote.cjs");
const base="artifacts/szakmester/public/",root="/szakmester.hu/public_html/";
const own=["php/hu-employment-core.php","php/hu-employment-search.php","php/hu-employment-offers.php",
 "admin/hu-employment-admin.php","js/hu-employment-map.js","css/hu-employment-map.css","data/hu-employment-settlements.json",
 ...["allaskeresok-nyugdijas-fiatalok-munkasok","munkaltatok-sikeres-vallalkozok"].flatMap(n=>[800,1600].map(s=>`images/szakmester-magyarorszag-${n}-${s}.webp`))];
function spliceOnce(content,needle,replacement){if(content.split(needle).length!==2)throw Error("Ambiguous live hook");return content.replace(needle,replacement);}
(async()=>{
 const baseline=JSON.parse(await fs.readFile("/tmp/hu-employment-baselines.json","utf8")),c=await connect(),plans=[];
 try{
  for(const name of [...own,...Object.keys(baseline.files)]){
   const before=await read(c,root+name),local=await fs.readFile(base+name);let next=local;
   if(before?.equals(local))continue;
   if(baseline.files[name]){
    if(!before)throw Error("Missing live source: "+name);
    const source=(await fs.readFile(baseline.dir+"/"+name.replaceAll("/","__"))).toString();
    if(name==="admin/index.php"){
     const needle="elseif ($tab === 'workers'):";
     next=Buffer.from(spliceOnce(source,needle,needle+"\n  require __DIR__.'/hu-employment-admin.php';"));
    }else if(name==="php/international-seo/render.php"){
     const hook=local.toString().match(/        \/\* BEGIN_HU_EMPLOYMENT_MAP \*\/[\s\S]*?        \/\* END_HU_EMPLOYMENT_MAP \*\//)?.[0];
     if(!hook)throw Error("Missing employment asset hook");
     const needle="    /* END_HU_SEARCH_INTENT_FINAL_AUTHORITY */";
     next=Buffer.from(spliceOnce(source,needle,hook+"\n"+needle));
    }else if(name==="php/public-workers.php"){
     const needle="    $public['desiredCategorySlugs'] = $public['categorySlugs'] ?? [];";
     const addition=local.toString().match(/    \/\/ Location comes only[\s\S]*?(?=    \$public\['desiredCategorySlugs'\])/)[0];
     next=Buffer.from(spliceOnce(source,needle,addition+needle));
    }else if(name==="services/HuSliderSeo.php"){
     // This owned module was inspected byte-for-byte before extending its public artwork list.
     const original=await fs.readFile(baseline.dir+"/"+name.replaceAll("/","__"));
     if(sha(original)!==sha(before))throw Error("Slider catalogue changed");
    }
    if(before.equals(next))continue;
    if(sha(before)!==baseline.files[name])throw Error("Concurrent live edit: "+name);
   }else if(before&&baseline.published?.[name]!==sha(before))throw Error("Existing unowned file differs: "+name);
   if(name.endsWith(".php"))execFileSync("php",["-l"],{input:next,stdio:["pipe","ignore","pipe"]});
   if(name.endsWith(".js"))execFileSync("node",["--check"],{input:next});
   plans.push({name,before,next});
  }
  console.log(`Validated ${plans.length} targeted HU files; no account, category, ad or private-data file is replaced.`);
  if(!process.argv.includes("--live"))return;
  for(const p of plans)if((await read(c,root+p.name))?.toString("hex")!==p.before?.toString("hex"))throw Error("Concurrent edit: "+p.name);
  for(const p of plans){
   const stage=root+p.name+".employment-stage";
   try{
    await c.uploadFrom(Readable.from(p.next),stage);
    if(sha(await read(c,stage))!==sha(p.next))throw Error("Staged file mismatch: "+p.name);
    await c.rename(stage,root+p.name);
    if(sha(await read(c,root+p.name))!==sha(p.next))throw Error("Live readback mismatch: "+p.name);
    console.log("Verified "+p.name);
    baseline.published??={};baseline.published[p.name]=sha(p.next);
    await fs.writeFile("/tmp/hu-employment-baselines.json",JSON.stringify(baseline),{mode:0o600});
   }finally{await c.remove(stage,true).catch(()=>{});}
  }
 }finally{c.close();}
})().catch(e=>{console.error(e.message);process.exitCode=1;});
