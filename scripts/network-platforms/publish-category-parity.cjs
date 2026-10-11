/* Guarded public presentation release. Never writes taxonomy, admin or accounts.
 * Existing static category shells use the root's current bundle, not stale copies. */
"use strict";
const fs=require("node:fs/promises"),path=require("node:path"),crypto=require("node:crypto");
const {Readable}=require("node:stream");
const {connect,download}=require("../src/official-country-mirror.cjs");
const vm=require("node:vm"),ts=require("typescript");
const sites={werkbijons:"werkbijons.eu",dobrymistrz:"dobrymistrz.pl",masterbun:"masterbun.ro",fachmeister:"fachmeister.eu",mojmajstor:"mojmajstor.eu"};
const protectedFiles=["index.php",".htaccess","admin/index.php","data/categories.json","data/masters.json","data/workers.json","data/site-settings.json","admin-data/approved-masters.json"];
const sha=b=>crypto.createHash("sha256").update(b).digest("hex");
async function labelHints(site){
  const result={};
  if(site==="mojmajstor"||site==="fachmeister"){
    const file=site==="mojmajstor"?"src/lib/country-catalogue-data.ts":"src/data/country-taxonomy.ts";
    const source=await fs.readFile(path.resolve(__dirname,"../../artifacts/"+site+"/"+file),"utf8");
    let rows;
    if(site==="mojmajstor"){
      const tree=ts.createSourceFile(file,source,ts.ScriptTarget.Latest);
      let packed;
      function visit(node){
        if(ts.isVariableDeclaration(node)&&node.name.getText(tree)==="PACKED"){
          const array=node.initializer.expression?.expression||node.initializer;
          if(ts.isArrayLiteralExpression(array))packed=array.elements.map(item=>item.text).join("");
        }
        ts.forEachChild(node,visit);
      }
      visit(tree);
      if(!packed)throw Error("Missing checked-in native labels");
      const data=JSON.parse(require("node:zlib").inflateSync(Buffer.from(packed,"base64")));
      const keys=["si","hr","ba","rs-lat","rs-cyr","me","mk"];
      rows=data.parents.map(row=>({id:row[0],names:Object.fromEntries(keys.map((key,i)=>[key,data.labels[row[4+i]]]))}));
    }else{
      const box={exports:{}};
      vm.runInNewContext(ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText,{module:box,exports:box.exports});
      rows=box.exports.parentCategories;
    }
    if(!Array.isArray(rows)||rows.length!==142)throw Error("Unexpected native translation hints");
    const locales=site==="mojmajstor"?["si","hr","ba","me","mk","rsLat","rsCyr"]:["de","at"];
    for(const locale of locales)result[locale]=Object.fromEntries(rows.map(row=>[row.id,site==="mojmajstor"?row.names[locale==="rsLat"?"rs-lat":locale==="rsCyr"?"rs-cyr":locale]:row[locale]]));
  }else if(site==="masterbun"){
    const data=JSON.parse(await fs.readFile(path.resolve(__dirname,"../../artifacts/masterbun/src/data/category-catalog.ro.json"),"utf8"));
    result.ro=Object.fromEntries(data.parents.map(row=>[row.id,row.name]));
  }
  return Buffer.from(JSON.stringify(result));
}
function patch(html,version,rootAssets,alignAssets){
  if(!html.includes("</head>")||!html.includes("</body>"))throw Error("Unexpected public entry");
  if(alignAssets){
    for(const ext of ["js","css"]){
      const fresh=rootAssets[ext];
      if(!fresh)throw Error("Root bundle missing");
      // Match only the main Vite bundle; preserve every auxiliary feature script.
      html=html.replace(new RegExp('((?:src|href)=["\\\'])(?:\\.?\\/)?assets\\/index[^"\\\']+\\.'+ext+'(["\\\'])',"g"),"$1"+fresh+"$2");
    }
  }
  html=html.replace(/\s*<link\b[^>]*data-country-category-parity[^>]*>/gi,"")
    .replace(/\s*<script\b[^>]*data-country-category-parity[^>]*>\s*<\/script>/gi,"");
  html=html.replace(/((?:src|href)=["'][^"']*js\/platform-shell-v1\.js)(?:\?[^"']*)?(["'])/g,"$1?v=category-parity-"+version+"$2");
  return html.replace("</head>",'<link rel="stylesheet" data-country-category-parity href="/css/category-page-parity.css?v='+version+'">\n</head>')
    .replace("</body>",'<script defer data-country-category-parity src="/js/category-page-parity.js?v='+version+'"></script>\n</body>');
}
async function release(site,live){
  if(!sites[site])throw Error("Unauthorized site");
  const client=await connect(),root="/"+sites[site]+"/public_html",backup=await fs.mkdtemp("/tmp/category-parity-"+site+"-"),changes=[];
  await fs.chmod(backup,0o700);
   const script=await fs.readFile(__dirname+"/category-page-parity.js"),css=await fs.readFile(__dirname+"/category-page-parity.css"),hints=await labelHints(site);
  const version=sha(Buffer.concat([script,css])).slice(0,16),guard={},entries=[];
  async function get(file){try{return await download(client,root+"/"+file)}catch(e){if(e.code===550)return null;throw e}}
  async function put(file,bytes,before){
    if(before?.equals(bytes))return;
    if(!live){console.log("Prepared "+site+"/"+file);return}
    if((await get(file))?.toString("base64")!==(before?.toString("base64")))throw Error("Concurrent public edit: "+file);
    if(before){const dest=path.join(backup,file);await fs.mkdir(path.dirname(dest),{recursive:true,mode:0o700});await fs.writeFile(dest,before,{mode:0o600})}
    const stage=root+"/"+file+".category-stage";
    try{
      await client.uploadFrom(Readable.from(bytes),stage);
      if(sha(await download(client,stage))!==sha(bytes))throw Error("Stage mismatch");
      await client.rename(stage,root+"/"+file);
      if(sha(await download(client,root+"/"+file))!==sha(bytes))throw Error("Published bytes differ");
      changes.push({file,sha:sha(bytes)});
    }finally{await client.remove(stage).catch(()=>{})}
  }
  try{
    for(const file of protectedFiles){const b=await get(file);guard[file]=b?sha(b):null}
    const original=await get("index.html");if(!original)throw Error("Live root entry missing");
    const html=original.toString(),rootAssets={};
    for(const ext of ["js","css"]){
      rootAssets[ext]=html.match(new RegExp('(?:src|href)=["\\\']((?:\\/)?assets\\/index[^"\\\']+\\.'+ext+')["\\\']'))?.[1];
      if(rootAssets[ext]&&!rootAssets[ext].startsWith("/"))rootAssets[ext]="/"+rootAssets[ext];
    }
    entries.push({file:"index.html",before:original});
    const categoryRoot={werkbijons:"categorieen",dobrymistrz:"kategorie",masterbun:"categorii"}[site];
    async function optionalEntry(dir){
      const file=dir+"/index.html",before=await get(file);
      if(before)entries.push({file,before});
    }
    if(categoryRoot)await optionalEntry(categoryRoot);
    const countries=site==="fachmeister"?["at","de"]:site==="mojmajstor"?["slovenija","hrvatska","bosna","srbija","crna-gora","makedonija"]:[];
    for(const country of countries){
      const file=country+"/index.html",before=await get(file);
      if(before)entries.push({file,before});
      for(const section of site==="fachmeister"?["gewerke","categories","berufe"]:["kategorije","zanati","categories"])await optionalEntry(country+"/"+section);
    }
    if(live){await client.ensureDir(root+"/js");await client.ensureDir(root+"/css")}
    await put("js/category-page-parity.js",script,await get("js/category-page-parity.js"));
    await put("css/category-page-parity.css",css,await get("css/category-page-parity.css"));
    await put("php/category-extension/base-label-hints.json",hints,await get("php/category-extension/base-label-hints.json"));
    const locale={werkbijons:"nl",dobrymistrz:"pl",masterbun:"ro"}[site];
    const editorialLocales=locale?[locale]:site==="fachmeister"?["de","at"]:["si","hr","ba","rsLat","rsCyr","me","mk"];
    const routesBefore=await get("php/category-extension/routes.json");
    const publicRoutes=routesBefore?JSON.parse(routesBefore):null;
    for(const editorialLocale of editorialLocales){
      const locale=editorialLocale;
      const generated=path.resolve(__dirname,"../../generated-artifacts/category-parity/translations/"+site+(["fachmeister","mojmajstor"].includes(site)?"-"+locale:"")+"-translated.json");
      let translated;
      try{translated=await fs.readFile(generated)}catch(e){if(e.code!=="ENOENT")throw e}
      if(translated){
        const name="php/category-extension/catalogue-"+locale+".json",before=await get(name),old=JSON.parse(before),next=JSON.parse(translated);
        const identity=e=>JSON.stringify(Object.fromEntries(Object.entries(e).filter(([key])=>!["name","shortDescription","longDescription","groupLabel","seoTitle","seoDescription","title","description","itemName","parentName","fullDescription","keywords","translationOriginal"].includes(key))));
        if(old.entries.length!==next.entries.length||old.entries.some((entry,i)=>identity(entry)!==identity(next.entries[i])))throw Error("Translated route or taxonomy changed");
        await put(name,translated,before);
        let chapters=0;
        for(const entry of next.entries){
          const address=new URL(entry.canonical);
          if(address.hostname.replace(/^www\./,"")!==sites[site])throw Error("Unapproved editorial host");
          const variant=publicRoutes?.routes?.[address.pathname.replace(/\/$/,"")]?.variants?.[locale];
          if(!variant)throw Error("Missing existing editorial route");
          if(variant.canonical!==entry.canonical)throw Error("Editorial canonical changed");
          for(const key of ["name","shortDescription","longDescription","groupLabel","seoTitle","seoDescription","title","description","itemName","parentName","fullDescription","keywords"]){
            if(typeof entry[key]==="string"&&key in variant)variant[key]=entry[key];
          }
          chapters++;
        }
        console.log(JSON.stringify({site,localizedStandaloneChapters:chapters}));
      }
    }
    if(publicRoutes)await put("php/category-extension/routes.json",Buffer.from(JSON.stringify(publicRoutes,null,2)),routesBefore);
    const bootstrap=await get("js/platform-shell-v1.js");
    if(!bootstrap)throw Error("Country bootstrap missing");
    const clean=bootstrap.toString().replace(/\n\/\* COUNTRY_CATEGORY_PARITY_BEGIN \*\/[\s\S]*?\/\* COUNTRY_CATEGORY_PARITY_END \*\/\n?/g,"");
    const shell=Buffer.concat([Buffer.from(clean+"\n/* COUNTRY_CATEGORY_PARITY_BEGIN */\n"),script,Buffer.from("\n/* COUNTRY_CATEGORY_PARITY_END */\n")]);
    await put("js/platform-shell-v1.js",shell,bootstrap);
    // Activate dependencies first and the root entry last.
    for(const row of [...entries.filter(r=>r.file!=="index.html"),entries[0]]){
      // Romanian deep links still load a superseded separate application.
      const next=Buffer.from(patch(row.before.toString(),version,rootAssets,site==="masterbun"&&row.file!=="index.html"));
      await put(row.file,next,row.before);
    }
    if(site==="fachmeister"){
      for(const country of ["at","de"]){
        const file=country+"/index.php",before=await get(file);
        if(before)continue; // Existing controller is never replaced.
        const bytes=Buffer.from('<?php\n// Public directory entry; existing hash-routed country UI.\n$q=$_SERVER["QUERY_STRING"]??"";\nheader("Location: /".($q!==""?"?".$q:"")."#/'+country+'",true,302);\nexit;\n');
        await put(file,bytes,null);
      }
    }
    for(const file of protectedFiles){const b=await get(file);if((b?sha(b):null)!==guard[file])throw Error("Protected live file changed: "+file)}
    if(live){
      const url="https://www."+sites[site];
      for(const file of ["js/category-page-parity.js","css/category-page-parity.css"]){
        const r=await fetch(url+"/"+file+"?v="+version,{signal:AbortSignal.timeout(30000)});
        const bytes=Buffer.from(await r.arrayBuffer());
        if(!r.ok||sha(bytes)!==sha(file.endsWith(".js")?script:css))throw Error("HTTPS presentation mismatch");
      }
    }
    // Preview sources receive the same additive files, with Vite's base prefix.
    const local=path.resolve(__dirname,"../../artifacts/"+site);
    await fs.mkdir(local+"/public/js",{recursive:true});await fs.mkdir(local+"/public/css",{recursive:true});
    await fs.writeFile(local+"/public/js/category-page-parity.js",script);await fs.writeFile(local+"/public/css/category-page-parity.css",css);
    await fs.writeFile(local+"/public/js/platform-shell-v1.js",shell);
    await fs.mkdir(local+"/public/php/category-extension",{recursive:true});
    await fs.writeFile(local+"/public/php/category-extension/base-label-hints.json",hints);
    if(publicRoutes)await fs.writeFile(local+"/public/php/category-extension/routes.json",JSON.stringify(publicRoutes,null,2));
    for(const locale of editorialLocales){
      try{await fs.copyFile(path.resolve(__dirname,"../../generated-artifacts/category-parity/translations/"+site+(["fachmeister","mojmajstor"].includes(site)?"-"+locale:"")+"-translated.json"),local+"/public/php/category-extension/catalogue-"+locale+".json")}catch(e){if(e.code!=="ENOENT")throw e}
    }
    const source=await fs.readFile(local+"/index.html","utf8");
    await fs.writeFile(local+"/index.html",patch(source,version,rootAssets,false)
      .replaceAll('href="/css/category-page-parity.css','href="%BASE_URL%css/category-page-parity.css')
      .replaceAll('src="/js/category-page-parity.js','src="%BASE_URL%js/category-page-parity.js'));
    await fs.mkdir("generated-artifacts/category-parity",{recursive:true});
    const receipt={site,version,changed:changes,categoryEntries:entries.length,protectedUnchanged:true,live};
    await fs.writeFile("generated-artifacts/category-parity/"+site+"-release.json",JSON.stringify(receipt,null,2));
    console.log(JSON.stringify({site,changed:changes.length,categoryEntries:entries.length,protectedUnchanged:true,live}));
  }finally{client.close()}
}
module.exports={patch};
if(require.main===module)release(process.argv[2],process.argv.includes("--live")).catch(e=>{console.error("Category release failed: "+e.message.replace(/password|token|credential/gi,"private"));process.exitCode=1});
