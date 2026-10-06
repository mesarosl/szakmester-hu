"use strict";
const {rows,children,slug}=require("./approved.cjs");
const normal=s=>s.normalize("NFD").replace(/\p{M}/gu,"").toLowerCase().replace(/[^\p{L}\p{N}]/gu,"");
// Known legacy service/occupation spellings, not fuzzy similarity or category merging.
const legacy={
  betonozo:["betonozas"],"szobafesto-mazolo":["festo-mazolo","festomazolo","szobafesto","festes"],
  "gipszkarton-szerelo":["gipszkartonos","gipszkartonozas","gipszkarton-szereles"],
  burkolo:["burkolo","burkolas"],tapetazo:["tapetazo","tapetazas"],
  "viz-gaz-futesszerelo":["viz-gaz-futes-szerelo","viz-gaz-futes"],
  klimaszerelo:["klimaszerelo","klimaszereles"],
  "csatornatisztito-dugulaselharito":["dugulaselharitas"],
  autodiagnoszta:["diagnosztika","autodiagnosztika"],
  "autoklima-szervizes":["autoklima-szerelo","autoklima"],
  "autocsomagolo-foliazo":["autofoliazo","autofolias","autofoliazas"],
  "chiptuning-programozo":["chiptuning","chip-tuning"],
  "szoftverfejleszto-programozo":["programozo","szoftverfejleszto"],
};
function seed(existing,oldChildren,translations,locale){
  if(!Array.isArray(existing)||!Array.isArray(oldChildren))throw new Error("INVALID_BASELINE");
  const result=structuredClone(existing),specialties=structuredClone(oldChildren),mapping={};
  const used=new Set(result.map(r=>r.slug)),childKeys=new Set(specialties.map(c=>c.parentSlug+"/"+c.slug));
  const claimed=new Set();
  let nextId=Math.max(0,...existing.map(r=>Number(r.id)||0))+1;
  for(const role of rows){
    const names={hu:role.name,...Object.fromEntries(Object.entries(translations).map(([l,d])=>[l,d[role.code]]))};
    if(!names[locale])throw new Error("MISSING_TRANSLATION");
    const wanted=normal(names[locale]);
    const found=result.find(r=>!claimed.has(r.slug)&&r.isActive===true&&r.group===role.group&&
      (r.slug===role.code||(legacy[role.code]||[]).some(alias=>r.slug===alias||r.slug.startsWith(alias+"-"))||
      [r.name,...(Array.isArray(r.aliases)?r.aliases.filter(a=>typeof a==="string"):[])].some(n=>normal(n)===wanted)));
    if(found){
      claimed.add(found.slug);mapping[role.code]=found.slug;
      // Metadata only in the independent worker copy; no legacy field is changed.
      found.professionCode ??= role.code;
      found.name_hu ??= names.hu;found.name_pl ??= names.pl;found.name_de ??= names.de;
      found.names ??= names;
      found.urlSlugs ??= Object.fromEntries(Object.entries(names).map(([l,n])=>[l,slug(n,l)]));
      if(role.code==="eperszedo")found.urlSlugs.hu="eperszedo-szezonalis-munka";
      continue;
    }
    const id="worker-"+role.code;
    if(used.has(id))throw new Error("WORKER_SLUG_COLLISION");
    used.add(id);claimed.add(id);mapping[role.code]=id;
    result.push({id:nextId++,slug:id,name:names[locale],group:role.group,isActive:true,
      sortOrder:Math.max(0,...existing.filter(r=>r.group===role.group).map(r=>Number(r.sortOrder)||0))+1,
      icon:role.group==="haz"?"hammer":role.group==="auto"?"car":"briefcase",
      professionCode:role.code,name_hu:names.hu,name_pl:names.pl,name_de:names.de,names,
      urlSlugs:{...Object.fromEntries(Object.entries(names).map(([l,n])=>[l,slug(n,l)])),
        ...(role.code==="eperszedo"?{hu:"eperszedo-szezonalis-munka"}:{})}});
  }
  for(const c of children){
    const parent=mapping[c.parent],name=locale==="hu"?c.name:translations[locale][c.code];
    if(!name)throw new Error("MISSING_CHILD_TRANSLATION");
    const found=specialties.find(r=>r.parentSlug===parent&&normal(r.name)===normal(name));
    if(found){
      found.professionCode??=c.code;
      found.names??={hu:c.name,...Object.fromEntries(Object.entries(translations).map(([l,d])=>[l,d[c.code]]))};
      found.urlSlugs??={...Object.fromEntries(Object.entries(found.names).map(([l,n])=>[l,slug(n,l)])),hu:c.code};
      continue;
    }
    const key=parent+"/"+c.code;
    if(childKeys.has(key))throw new Error("CHILD_SLUG_COLLISION");
    const names={hu:c.name,...Object.fromEntries(Object.entries(translations).map(([l,d])=>[l,d[c.code]]))};
    childKeys.add(key);specialties.push({parentSlug:parent,slug:c.code,professionCode:c.code,name,keywords:"",
      names,urlSlugs:{...Object.fromEntries(Object.entries(names).map(([l,n])=>[l,slug(n,l)])),hu:c.code}});
  }
  return {professions:result,subcategories:specialties,mapping};
}
module.exports={seed,normal};
