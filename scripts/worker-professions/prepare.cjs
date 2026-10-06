"use strict";
const fs=require("node:fs/promises"),path=require("node:path");
const {seed}=require("./catalogue.cjs"),{bind}=require("./bind.cjs"),{reviewed}=require("./reviewed.cjs");
const {sha}=require("../daily-tips/remote.cjs");
const bundle=require("./bundle.cjs");
const ROOT=path.resolve(__dirname,"../.."),baseline="/tmp/worker-professions-baseline";
const out=process.argv.find(a=>a.startsWith("--out="))?.slice(6)||"/tmp/worker-professions-release";
const locales={szakmester:"hu",fachmeister:"de",mojmajstor:"sr-Latn",werkbijons:"nl",masterbun:"ro",dobrymistrz:"pl",mastrolavoro:"it"};
function embeddedMasterRows(site){
  const ts=require("typescript"),exports={};
  const text=require("node:fs").readFileSync(path.join(ROOT,"artifacts",site,"src/lib/categories.ts"),"utf8");
  const js=ts.transpileModule(text,{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText;
  new Function("exports",js)(exports);
  return exports.CATEGORY_GROUPS.flatMap(group=>group.items.map((row,index)=>({
    id:1+exports.CATEGORY_GROUPS.slice(0,exports.CATEGORY_GROUPS.indexOf(group)).reduce((n,g)=>n+g.items.length,0)+index,
    slug:row.id,name:row.label,icon:row.id,group:group.id,isActive:true,sortOrder:index,
  })));
}
async function optional(file){return fs.readFile(file).catch(e=>{if(e.code==="ENOENT")return null;throw e;});}
async function run(){
  const captured=JSON.parse(await fs.readFile(baseline+"/manifest.json")),manifest=[],domains={};
  const translations=reviewed(JSON.parse(await fs.readFile(__dirname+"/translations.json")));
  await fs.mkdir(out,{recursive:true,mode:0o700});
  for(const [site,locale]of Object.entries(locales)){
    const base=captured[site];domains[site]={domain:base.domain};
    const local=path.join(ROOT,"artifacts",site,"public");
    async function candidate(remote,bytes,writeLocal=true){
      const old=await optional(baseline+"/"+site+"/"+remote);
      if(!Object.hasOwn(base.files,remote)&&old)throw new Error("UNTRACKED_BASELINE");
      const file=out+"/"+site+"/"+remote.replaceAll("/","__");
      await fs.mkdir(path.dirname(file),{recursive:true,mode:0o700});
      await fs.writeFile(file,bytes,{mode:0o600});
      manifest.push({site,remote,local:file,expected:old?sha(old):null,sha:sha(bytes)});
      if(writeLocal){
        await fs.mkdir(path.dirname(local+"/"+remote),{recursive:true});
        await fs.writeFile(local+"/"+remote,bytes);
      }
    }
    const existingWorkers=await optional(baseline+"/"+site+"/data/worker-professions.json");
    const masterBytes=await optional(baseline+"/"+site+"/data/categories.json");
    const bundleText=base.workerBundle?await fs.readFile(baseline+"/"+site+"/"+base.workerBundle,"utf8"):null;
    const existing=existingWorkers||masterBytes
      ? JSON.parse((existingWorkers||masterBytes).toString())
      : bundleText ? bundle.baseRows(bundleText) : embeddedMasterRows(site);
    const workerChildren=await optional(baseline+"/"+site+"/data/worker-profession-specialties.json");
    const oldChildren=await optional(baseline+"/"+site+"/admin-data/subcategories.json");
    const safeChildren=JSON.parse((workerChildren||oldChildren||Buffer.from("[]")).toString()).map(c=>({
      ...((Number.isInteger(c.id)||typeof c.id==="string")?{id:c.id}:{}),parentSlug:c.parentSlug,slug:c.slug,name:c.name,keywords:c.keywords||"",
      ...(c.names?{names:c.names}:{}),
      ...(c.urlSlugs?{urlSlugs:c.urlSlugs}:{}),
      ...(c.professionCode?{professionCode:c.professionCode}:{}),
    }));
    const data=seed(existing,safeChildren,translations,locale);
    await candidate("data/worker-professions.json",Buffer.from(JSON.stringify(data.professions)));
    await candidate("data/worker-profession-specialties.json",Buffer.from(JSON.stringify(data.subcategories)));
    for(const [src,remote]of [["core.php","php/worker-professions-core.php"],
      ["feed.php","php/worker-professions.php"],["children.php","php/worker-profession-specialties.php"]])
      await candidate(remote,await fs.readFile(__dirname+"/"+src));
    if(bundleText){
      const patched=bundle.patch(bundleText,data.professions,site);
      await candidate(base.workerBundle,Buffer.from(patched),false);
      const revision=sha(Buffer.from(patched)).slice(0,12);
      for(const remote of ["index.html","index.php"]){
        const original=await optional(baseline+"/"+site+"/"+remote);
        if(!original)continue;
        const text=original.toString().replaceAll("/"+base.workerBundle,"/"+base.workerBundle+"?worker-professions="+revision);
        if(text!==original.toString())await candidate(remote,Buffer.from(text),false);
      }
    }
    if(site==="szakmester"){
      await candidate("admin/worker-professions-admin.php",await fs.readFile(__dirname+"/admin-fields.php"));
      for(const remote of ["php/submit.php","admin/index.php","js/worker-register-live-v1.js",
        "js/worker-search-live-v1.js","munkakereso-jelentkezes.php"]){
        const old=await optional(baseline+"/"+site+"/"+remote);
        if(!old)throw new Error("MISSING_LIVE_WORKER_SURFACE");
        await candidate(remote,Buffer.from(bind(old.toString(),remote)),false);
        const current=await optional(local+"/"+remote);
        if(current)await fs.writeFile(local+"/"+remote,bind(current.toString(),remote));
      }
      // Unpublished account-based code is patched locally, never activated by this release.
      for(const remote of ["php/worker-profile-submit-v1.php","js/worker-register-live-v2.js"]){
        const current=await optional(local+"/"+remote);
        if(current)await fs.writeFile(local+"/"+remote,bind(current.toString(),remote));
      }
      const registerHash=sha(await fs.readFile(out+"/"+site+"/js__worker-register-live-v1.js")).slice(0,12);
      const searchHash=sha(await fs.readFile(out+"/"+site+"/js__worker-search-live-v1.js")).slice(0,12);
      // Repoint only the existing entry references; preserve all other HTML and PHP.
      for(const remote of ["munkakereso-jelentkezes.php","index.html","index.php"]){
        const item=manifest.find(f=>f.site===site&&f.remote===remote);
        let bytes=item?await fs.readFile(item.local):await optional(baseline+"/"+site+"/"+remote);
        if(!bytes)continue;
        const text=bytes.toString().replace(/(\/js\/worker-register-live-v1\.js)(?:\?[^"']*)?/g,"$1?professions="+registerHash)
          .replace(/(\/js\/worker-search-live-v1\.js)(?:\?[^"']*)?/g,"$1?professions="+searchHash);
        if(text===bytes.toString())continue;
        if(item){await fs.writeFile(item.local,text,{mode:0o600});item.sha=sha(Buffer.from(text));}
        else await candidate(remote,Buffer.from(text),false);
      }
      await fs.writeFile(out+"/hu-mapping.json",JSON.stringify(data.mapping),{mode:0o600});
    }
    await fs.writeFile(path.join(ROOT,"artifacts",site,"WORKER-PROFESSIONS.md"),
      `# ${base.domain} — munkakeresői szakmák\n\nA tulajdonos jóváhagyta a 73 fő munkakört (Ház 21, Autó 18, Egyéb 34), a két elírás javítását és az alirányokat. Kizárólag a munkakeresői lista bővül. A mesterek kategóriái, URL-jei és sorrendje nem változnak; meglévő munkakeresői választások és profilok nem törlődnek.\n\nÖnálló, ismételten hozzáadható Loopia JSON-katalógus és aliránylista, helyi nyelvű megnevezésekkel, HU/PL/DE névmezőkkel és országos URL-azonosítókkal. A működő magyar űrlap, kereső, mentés és adminjóváhagyás ezt használja; a helyi, még nem éles fiókos űrlap is erre van felkészítve, de ez a kiadás nem aktiválja. Más országban nem nyitja meg a szünetelő regisztrációt, nem hoz létre embereket vagy hirdetéseket.\n\nKiadás: csak tételes, élő SHA-bázison ellenőrzött állományok; nincs teljes újraseedelés, adatbáziscsere vagy privát profiladat-felülírás.\n`);
    console.log("Prepared independent worker catalogue:",site,"roles",data.professions.length);
  }
  await fs.writeFile(out+"/manifest.json",JSON.stringify(manifest),{mode:0o600});
  await fs.writeFile(out+"/domains.json",JSON.stringify(domains),{mode:0o600});
  console.log("Prepared",manifest.length,"guarded targets; no master catalogue or private profile writes.");
}
if(require.main===module)run().catch(e=>{console.error("Preparation failed:",e.message);process.exitCode=1;});
