/* Build one additive controller from existing approved taxonomy and existing real boundary data. */
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const {stripTypeScriptTypes} = require("node:module");
const root = path.resolve(__dirname, "../..");
const read = p => fs.readFileSync(path.join(root,p),"utf8");
const json = p => JSON.parse(read(p));
const literalModule = p => {
  const text = stripTypeScriptTypes(read(p)).replace(/\bexport /g,"");
  return new Function(text+"\nreturn {"+
    [...text.matchAll(/(?:const|function)\s+([A-Z][A-Z_]+|parentCategories|formatCountryRegion|getCountryRegions)\b/g)].map(m=>m[1]+":"+m[1]).join(",")+"};")();
};
async function esmModule(p) {
  const vite = require.resolve("vite",{paths:[path.join(root,"artifacts/szakmester")]});
  const esbuild = require(require.resolve("esbuild",{paths:[path.dirname(vite)]}));
  const result=esbuild.buildSync({entryPoints:[path.join(root,p)],bundle:true,write:false,platform:"node",format:"esm",logLevel:"silent"});
  return import("data:text/javascript;base64,"+Buffer.from(result.outputFiles[0].text).toString("base64"));
}
const hu=literalModule("artifacts/szakmester/src/components/home/hungaryData.ts").COUNTY_PATHS;
const fach=json("artifacts/fachmeister/src/components/home/regional-map-data.json");
const balk=json("artifacts/mojmajstor/src/components/home/countryMaps/geodata.json");
const nl=json("artifacts/werkbijons/src/components/netherlands-provinces.json");
let fachCategories,balkCategories,regionModule;
const copy=json("scripts/map-finder/copy.json");
const regionNames=json("scripts/map-finder/region-names.json");
const copyKeys=["title","region","chooseRegion","category","chooseCategory","show","loading","error","retry","empty","notLaunched","results"];
const families={szakmester:["hu"],fachmeister:["de","at"],mojmajstor:["si","hr","ba","me","mk","rs"],werkbijons:["nl"],masterbun:["ro"],dobrymistrz:["pl"],mastrolavoro:["it"]};
const origins={szakmester:"https://www.szakmester.hu",fachmeister:"https://www.fachmeister.eu",mojmajstor:"https://www.mojmajstor.eu",werkbijons:"https://www.werkbijons.eu",masterbun:"https://www.masterbun.ro",dobrymistrz:"https://dobrymistrz.pl",mastrolavoro:"https://mastrolavoro.it"};
const category = (id,name,aliases=[]) => ({id:String(id),name,aliases:aliases.filter(v=>typeof v==="string" || typeof v==="number").map(String)});
function catalogue(code,locale,huCategories) {
  if(code==="hu") return huCategories.map(row=>category(row.slug||row.id,row.name||row.label,[row.id,row.slug]));
  if(code==="de"||code==="at") return fachCategories.map(row=>category(row.id,row[code],[row.slug,row.hu]));
   if(balk[code]) return balkCategories.map(row=>category(row.id,row.names[locale],[row.slug].concat(code==="rs"?[row.names["rs-lat"],row.names["rs-cyr"]]:[])));
  const file=code==="nl"?"artifacts/werkbijons/src/data/category-catalog.nl.json":
    code==="ro"?"artifacts/masterbun/src/data/category-catalog.ro.json":
    code==="pl"?"artifacts/dobrymistrz/src/data/category-catalog.pl.json":null;
  // Do not invent/adopt a new taxonomy on a country which has none yet.
  if(!file) return [];
  return json(file).parents.map(row=>category(row.id,row.name,[row.sourceSlug]));
}
function geometry(code,locale) {
  let result;
  if(code==="hu") result={viewBox:"0 0 900 500",regions:hu};
  else if(fach[code]) result=fach[code];
  else if(balk[code]) result=balk[code];
  else if(code==="nl") result={viewBox:"0 0 360 400",source:nl.source,regions:nl.paths.map(row=>({...row,id:row.name}))};
  else {
    const file=path.join(__dirname,"geometry",code+".json");
    if(!fs.existsSync(file)) return null;
    result=JSON.parse(fs.readFileSync(file,"utf8"));
  }
  return {viewBox:result.viewBox,source:result.source,regions:result.regions.map(row=>({
    id:regionNames[code]?.[row.id]||row.id,name:balk[code]?regionModule.formatCountryRegion(locale,row.id):regionNames[code]?.[row.id]||row.name,
     aliases:[row.id,row.name,row.label].concat(code==="rs"?["rs-lat","rs-cyr"].map(script=>regionModule.formatCountryRegion(script,row.id)):[],
       (row.units||[]).flatMap(unit=>typeof unit==="object"?[unit.id,unit.name,balk[code]?regionModule.formatCountryRegion(locale,unit.id):null].concat(code==="rs"?["rs-lat","rs-cyr"].map(script=>regionModule.formatCountryRegion(script,unit.id)):[]):[])).filter(Boolean),
    d:row.d || row.units.map(unit=>unit.d).join(" "),
    units:row.units?row.units.map(unit=>typeof unit==="string"?unit:unit.d):[row.d]
  }))};
}
async function run() {
  const modules=await Promise.all(["artifacts/fachmeister/src/data/country-taxonomy.ts","artifacts/mojmajstor/src/lib/country-catalogue.ts","artifacts/mojmajstor/src/lib/country-regions.ts"].map(esmModule));
  fachCategories=modules[0].parentCategories;
  balkCategories=modules[1].COUNTRY_CATEGORIES;
  regionModule=modules[2];
  // Read the actual HU catalogue, not a divergent historical build export.
  const response=await fetch("https://www.szakmester.hu/data/categories.json",{cache:"no-store"});
  if(!response.ok) throw Error("HU public category catalogue unavailable");
  const huCategories=await response.json();
  if(!Array.isArray(huCategories)||huCategories.length<50) throw Error("Unexpected HU category catalogue");
  const configs={};
  for(const [site,codes] of Object.entries(families)) {
    const variants={};
    for(const code of codes) for(const locale of code==="rs"?["rs-lat","rs-cyr"]:[code]) {
      const map=geometry(code,locale),categories=catalogue(code,locale,huCategories);
      variants[locale]={code,locale,publicOrigin:origins[site],copy:Object.fromEntries(copyKeys.map((key,i)=>[key,copy[locale][i]])),map,categories,prelaunch:["ro","pl","it"].includes(code)};
      console.log(site,locale,map?.regions.length||0,"regions;",categories.length,"existing categories");
    }
    configs[site]={site,codes,variants};
    const base=path.join(root,"artifacts",site,"public");
    for(const directory of ["js","data","php"]) fs.mkdirSync(path.join(base,directory),{recursive:true});
    fs.writeFileSync(path.join(base,"data/map-finder-config.json"),JSON.stringify(configs[site]));
    const php=read("scripts/map-finder/master-search.php").replace("/* ALLOWED_COUNTRIES */ ['hu']",JSON.stringify(codes).replace(/"/g,"'"));
    fs.writeFileSync(path.join(base,"php/map-master-search.php"),php);
  }
  const source=await require("./subcategories.cjs")()+["core.js","view.js","masters-controls.js","controller.js"].map(file=>read("scripts/map-finder/"+file)).join("\n");
  const css=read("scripts/map-finder/view.css");
  const payload="/* Unified map search; preserves country ownership and all existing navigation. */\n"+
    "(function(){var s=document.createElement('style');s.dataset.networkMapFinder='true';s.textContent="+JSON.stringify(css)+";document.head.appendChild(s);})();\n"+source;
  for(const site of Object.keys(families))fs.writeFileSync(path.join(root,"artifacts",site,"public/js/map-finder.js"),payload);
}
run().catch(error=>{console.error(error.message);process.exitCode=1;});