"use strict";
// Add exactly the owner's approved HU worker category; never replace a catalogue.
const fs=require("node:fs/promises"),path=require("node:path"),assert=require("node:assert/strict"),{Readable}=require("node:stream");
const {connect}=require("../hu-cleanup/capture-at-copy.cjs"),{read,sha}=require("../daily-tips/remote.cjs");
const id=1151,slug="worker-egyeb-munkak";
const names={hu:"Egyéb munkák",nl:"Overige werkzaamheden",pl:"Inne prace",de:"Sonstige Arbeiten",ro:"Alte activități",it:"Altri lavori",hr:"Ostali poslovi",bs:"Ostali poslovi",sl:"Druga dela","sr-Latn":"Ostali poslovi","sr-Cyrl":"Остали послови",me:"Ostali poslovi",mk:"Други работи"};
const files=["data/worker-professions.json","data/worker-promo-ads.json"];
function append(rows,promo=false){
 assert(Array.isArray(rows),"Worker category list must be an array");
 const old=rows.find(r=>r.slug===slug||r.id===id);
 if(old){
  assert(old.slug===slug&&old.id===id&&((old.names||{}).hu||old.name)===names.hu,"Category ID or slug is already assigned");
  return rows;
 }
 const item=promo?{id,slug,names}:{id,slug,name:names.hu,group:"egyeb",isActive:true,
  sortOrder:Math.max(0,...rows.filter(r=>r.group==="egyeb").map(r=>Number(r.sortOrder)||0))+1,
  icon:"briefcase",professionCode:"egyeb-munkak",name_hu:names.hu,name_pl:names.pl,name_de:names.de,names,
  urlSlugs:{hu:"egyeb-munkak"},aliases:[]};
 return [...rows,item];
}
function transform(name,before){
 const data=JSON.parse(before.toString()),old=structuredClone(data);
 if(name===files[0]){
  const result=append(data);
  assert.deepEqual(result.filter(r=>r.slug!==slug),old.filter(r=>r.slug!==slug));
  return Buffer.from(JSON.stringify(result)+"\n");
 }
 const categories=append(data.categories,true);
 assert.deepEqual(categories.filter(r=>r.slug!==slug),old.categories.filter(r=>r.slug!==slug));
 data.categories=categories;
 assert.deepEqual(data.records,old.records,"Demo advertisements must remain unchanged");
 return Buffer.from(JSON.stringify(data)+"\n");
}
async function main(){
 if(process.argv.includes("--prepare")){
  for(const name of files){
   const file="artifacts/szakmester/public/"+name,before=await fs.readFile(file),after=transform(name,before);
   if(!before.equals(after))await fs.writeFile(file,after);
   console.log("Prepared HU "+name);
  }
  // Keep the existing offline label dictionary able to rebuild this HU dataset.
  // This dictionary update does not publish a category on another country's site.
  const labelFile="scripts/worker-promo-ads/details-labels.json";
  const labels=JSON.parse(await fs.readFile(labelFile,"utf8"));
  for(const [language,entry]of Object.entries(labels)){
   if(!entry||typeof entry!=="object"||!entry.categories)continue;
   assert(names[language],"Missing existing dictionary language");
   const previous=entry.categories[String(id)];
   assert(previous===undefined||previous===names[language],"Existing translated category collision");
   entry.categories[String(id)]=names[language];
  }
  await fs.writeFile(labelFile,JSON.stringify(labels,null,2)+"\n");
  return;
 }
 if(!process.argv.includes("--live"))throw Error("Choose --prepare or explicit --live");
 const c=await connect(),root="/szakmester.hu/public_html/",out="generated-artifacts/hu-other-work";
 try{
  const plans=[];
  for(const name of files){
   const before=await read(c,root+name);
   if(!before)throw Error("Missing authoritative HU category file");
   const after=transform(name,before);
   if(!before.equals(after))plans.push({name,before,after});
  }
  for(const p of plans){
   const backup=out+"/before/"+p.name;await fs.mkdir(path.dirname(backup),{recursive:true});await fs.writeFile(backup,p.before);
   if(sha(await read(c,root+p.name))!==sha(p.before))throw Error("Concurrent HU category edit; no overwrite");
   const stage=root+p.name+".other-work-stage";
   try{
    await c.uploadFrom(Readable.from(p.after),stage);
    if(sha(await read(c,stage))!==sha(p.after))throw Error("Staged category mismatch");
    // Recheck immediately before the atomic replacement.
    if(sha(await read(c,root+p.name))!==sha(p.before))throw Error("Concurrent category change");
    await c.rename(stage,root+p.name);
    if(sha(await read(c,root+p.name))!==sha(p.after))throw Error("Category readback mismatch");
   }finally{await c.remove(stage,true).catch(()=>{});}
   console.log("Verified HU additive category update: "+p.name);
  }
  await fs.mkdir(out,{recursive:true});await fs.writeFile(out+"/receipt.json",JSON.stringify(plans.map(p=>({name:p.name,sha:sha(p.after)})),null,2));
 }finally{c.close();}
}
module.exports={append,transform,id,slug};
if(require.main===module)main().catch(e=>{console.error(e.message);process.exitCode=1;});
