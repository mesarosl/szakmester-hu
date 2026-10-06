"use strict";
const fs=require("node:fs/promises"),path=require("node:path");
const {connect,read,sha}=require("../daily-tips/remote.cjs");
const base="/tmp/category-manager-baseline",out="/tmp/category-manager-release";
function once(text,pattern,replacement,label){
 const matches=[...text.matchAll(new RegExp(pattern.source,pattern.flags.includes("g")?pattern.flags:pattern.flags+"g"))];
 if(matches.length!==1)throw Error("Unexpected admin integration anchor: "+label+" ("+matches.length+")");
 return text.replace(pattern,replacement);
}
function patchAdmin(source){
 if(source.includes("category-manager/bootstrap.php"))throw Error("Existing manager integration needs explicit review.");
 source=once(source,/\$tabPerms\s*=\s*\[/,match=>match+"\n    'category-manager' => 'admin_only',","permissions");
 source=once(source,/function isAdmin\(\): bool\s*\{[^\n]*\}/,match=>match+`
require_once dirname(rtrim(DATA_DIR, '/')) . '/admin/category-manager/reference.php';
if (($_GET['tab'] ?? '') === 'category-manager' && isset($_GET['cm_api']) && !isAdmin()) {
    http_response_code(403); header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store'); echo json_encode(['ok'=>false,'error'=>'Csak a főadmin kezelheti a kategóriákat.']); exit;
}
`,"API role gate");
 source=once(source,/\$tabPerms\s*=\s*\[/,match=>`
if ($tab === 'category-manager') {
    require dirname(rtrim(DATA_DIR, '/')) . '/admin/category-manager/bootstrap.php';
}
`+match,"bootstrap");
 source=once(source,/^\s*elseif\s*\(\$tab\s*===\s*'categories'[^\n]*\):/m,match=>`
elseif ($tab === 'category-manager' && isAdmin()):
    require dirname(rtrim(DATA_DIR, '/')) . '/admin/category-manager/view.php';
`+match,"view");
 source=source.replace(/(<a href="\?tab=categories")/,`<?php if (isAdmin()): ?><a href="?tab=category-manager">Kategóriakezelő – mesterek és munkások</a><?php endif; ?>\n$1`);
 if(!source.includes("Kategóriakezelő – mesterek és munkások"))throw Error("Admin navigation anchor missing.");
 for(const name of ["categoryLabel","activeCategorySlug"]){
  const pattern=new RegExp("(function "+name+"\\(string \\$value\\): string\\s*\\{)");
  if(pattern.test(source))source=source.replace(pattern,"$1\n    $value = categoryManagerCanonical($value);");
 }
 return source;
}
function patchWorkers(source){
 if(source.includes("category-manager-worker-reference.php"))throw Error("Existing worker compatibility layer needs review.");
 source=source.replace(/(declare\(strict_types=1\);)/,"$1\nrequire_once __DIR__ . '/category-manager-worker-reference.php';");
 source=source.replace(/dirname\(__DIR__\)\s*\.\s*'\/data\/worker-professions\.json'/g,"categoryManagerWorkerFile('worker-professions.json')");
 source=source.replace(/dirname\(__DIR__\)\s*\.\s*'\/data\/worker-profession-specialties\.json'/g,"categoryManagerWorkerFile('worker-profession-specialties.json')");
 source=once(source,/(function workerProfessionRows\(\): array \{[\s\S]*?)\n    return \$rows;/,match=>match.replace("return $rows;","return categoryManagerWorkerRows($rows);"),"worker rows");
 source=once(source,/(function workerProfessionChildren\(\?string \$parent = null\): array \{[\s\S]*?)(    return \$parent === null)/,(_,first,last)=>first+"    $rows = categoryManagerWorkerRows($rows, true);\n    $parent = categoryManagerWorkerParent($parent);\n"+last,"worker children");
 source=once(source,/function validatedWorkerSpecialties\(array \$input\): array \{/,match=>match+"\n    $input = categoryManagerWorkerInput($input);","worker references");
 source=source.replace("if (is_array($child) && isset($active[$child['parentSlug'] ?? ''])","if (is_array($child) && ($child['isActive'] ?? true) && isset($active[$child['parentSlug'] ?? ''])");
 return source;
}
async function run(){
 const baseline=JSON.parse(await fs.readFile(base+"/manifest.json","utf8")),manifest=[],domains={},c=await connect();
 await fs.mkdir(out,{recursive:true,mode:0o700});
 try{
  for(const [site,info] of Object.entries(baseline)){
   domains[site]={domain:info.domain};
   const remoteRoot=`/${info.domain}/public_html/`;
   async function candidate(remote,bytes){
    const current=await read(c,remoteRoot+remote);
    if(info.files[remote]!==undefined && (current?sha(current):null)!==info.files[remote])throw Error("Live source changed: "+site+"/"+remote);
    const local=out+"/"+site+"/"+remote.replaceAll("/","__");
    await fs.mkdir(path.dirname(local),{recursive:true,mode:0o700});await fs.writeFile(local,bytes,{mode:0o600});
    manifest.push({site,remote,local,expected:current?sha(current):null,sha:sha(bytes)});
    const mirror="artifacts/"+site+"/public/"+remote;
    if(!remote.endsWith("admin/index.php") && remote!==".htaccess"){
     await fs.mkdir(path.dirname(mirror),{recursive:true});await fs.writeFile(mirror,bytes);
    }
   }
   const active=!!info.files["admin/index.php"];
   const files=[
    ["CategoryStore.php","admin/category-manager/CategoryStore.php"],["CategoryUpdateController.php","admin/category-manager/CategoryUpdateController.php"],
    ["bootstrap.php","admin/category-manager/bootstrap.php"],["view.php","admin/category-manager/view.php"],["reference.php","admin/category-manager/reference.php"],
    ["private.htaccess","admin/category-manager/.htaccess"],
    ["worker-reference.php","php/category-manager-worker-reference.php"],["public.php","php/category-manager-public.php"],
    ["client.js","js/category-manager.js"],["client.css","css/category-manager.css"],
   ];
   // Countries without a real dashboard get local preparation only; do not activate a placeholder admin.
   if(!active){
    for(const [source,remote]of files){
     const mirror="artifacts/"+site+"/public/"+remote;await fs.mkdir(path.dirname(mirror),{recursive:true});await fs.writeFile(mirror,await fs.readFile(__dirname+"/"+source));
    }
    console.log("Prepared locally only; existing dashboard absent:",site);continue;
   }
   for(const [source,remote]of files)await candidate(remote,await fs.readFile(__dirname+"/"+source));
   const admin=await fs.readFile(base+"/"+site+"/admin/index.php","utf8");
   await candidate("admin/index.php",Buffer.from(patchAdmin(admin)));
   await candidate("admin/categories-manager.php",await fs.readFile(__dirname+"/entry.php"));
   const countries=site==="fachmeister"?["de","at"]:site==="mojmajstor"?["hr","si","ba","me","mk","rs"]:[];
   for(const country of countries){
    const wrapper=await read(c,remoteRoot+"admin/"+country+"/index.php");
    if(wrapper)await candidate("admin/"+country+"/categories-manager.php",await fs.readFile(__dirname+"/entry.php"));
   }
   if(info.files["php/worker-professions-core.php"]){
    const core=await fs.readFile(base+"/"+site+"/php/worker-professions-core.php","utf8");
    await candidate("php/worker-professions-core.php",Buffer.from(patchWorkers(core)));
   }
   const ht=await fs.readFile(base+"/"+site+"/.htaccess","utf8");
   const rule=site==="szakmester"
    ? "RewriteRule ^kategoria/.+/?$ php/category-manager-public.php?catalogue=master [QSA,L]\nRewriteRule ^munkas-szakma/.+/?$ php/category-manager-public.php?catalogue=worker [QSA,L]\n"
    : site==="fachmeister"
     ? "RewriteRule ^(de|at)/kategorie/.+/?$ php/category-manager-public.php?catalogue=master&country=$1 [QSA,L]\nRewriteRule ^(de|at)/beruf/.+/?$ php/category-manager-public.php?catalogue=worker&country=$1 [QSA,L]\n"
     : "RewriteRule ^(hr|si|ba|me|mk|rs)/kategorija/.+/?$ php/category-manager-public.php?catalogue=master&country=$1 [QSA,L]\nRewriteRule ^(hr|si|ba|me|mk|rs)/(zanimanje|poklic|profesija)/.+/?$ php/category-manager-public.php?catalogue=worker&country=$1 [QSA,L]\n";
   await candidate(".htaccess",Buffer.from("RewriteEngine On\n# Additive admin-managed category URLs; untouched nodes retain the legacy site.\n"+rule+ht));
   console.log("Prepared guarded category manager:",site);
  }
  await fs.writeFile(out+"/manifest.json",JSON.stringify(manifest),{mode:0o600});
  await fs.writeFile(out+"/domains.json",JSON.stringify(domains),{mode:0o600});
  console.log("Prepared",manifest.length,"code-only targets. No profiles, catalogues or tokens will be uploaded.");
 }finally{c.close()}
}
module.exports={patchAdmin,patchWorkers};
if(require.main===module)run().catch(e=>{console.error("Category manager release preparation:",e.message);process.exitCode=1});
