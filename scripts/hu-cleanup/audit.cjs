"use strict";
// Inventory only: never delete files, rows, tables or databases.
const fs=require("node:fs/promises"),path=require("node:path"),crypto=require("node:crypto");
const{Readable}=require("node:stream"),{execFileSync}=require("node:child_process");
const{connect,read,sha}=require("../daily-tips/remote.cjs");
const output="generated-artifacts/hu-cleanup";
const ignored=new Set(["node_modules",".git",".cache","admin-data","private-data","uploads","vendor"]);
const textExtensions=new Set([".php",".ts",".tsx",".js",".cjs",".mjs",".css",".html",".json",".toml",".sh"]);
async function walk(directory){
 const result=[];
 for(const entry of await fs.readdir(directory,{withFileTypes:true})){
  if(entry.isSymbolicLink()||ignored.has(entry.name)||entry.name.startsWith(".env"))continue;
  const file=path.join(directory,entry.name);
  if(entry.isDirectory())result.push(...await walk(file));
  else if(entry.isFile()){const stat=await fs.stat(file);result.push({file,size:stat.size});}
 }
 return result;
}
async function local(){
 const files=await walk("artifacts/szakmester"),groups={};
 for(const item of files){
  const dir=item.file.split("/")[2]||"(root)";
  groups[dir]??={files:0,bytes:0};groups[dir].files++;groups[dir].bytes+=item.size;
 }
 const tracked=execFileSync("git",["ls-files","-z","artifacts/szakmester/dist","artifacts/szakmester/dist-static"],{encoding:"utf8"}).split("\0").filter(Boolean);
 const publicFiles=files.filter(x=>x.file.startsWith("artifacts/szakmester/public/"));
 const bySize=new Map();
 for(const file of publicFiles){const ext=path.extname(file.file);if(![".js",".css",".png",".jpg",".jpeg",".webp",".svg",".woff2"].includes(ext))continue;const list=bySize.get(file.size)||[];list.push(file);bySize.set(file.size,list);}
 const hashes=new Map();
 for(const group of bySize.values())if(group.length>1)for(const file of group){
  const digest=sha(await fs.readFile(file.file));const list=hashes.get(digest)||[];list.push(file);hashes.set(digest,list);
 }
 const duplicates=[...hashes.values()].filter(g=>g.length>1).map(g=>({files:g.map(f=>f.file),eachBytes:g[0].size,
  duplicateBytes:(g.length-1)*g[0].size,decision:"Needs inbound, stored-data and cross-country reference checks; NOT approved for deletion"}));
 const candidates=files.filter(x=>/\.tsbuildinfo$|(?:^|\/)\.DS_Store$|(?:\.stage|\.bak|\.old|~)$/.test(x.file));
 const api=await walk("artifacts/api-server/src"),shared=await walk("lib");
 const sharedDbUsers=[];
 for(const item of api)if(path.extname(item.file)===".ts"&&(await fs.readFile(item.file,"utf8")).includes("@workspace/db"))sharedDbUsers.push(item.file);
 const code=[];
 for(const item of [...files.filter(x=>!x.file.includes("/dist")), ...api,...shared])
  if(textExtensions.has(path.extname(item.file))&&item.size<5000000)code.push({file:item.file,text:await fs.readFile(item.file,"utf8")});
 const report={at:new Date().toISOString(),scope:"HU only; no deletion",groups,trackedBuildFiles:tracked.length,
  productionOutput:"artifacts/szakmester/dist/public",duplicateGroups:duplicates,regenerableOrTemporaryCandidates:candidates,
  sharedPostgresConsumers:sharedDbUsers,protected:["Live approved and pending records","Country-shared SQL and files","Invoice registry even if empty","Images referenced in stored profiles","Existing public routes and compatibility URLs"],
  deletionApproved:[],deleted:[]};
 await fs.mkdir(output,{recursive:true});
 await fs.writeFile(output+"/local-inventory.json",JSON.stringify(report,null,2));
 console.log(JSON.stringify({groups,trackedBuildFiles:tracked.length,duplicateGroups:duplicates.length,
  duplicateBytes:duplicates.reduce((n,g)=>n+g.duplicateBytes,0),temporaryCandidates:candidates.map(c=>c.file),sharedPostgresConsumers:sharedDbUsers}));
 return code;
}
async function live(code){
 const c=await connect(),root="/szakmester.hu/public_html";
 const nonce=crypto.randomBytes(20).toString("hex"),token=crypto.randomBytes(32).toString("hex");
 const digest=sha(Buffer.from(token)),name="cleanup-read-"+nonce+".php",target=root+"/admin/"+name;
 let uploaded=false;
 try{
  const inventories={};
  for(const folder of ["","assets","js","php","admin"]){
   const rows=await c.list(root+(folder?"/"+folder:""));
   inventories[folder||"(root)"]={files:rows.filter(r=>r.isFile).length,bytes:rows.filter(r=>r.isFile).reduce((n,r)=>n+r.size,0),
    potentialLeftovers:rows.filter(r=>r.isFile&&/(?:\.bak|\.old|\.stage|~)$|(?:probe|diagnostic|testmail|\.map$)/i.test(r.name)).map(r=>({name:r.name,bytes:r.size}))};
  }
  const php=`<?php
ini_set('display_errors','0');header('Content-Type: application/json');header('Cache-Control: no-store');
if(($_SERVER['REQUEST_METHOD']??'')!=='POST'||($_SERVER['HTTP_HOST']??'')!=='www.szakmester.hu'||time()>${Math.floor(Date.now()/1000)+600}||!hash_equals('${digest}',hash('sha256',$_SERVER['HTTP_X_CHECK']??''))){http_response_code(404);echo '{}';exit;}
try{
 define('ADRIAGROUP_INTERNAL',true);
 $root=dirname(__DIR__);$config=require dirname($root).'/private-data/invoice-sql.php';$pdo=$config['pdo']??null;
 if(!$pdo instanceof PDO||$pdo->getAttribute(PDO::ATTR_DRIVER_NAME)!=='mysql')throw new RuntimeException('Expected verified central MySQL');
 $pdo->exec('SET TRANSACTION READ ONLY');$pdo->beginTransaction();
 $tables=$pdo->query('SELECT TABLE_NAME AS table_name,TABLE_TYPE AS table_type,TABLE_ROWS AS estimated_rows FROM information_schema.TABLES WHERE TABLE_SCHEMA=DATABASE() ORDER BY TABLE_NAME')->fetchAll(PDO::FETCH_ASSOC);
 $relations=$pdo->query('SELECT TABLE_NAME AS source_table,REFERENCED_TABLE_NAME AS target_table FROM information_schema.KEY_COLUMN_USAGE WHERE CONSTRAINT_SCHEMA=DATABASE() AND REFERENCED_TABLE_NAME IS NOT NULL')->fetchAll(PDO::FETCH_ASSOC);
 $pdo->rollBack();
 echo json_encode(['ok'=>true,'driver'=>'mysql','metadataOnly'=>true,'rowCountsAreEstimates'=>true,'tables'=>$tables,'foreignKeys'=>$relations]);
}catch(Throwable){if(isset($pdo)&&$pdo instanceof PDO&&$pdo->inTransaction())$pdo->rollBack();http_response_code(503);echo '{"ok":false,"metadataOnly":true}';}
`;
  execFileSync("php",["-l"],{input:php,stdio:["pipe","ignore","pipe"]});
  await c.uploadFrom(Readable.from(php),target);uploaded=true;
  if(sha(await read(c,target))!==sha(Buffer.from(php)))throw Error("Audit helper readback mismatch");
  const response=await fetch("https://www.szakmester.hu/admin/"+name,{method:"POST",redirect:"error",headers:{"X-Check":token},signal:AbortSignal.timeout(45000)});
  const data=await response.json();if(!response.ok||!data.ok)throw Error("Read-only SQL metadata audit unavailable");
  for(const table of data.tables){
   table.sourceReferences=code.filter(f=>f.text.includes(table.table_name)).map(f=>f.file);
   table.deletionDecision="Not approved; empty or no literal reference does not prove unused";
  }
  const routes=["/","/arjegyzek","/kontakt","/rolunk","/impresszum","/aszf","/adatvedelem","/cookie-kezeles","/mesterek-hirdetesei","/munkat-keresok","/szakmesterek","/webshop","/registration.php?country=hu","/munka-feladas.php","/premium-shop/index.php"];
  const urls=[];
  for(const route of routes){const r=await fetch("https://www.szakmester.hu"+route,{signal:AbortSignal.timeout(20000)});urls.push({route,status:r.status,finalPath:new URL(r.url).pathname});await r.body?.cancel();}
  const report={at:new Date().toISOString(),readOnly:true,ftpInventories:inventories,sql:data,routeChecks:urls,deleted:[]};
  await fs.writeFile(output+"/live-inventory.json",JSON.stringify(report,null,2));
  console.log(JSON.stringify({liveFolders:inventories,tables:data.tables.map(t=>({name:t.table_name,estimatedRows:t.estimated_rows,references:t.sourceReferences.length})),foreignKeys:data.foreignKeys.length,routes:urls}));
 }finally{
  if(uploaded)await c.remove(target);
  c.close();
 }
}
(async()=>{const code=await local();if(process.argv.includes("--live-read-only"))await live(code);})()
 .catch(()=>{console.error("Audit incomplete; no deletion performed; private details withheld.");process.exitCode=1;});
