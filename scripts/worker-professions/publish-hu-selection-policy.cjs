"use strict";
// Targeted HU code/routing release. Catalogue JSON, accounts and profiles are excluded.
const fs=require("node:fs/promises"),path=require("node:path"),{Readable}=require("node:stream"),{execFileSync}=require("node:child_process");
const {connect}=require("../hu-cleanup/capture-at-copy.cjs"),{read,sha}=require("../daily-tips/remote.cjs");
const root="/szakmester.hu/public_html/",out="generated-artifacts/hu-worker-selection-policy";
function once(s,old,next){
 if(s.includes(next))return s;
 if(s.split(old).length!==2)throw Error("Presentation boundary changed: "+old.slice(0,70));
 return s.replace(old,next);
}
function segment(s,local,start,end){
 const a=s.indexOf(start),b=s.indexOf(end,a+start.length),la=local.indexOf(start),lb=local.indexOf(end,la+start.length);
 if(a<0||b<a||la<0||lb<la)throw Error("Missing policy segment: "+start);
 return s.slice(0,a)+local.slice(la,lb)+s.slice(b);
}
function omitWorkerSitemap(s){
 return s.replace(/<url\b[^>]*>[\s\S]*?<\/url>/g,entry=>{
  const loc=entry.match(/<loc>([\s\S]*?)<\/loc>/)?.[1];
  if(!loc)return entry;
  try{return /^\/munkas-szakma(?:\/|$)/.test(new URL(loc.replace(/&amp;/g,"&")).pathname)?"":entry;}catch{return entry;}
 });
}
async function main(){
 if(!process.argv.includes("--live"))throw Error("Explicit --live required");
 const c=await connect(),plans=[];
 try{
  async function add(name,transform,required=true){
   const before=await read(c,root+name);
   if(!before){if(required)throw Error("Missing HU policy target "+name);return;}
   const after=Buffer.from(transform(before.toString()));
   if(name.endsWith(".js"))execFileSync("node",["--check"],{input:after});
   if(name.endsWith(".php"))execFileSync("php",["-l"],{input:after});
   if(!before.equals(after))plans.push({name,before,after});
   return after;
  }
  const local=async name=>fs.readFile("artifacts/szakmester/public/"+name,"utf8");
  const pub=await local("php/category-manager-public.php");
  await add("php/category-manager-public.php",s=>{
   const a=pub.indexOf("    $selectionOnly ="),b=pub.indexOf("\n    if (($_GET['feed']",a+1);
   const block=pub.slice(a,b);
   if(!s.includes("    $selectionOnly ="))s=once(s,"    $snapshot = $controller->snapshot($catalogue, $locale);","    $snapshot = $controller->snapshot($catalogue, $locale);\n"+block.trimEnd());
   const fa=pub.indexOf("        if ($selectionOnly) {"),fb=pub.indexOf("        echo json_encode",fa);
   if(!s.includes("            $fields = array_flip("))s=once(s,"        unset($record);","        unset($record);\n"+pub.slice(fa,fb).trimEnd());
   return s;
  });
  await add("admin/category-manager/CategoryUpdateController.php",s=>{
   s=once(s,"        foreach ($all as $catalogue => $files) {\n            [$categories,$children]","        foreach ($all as $catalogue => $files) {\n            if ($catalogue === 'worker' && $this->host === 'szakmester.hu') continue;\n            [$categories,$children]");
   return once(s,"if (!($node['isActive'] ?? true)) $oldPaths[$this->url($catalogue,$node)] = true;","if (!($node['isActive'] ?? true) || ($catalogue === 'worker' && $this->host === 'szakmester.hu')) $oldPaths[$this->url($catalogue,$node)] = true;");
  });
  const adminLocal=await local("js/category-manager.js");
  const admin=await add("js/category-manager.js",s=>{
   const a=adminLocal.indexOf('    if (catalogue === "worker" && boot.site === "szakmester.hu") {'),b=adminLocal.indexOf('    var workspace',a);
   if(!s.includes("Belső munkakeresői szakmalista."))s=once(s,"    shell.appendChild(tabs);","    shell.appendChild(tabs);\n"+adminLocal.slice(a,b).trimEnd());
   for(const [old,needle]of [
    ['    var slugPreview = el("div", "cm-preview", label("preview", "Előnézet") + ": /" + (slug.value || "kategoria-slug"));','    var slugPreview = el("div'],
    ['    form.appendChild(field(label("active", "Aktív — megjelenhet a nyilvános katalógusban"), active));',"    form.appendChild(field(catalogue"],
    ['    if (preview) preview.textContent = label("preview", "Előnézet") + ": /" + (form.elements.slug.value || "kategoria-slug");',"    if (preview) preview.textContent ="]
   ]){
    const line=adminLocal.split("\n").find(l=>l.startsWith(needle));
    if(!line)throw Error("Missing admin policy line");
    s=once(s,old,line);
   }
   return s;
  });
  await add("admin/category-manager/view.php",s=>s.replace(/category-manager\.js\?v=[^"'\s<>]+/g,"category-manager.js?v="+sha(admin).slice(0,12)));
  const workerLocal=await local("js/worker-search-live-v1.js");
  const worker=await add("js/worker-search-live-v1.js",s=>{
   for(const [old,next]of [
    ['[["desired", "Keresett szakma"], ["experience", "Tapasztalati szakma"]]','[["desired", "Jövőben keresett munkák"], ["experience", "Korábban végzett munkák"]]'],
    ['addLine("Keresett szakmák", names(worker.desiredCategorySlugs || worker.categorySlugs));','addLine("Jövőben keresett munkák", names(worker.desiredCategorySlugs || worker.categorySlugs));'],
    ['addLine("Tapasztalati szakmák", names(worker.experienceCategorySlugs || worker.categorySlugs));','addLine("Korábban végzett munkák", names(worker.experienceCategorySlugs || []));'],
    ['    if (path() !== route) return;','    if (path() !== route) return;\n    applyWorkerCataloguePolicy();'],
    ['      select.append(new Option("Keresett szakma", "desired"), new Option("Tapasztalati szakma", "experience"));','      select.append(...professionModes.map(([value,label])=>new Option(label,value)));']
   ])s=once(s,old,next);
   const a=workerLocal.indexOf("    for(const option of select.options){"),b=workerLocal.indexOf('    select.dataset.workerModeBridgeBound',a);
   if(!s.includes("    for(const option of select.options){"))s=once(s,"    if (select.dataset.workerModeBridgeBound) return;",workerLocal.slice(a,b).trimEnd());
   if(s.includes("  function applyWorkerCataloguePolicy()"))s=segment(s,workerLocal,"  function applyWorkerCataloguePolicy()","  function schedule() {");
   else {
    const start=workerLocal.indexOf("  function applyWorkerCataloguePolicy()"),end=workerLocal.indexOf("  function schedule() {",start);
    s=once(s,"  function schedule() {",workerLocal.slice(start,end)+"  function schedule() {");
   }
   return s;
  });
  const homeLocal=await local("js/hu-home-workers.js");
  const home=await add("js/hu-home-workers.js",s=>{
   s=once(s,'      id:"worker:"+(id ?? "public-"+index),kind:"worker",','      ...worker,\n      id:"worker:"+(id ?? "public-"+index),kind:"worker",');
   const state='  let rows = [], state = "loading", revision = "", pending = false, deepHandled = "";';
   const a=homeLocal.indexOf(state),b=homeLocal.indexOf("  const el =",a);
   if(!s.includes("  let professionNames ="))s=once(s,state,homeLocal.slice(a,b).trimEnd());
   const start=homeLocal.indexOf("      description:"),end=homeLocal.indexOf("      imageUrl:",start);
   s=once(s,'      description:[Number.isInteger(worker.age) ? `Életkor: ${worker.age} év` : "",worker.bio,worker.experienceDescription].filter(Boolean).join("\\n\\n"),',homeLocal.slice(start,end).trimEnd());
   const old='      const response = await fetch(endpoint,{cache:"no-store",credentials:"same-origin"});\n      if (!response.ok) throw Error("PUBLIC_WORKERS_UNAVAILABLE");';
   const fa=homeLocal.indexOf("      const [response,catalogueResponse]"),fb=homeLocal.indexOf("      const result =",fa);
   s=once(s,old,homeLocal.slice(fa,fb).trimEnd());
   const ca=homeLocal.indexOf("      const catalogue ="),cb=homeLocal.indexOf('      if (!Array.isArray(result.items))',ca);
   if(!s.includes("      const catalogue ="))s=once(s,"      const result = await response.json();","      const result = await response.json();\n"+homeLocal.slice(ca,cb).trimEnd());
   const sa=homeLocal.indexOf("      const [response,catalogueResponse]=await Promise.all"),sb=homeLocal.indexOf("      const result=await response.json();",sa);
   s=once(s,'      const response=await fetch(url,{cache:"no-store",credentials:"same-origin"});\n      if(!response.ok)throw Error("UNAVAILABLE");',homeLocal.slice(sa,sb).trimEnd());
   return once(s,'      revision=JSON.stringify(rows);state="ready";','      revision=JSON.stringify([rows,[...professionNames]]);state="ready";');
  });
  const mapLocal=await local("js/hu-employment-map.js");
  const map=await add("js/hu-employment-map.js",s=>{
   s=once(s,'makeSelect("professionMode", "A kiválasztott szakma típusa", "Keresett szakma")','makeSelect("professionMode", "A kiválasztott szakma típusa", "Jövőben keresett munkák")');
   s=once(s,'fill(professionMode.select, [["experience", "Tapasztalati szakma"]], "Keresett szakma");','fill(professionMode.select, [["experience", "Korábban végzett munkák"]], "Jövőben keresett munkák");');
   if(!s.includes("  function occupationSelections(")){
    const a=mapLocal.indexOf("  function occupationSelections("),b=mapLocal.indexOf("  function renderCard(",a);
    s=once(s,"  function renderCard(",mapLocal.slice(a,b)+"  function renderCard(");
   }
   if(!s.includes('    if (state.mode === "seekers") {\n      for (const [label, value] of occupationSelections')){
    const a=mapLocal.indexOf('    if (state.mode === "seekers") {\n      for (const [label, value] of occupationSelections'),b=mapLocal.indexOf("    const categoryLabels =",a);
    s=once(s,"    const categoryLabels =",mapLocal.slice(a,b)+"    const categoryLabels =");
   }
   return s;
  });
  await add("php/hu-employment-search.php",s=>once(s,
   "                'categorySlugs'=>$worker['categorySlugs']??[],'subcategories'=>$worker['subcategories']??[],",
   "                'categorySlugs'=>$worker['categorySlugs']??[],'subcategories'=>$worker['subcategories']??[],\n                'desiredCategorySlugs'=>$worker['desiredCategorySlugs']??$worker['categorySlugs']??[],"));
  const versions={"worker-search-live-v1.js":sha(worker).slice(0,12),"hu-home-workers.js":sha(home).slice(0,12),"hu-employment-map.js":sha(map).slice(0,12)};
  const loaders=s=>{
   for(const [name,version]of Object.entries(versions))s=s.replace(new RegExp(name.replaceAll(".","\\.")+"(?:\\?[^\"'<>\\\\\\s]*)?","g"),name+"?v="+version);
   return s;
  };
  for(const name of ["index.html","js/platform-shell-v1.js","js/hu-public-repair.js","munkat-keresok/index.html"])await add(name,loaders,name!=="munkat-keresok/index.html");
  for(const name of ["sitemap.xml","sitemap-category-manager.xml"])await add(name,omitWorkerSitemap,false);
  await add(".htaccess",s=>{
   if(s.includes("# BEGIN HU WORKER SELECTION CATALOGUE"))return s;
   const block="# BEGIN HU WORKER SELECTION CATALOGUE\n<IfModule mod_rewrite.c>\nRewriteEngine On\nRewriteRule ^munkas-szakma(?:/.*)?$ php/category-manager-public.php?catalogue=worker [L]\n</IfModule>\n# END HU WORKER SELECTION CATALOGUE";
   if(s.includes("# END MANAGED SECURITY BASELINE"))return once(s,"# END MANAGED SECURITY BASELINE","# END MANAGED SECURITY BASELINE\n"+block);
   return once(s,"RewriteEngine On","RewriteEngine On\n"+block);
  });
  for(const p of plans){
   const backup=out+"/before/"+p.name;await fs.mkdir(path.dirname(backup),{recursive:true});await fs.writeFile(backup,p.before);
   if(sha(await read(c,root+p.name))!==sha(p.before))throw Error("Concurrent HU policy edit");
   const stage=root+p.name+".worker-policy-stage"+(p.name.endsWith(".php")?".php":"");
   try{
    await c.uploadFrom(Readable.from(p.after),stage);
    if(sha(await read(c,stage))!==sha(p.after))throw Error("Staged policy mismatch");
    if(sha(await read(c,root+p.name))!==sha(p.before))throw Error("Concurrent policy change");
    await c.rename(stage,root+p.name);
    if(sha(await read(c,root+p.name))!==sha(p.after))throw Error("Policy readback mismatch");
   }finally{await c.remove(stage,true).catch(()=>{});}
   console.log("Verified HU policy "+p.name);
  }
  await fs.mkdir(out,{recursive:true});await fs.writeFile(out+"/receipt.json",JSON.stringify(plans.map(p=>({name:p.name,sha:sha(p.after)})),null,2));
 }finally{c.close();}
}
module.exports={once,omitWorkerSitemap};
if(require.main===module)main().catch(e=>{console.error(e.message);process.exitCode=1;});
