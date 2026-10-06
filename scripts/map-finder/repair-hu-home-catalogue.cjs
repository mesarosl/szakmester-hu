"use strict";
const fs=require("node:fs/promises"),path=require("node:path");
const {connect,read,sha}=require("../daily-tips/remote.cjs");
const root="/szakmester.hu/public_html/",out="/tmp/hu-home-catalogue-fix";
async function run(){
  const c=await connect();
  try{
    const before=await read(c,root+"data/map-finder-config.json");
    const catalogue=await read(c,root+"data/categories.json");
    if(!before||!catalogue)throw Error("LIVE_CATALOGUE_UNAVAILABLE");
    const config=JSON.parse(before),rows=JSON.parse(catalogue);
    if(config.site!=="szakmester"||config.codes?.length!==1||config.codes[0]!=="hu"
      ||!Array.isArray(config.variants?.hu?.categories)||!Array.isArray(rows))throw Error("CONFIG_SHAPE_CHANGED");
    const old=config.variants.hu.categories;
    const active=rows.filter(r=>r.isActive);
    if(active.length<old.length||active.length<190||new Set(active.map(r=>r.slug)).size!==active.length)throw Error("ACTIVE_CATALOGUE_INVALID");
    const bySlug=new Map(active.map(r=>[r.slug,r]));
    if(old.some(r=>!bySlug.has(r.id)||!r.aliases.includes(String(bySlug.get(r.id).id))))throw Error("OLD_CATEGORY_ID_CHANGED");
    if(active.some(r=>!Number.isInteger(r.id)||typeof r.slug!=="string"||typeof r.name!=="string"
      ||!r.name.trim()||!["haz","auto","egyeb"].includes(r.group)))throw Error("NEW_CATEGORY_INVALID");
    config.variants.hu.categories=active.map(r=>({id:String(r.slug),name:r.name,aliases:[String(r.id),r.slug]}));
    const next=Buffer.from(JSON.stringify(config));
    await fs.mkdir(out,{recursive:true,mode:0o700});
    const local=path.join(out,"map-finder-config.json");await fs.writeFile(local,next,{mode:0o600});
    const manifest=[{site:"szakmester",remote:"data/map-finder-config.json",local,expected:sha(before),sha:sha(next)}];
    await fs.writeFile(path.resolve(__dirname,"../../artifacts/szakmester/public/data/map-finder-config.json"),next);
    // The Dutch catalogue is already approved in the country's own language;
    // its static home selector is one older export, not a reason to copy HU names.
    const nlBefore=await read(c,"/werkbijons.eu/public_html/data/map-finder-config.json");
    const nlCatalogue=JSON.parse(await fs.readFile(path.resolve(__dirname,"../../artifacts/werkbijons/src/data/category-catalog.nl.json"),"utf8"));
    if(!nlBefore||!Array.isArray(nlCatalogue.parents)||nlCatalogue.parents.length<190)throw Error("DUTCH_CATALOGUE_UNAVAILABLE");
    const nl=JSON.parse(nlBefore),prior=nl.variants?.nl?.categories;
    if(nl.site!=="werkbijons"||!Array.isArray(prior)||nl.codes?.length!==1||nl.codes[0]!=="nl")throw Error("DUTCH_CONFIG_CHANGED");
    const byId=new Map(nlCatalogue.parents.map(r=>[String(r.id),r]));
    if(new Set(byId.keys()).size!==nlCatalogue.parents.length
      ||prior.some(r=>!byId.has(r.id)||!r.aliases.includes(byId.get(r.id).sourceSlug))
      ||nlCatalogue.parents.some(r=>!r.name?.trim()||!r.sourceSlug?.trim()))throw Error("DUTCH_CATEGORY_MISMATCH");
    const oldById=new Map(prior.map(r=>[r.id,r]));
    nl.variants.nl.categories=nlCatalogue.parents.map(r=>oldById.get(String(r.id))
      ||{id:String(r.id),name:r.name,aliases:[r.sourceSlug]});
    const nlNext=Buffer.from(JSON.stringify(nl)),nlLocal=path.join(out,"map-finder-config-nl.json");
    await fs.writeFile(nlLocal,nlNext,{mode:0o600});
    manifest.push({site:"werkbijons",remote:"data/map-finder-config.json",local:nlLocal,expected:sha(nlBefore),sha:sha(nlNext)});
    await fs.writeFile(path.resolve(__dirname,"../../artifacts/werkbijons/public/data/map-finder-config.json"),nlNext);
    await fs.writeFile(out+"/manifest.json",JSON.stringify(manifest),{mode:0o600});
    await fs.writeFile(out+"/domains.json",JSON.stringify({szakmester:{domain:"szakmester.hu"},werkbijons:{domain:"werkbijons.eu"}}),{mode:0o600});
    await fs.writeFile(out+"/protected-catalogue-sha",sha(catalogue),{mode:0o600});
    console.log("Prepared reviewed HU home selector:",old.length,"→",active.length,"and native Dutch selector:",prior.length,"→",nlCatalogue.parents.length,"existing active master categories; no taxonomy/profile changes.");
  }finally{c.close()}
}
if(require.main===module)run().catch(e=>{console.error("Home catalogue preparation failed:",e.message);process.exitCode=1});
