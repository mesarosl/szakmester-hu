/* Scoped, baseline-checked FTPS release. No account, quiz, approval or admin data uploads. */
const fs=require("node:fs/promises"),path=require("node:path"),crypto=require("node:crypto");
const {execFileSync}=require("node:child_process");
const {connect,download}=require("./official-country-mirror.cjs");
const sites={szakmester:"szakmester.hu",fachmeister:"fachmeister.eu",mojmajstor:"mojmajstor.eu",
 masterbun:"masterbun.ro",dobrymistrz:"dobrymistrz.pl",werkbijons:"werkbijons.eu",mastrolavoro:"mastrolavoro.it"};
const base="/tmp/profile-guard-release",sha=b=>crypto.createHash("sha256").update(b).digest("hex");
const helper="php/profile-read-guard.php",notice="js/profile-busy-notice-v1.js";
function once(code,old,next) {
 if(code.split(old).length!==2)throw Error("Unreviewed PHP structure: "+old.slice(0,55));
 return code.replace(old,next);
}
function mapPatch(code,model) {
 if(code.includes("profile-read-guard.php"))return code;
 let next=once(code,"declare(strict_types=1);","declare(strict_types=1);\nrequire_once __DIR__.'/profile-read-guard.php';\nheader('Content-Type: application/json; charset=utf-8');\nheader('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');\nheader('Access-Control-Allow-Origin: *');\nfunction nmf_run_master_search():void {");
 const old=next.match(/    \$raw = @?file_get_contents\(\$file\);\n    \$decoded = is_string\(\$raw\) \? json_decode\(\$raw, true\) : null;/)?.[0];
 if(!old)throw Error("Unreviewed master source reader");
 next=once(next,old,"    $decoded = ProfileReadGuard::json($file,16*1024*1024);");
 if(next.includes("?>"))throw Error("Unexpected PHP closing tag");
 const at=model.indexOf("\n}\n\n$slot=null;");
 if(at<0)throw Error("Missing master admission wrapper");
 return next.trimEnd()+model.slice(at)+"\n";
}
function quizBefore(code) {
 let before=once(code,"require_once __DIR__ . '/profile-read-guard.php';\n","");
 before=once(before,"$readOnly ? LOCK_SH | LOCK_NB : LOCK_EX","$readOnly ? LOCK_SH : LOCK_EX");
 before=once(before,"            $state = ProfileReadGuard::json($path, 8_000_000);",
  "            $raw = @file_get_contents($path);\n            if (!is_string($raw) || strlen($raw) > 8_000_000) throw new RuntimeException('Hibás eredménytár.');\n            $state = json_decode($raw, true);");
 const at=before.indexOf("function workerQuizPublicResults(string $owner): ?array {"),end=before.indexOf("\n}",at)+2;
 const current=before.slice(at,end),inner=current.slice(current.indexOf("    $out = workerQuizStore"),current.indexOf("        });"));
 if(!inner.endsWith("\n"))throw Error("Unexpected result projection");
 return before.slice(0,at)+"function workerQuizPublicResults(string $owner): ?array {\n"+inner+"}"+before.slice(end);
}
function workersBefore(code) {
 let before=once(code,", bool $includeResults = true","");
 before=before.replaceAll("$includeResults ? workerQuizAttachPublicResults($public, $worker, $market) : $public","workerQuizAttachPublicResults($public, $worker, $market)");
 before=once(before,"projectPublicWorker($worker, $allowedCountries, $market, false)","projectPublicWorker($worker, $allowedCountries, $market)");
 before=once(before,"$items[] = ['public'=>$public,'worker'=>$worker];","$items[] = $public;");
 before=once(before,"strcasecmp($left['public']['displayName'], $right['public']['displayName'])","strcasecmp($left['displayName'], $right['displayName'])");
 before=once(before,"    $selected=array_map(static fn($item)=>workerQuizAttachPublicResults($item['public'],$item['worker'],$market),array_slice($items,0,$limit));\n    return ['items' => $selected, 'total' => $total];",
  "    return ['items' => array_slice($items, 0, $limit), 'total' => $total];");
 before=once(before,"LOCK_SH | LOCK_NB","LOCK_SH");
 before=once(before,"        throw new RuntimeException('PROFILE_READ_BUSY');","        http_response_code(503);\n        echo json_encode(['error' => 'A munkakeresői profilok jelenleg nem érhetők el.'], JSON_UNESCAPED_UNICODE);\n        return;");
 before=once(before,"    try {\n        $size=fstat($handle)['size']??0;\n        ProfileReadGuard::budget((int)$size);\n        $contents = stream_get_contents($handle, 5 * 1024 * 1024 + 1);\n    } finally { flock($handle, LOCK_UN); fclose($handle); }",
  "    $contents = stream_get_contents($handle, 5 * 1024 * 1024 + 1);\n    flock($handle, LOCK_UN);\n    fclose($handle);");
 const at=before.indexOf("if (!defined('PUBLIC_WORKERS_TEST_MODE')) {");
 if(at<0)throw Error("Missing public worker wrapper");
 return before.slice(0,at)+"if (!defined('PUBLIC_WORKERS_TEST_MODE')) runPublicWorkerSearch();\n";
}
function workersLivePatch(code,model) {
 // Preserve the reviewed live v2 consent/projection implementation; do not activate local v3.
 if(code.includes("ProfileReadGuard::admit"))return code;
 let next=once(code,"function projectPublicWorker(array $worker, ?array $allowedCountries = null): ?array {",
  "function projectPublicWorker(array $worker, ?array $allowedCountries = null, bool $includeResults = true): ?array {");
 next=once(next,"return workerQuizAttachPublicResults($public, $worker, 'HU');",
  "return $includeResults ? workerQuizAttachPublicResults($public, $worker, 'HU') : $public;");
 next=once(next,"$public = projectPublicWorker($worker, $allowedCountries);","$public = projectPublicWorker($worker, $allowedCountries, false);");
 next=once(next,"$items[] = $public;","$items[] = ['public'=>$public,'worker'=>$worker];");
 next=once(next,"strcasecmp($left['displayName'], $right['displayName'])","strcasecmp($left['public']['displayName'], $right['public']['displayName'])");
 next=once(next,"return ['items' => array_slice($items, 0, $limit), 'total' => $total];",
  "$selected=array_map(static fn($item)=>workerQuizAttachPublicResults($item['public'],$item['worker'],'HU'),array_slice($items,0,$limit));\n    return ['items' => $selected, 'total' => $total];");
 next=once(next,"flock($handle, LOCK_SH)","flock($handle, LOCK_SH | LOCK_NB)");
 const lockAt=next.indexOf("    if (!$handle || !flock($handle, LOCK_SH | LOCK_NB)) {"),lockEnd=next.indexOf("\n    }",lockAt)+6;
 if(lockAt<0)throw Error("Missing approved-worker lock guard");
 const lockBlock=next.slice(lockAt,lockEnd);
 next=once(next,lockBlock,once(lockBlock,"        http_response_code(503);\n        echo json_encode(['error' => 'A munkakeresői profilok jelenleg nem érhetők el.'], JSON_UNESCAPED_UNICODE);\n        return;",
  "        throw new RuntimeException('PROFILE_READ_BUSY');"));
 next=once(next,"    $contents = stream_get_contents($handle, 5 * 1024 * 1024 + 1);\n    flock($handle, LOCK_UN);\n    fclose($handle);",
  "    try {\n        ProfileReadGuard::budget((int)(fstat($handle)['size']??0));\n        $contents = stream_get_contents($handle, 5 * 1024 * 1024 + 1);\n    } finally { flock($handle,LOCK_UN); fclose($handle); }");
 const wrapper=model.slice(model.indexOf("if (!defined('PUBLIC_WORKERS_TEST_MODE')) {"));
 return once(next,"if (!defined('PUBLIC_WORKERS_TEST_MODE')) runPublicWorkerSearch();",wrapper.trimEnd());
}
async function prepare() {
 for(const site of Object.keys(sites))for(const name of[helper,notice]){
  const target="artifacts/"+site+"/public/"+name;await fs.mkdir(path.dirname(target),{recursive:true});
  await fs.writeFile(target,await fs.readFile("artifacts/szakmester/public/"+name));
 }
}
async function get(c,root,name){try{return await download(c,root+"/"+name);}catch(e){if(e.code===550)return null;throw e;}}
async function capture(site) {
 if(!sites[site])throw Error("Unknown managed site");
 const folder=path.join(base,site),root="/"+sites[site]+"/public_html",c=await connect();
 try {
  await fs.mkdir(folder,{recursive:true,mode:0o700});
  const records={},updates={},entries={},missing=[];
  async function record(name){const b=await get(c,root,name);records[name]=b?sha(b):null;return b;}
  const guard=await fs.readFile("artifacts/szakmester/public/"+helper);
  const busy=await fs.readFile("artifacts/szakmester/public/"+notice);
  await record(helper);await record(notice);updates[helper]=guard.toString();updates[notice]=busy.toString();
  const modelMap=await fs.readFile("artifacts/szakmester/public/php/map-master-search.php","utf8");
  const map=await record("php/map-master-search.php");
  if(map)updates["php/map-master-search.php"]=mapPatch(map.toString(),modelMap);else missing.push("map-master-search.php");
  const country=await record("php/country-public-listings.php");
  if(country) {
   const original=await fs.readFile("artifacts/mojmajstor/public/php/country-public-listings.php");
   const next=await fs.readFile("artifacts/fachmeister/public/php/country-public-listings.php");
   if(!country.equals(original)&&!country.equals(next))throw Error("Unreviewed country controller drift: "+site);
   updates["php/country-public-listings.php"]=next.toString();
  } else missing.push("country-public-listings.php");
  if(site==="szakmester")for(const name of ["worker-quiz-core.php","public-workers.php"]) {
   const live=await record("php/"+name),next=await fs.readFile("artifacts/szakmester/public/php/"+name,"utf8");
   const before=name==="worker-quiz-core.php"?quizBefore(next):workersBefore(next);
   if(name==="public-workers.php"&&live&&!live.equals(Buffer.from(before))&&!live.equals(Buffer.from(next))) {
    updates["php/"+name]=workersLivePatch(live.toString(),next);
    continue;
   }
   if(!live||(!live.equals(Buffer.from(before))&&!live.equals(Buffer.from(next)))) {
    if(live)await fs.writeFile(path.join(folder,name+".live.php"),live);
    await fs.writeFile(path.join(folder,name+".expected.php"),before);
    throw Error("Unreviewed public profile drift: "+name);
   }
   updates["php/"+name]=next;
  }
  const directories=(await c.list(root)).filter(x=>x.isDirectory&&!/^(admin|admin-data.*|data.*|assets|php|api|images|media|flags|icons|js|css|fonts|job-seeker.*|latvanytervek)$/.test(x.name));
  for(const name of ["index.html",...directories.map(x=>x.name+"/index.html")]) {
   const html=await record(name);if(!html)continue;
   entries[name]=html.toString();
   if(!entries[name].includes("/"+notice)) {
    const tag='<script defer src="/'+notice+'?v=profile-guards-1"></script>\n';
    const at=entries[name].search(/<script\b/);
    const next=at>=0?entries[name].slice(0,at)+tag+entries[name].slice(at):entries[name].replace("</head>",tag+"</head>");
    if(next===entries[name])throw Error("Missing HTML insertion point: "+name);
    updates[name]=next;
   }
  }
  const protectedNames=["index.php",".htaccess","sitemap.xml","php/worker-account-core.php","admin-data/approved-workers.json","admin-data/approved-masters.json"];
  for(const name of protectedNames)await record(name);
  // Private JSON bodies never enter the saved baseline.
  const manifest={site,domain:sites[site],records,updates,protectedNames,missing};
  await fs.writeFile(path.join(folder,"capture.json"),JSON.stringify(manifest),{mode:0o600});
  for(const [name,code]of Object.entries(updates))if(name.endsWith(".php")) {
   const file=path.join(folder,path.basename(name));await fs.writeFile(file,code);execFileSync("php",["-l",file]);
  }
  console.log(JSON.stringify({captured:site,php:Object.keys(updates).filter(x=>x.endsWith(".php")),entries:Object.keys(entries).length,missing}));
 } finally {c.close();}
}
async function publish(site) {
 const folder=path.join(base,site),m=JSON.parse(await fs.readFile(path.join(folder,"capture.json"))),root="/"+m.domain+"/public_html",c=await connect();
 try {
  for(const[name,digest]of Object.entries(m.records)) {
   const b=await get(c,root,name);
   if((b?sha(b):null)!==digest && (!m.updates[name]||!b||sha(b)!==sha(m.updates[name])))throw Error("Live drift: "+name);
  }
  for(const[name,code]of Object.entries(m.updates)) {
   const existing=await get(c,root,name);if(existing&&sha(existing)===sha(code))continue;
   const temp=path.join(folder,name.replaceAll("/","_")+".stage");await fs.writeFile(temp,code);
   await c.uploadFrom(temp,root+"/"+name+".profile-stage");
   if(sha(await download(c,root+"/"+name+".profile-stage"))!==sha(code))throw Error("Stage mismatch: "+name);
  }
  // Insertion order activates helper before dependent PHP and HTML.
  for(const[name,code]of Object.entries(m.updates)) {
   const current=await get(c,root,name);if(current&&sha(current)===sha(code))continue;
   if((current?sha(current):null)!==m.records[name])throw Error("Activation drift: "+name);
   await c.rename(root+"/"+name+".profile-stage",root+"/"+name);
   if(sha(await download(c,root+"/"+name))!==sha(code))throw Error("Readback mismatch: "+name);
  }
  for(const name of m.protectedNames) {
   const b=await get(c,root,name);if((b?sha(b):null)!==m.records[name])throw Error("Protected source changed: "+name);
  }
  const report={domain:m.domain,publishedFiles:Object.keys(m.updates),missingControllers:m.missing,
   protectedFilesUnchanged:true,privateDataUploaded:false,businessRulesChanged:false,
   capacityGuarantee:false,note:"Limits and fresh, writer-locked public projection caches; hosting capacity is not load-certified."};
  const notes="artifacts/"+site+"/notes";await fs.mkdir(notes,{recursive:true});
  await fs.writeFile(notes+"/profile-read-guards.json",JSON.stringify(report,null,2)+"\n");
  // Keep artifact sources in sync with the verified live candidate.
  for(const[name,code]of Object.entries(m.updates))if((name.startsWith("php/")||name===notice)&&!(site==="szakmester"&&name==="php/public-workers.php")) {
   const target="artifacts/"+site+"/public/"+name;await fs.mkdir(path.dirname(target),{recursive:true});await fs.writeFile(target,code);
  }
  console.log(JSON.stringify({published:site,files:Object.keys(m.updates).length,protectedUnchanged:true,missing:m.missing}));
 } finally {c.close();}
}
module.exports={mapPatch,workersLivePatch};
if(require.main===module)(process.argv[2]==="prepare"?prepare():process.argv[2]==="capture"?capture(process.argv[3]):publish(process.argv[3])).catch(e=>{console.error(e.message);process.exitCode=1;});
