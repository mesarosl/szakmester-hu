"use strict";
// Creates an isolated local test harness. Never upload this harness to Loopia.
const fs=require("node:fs/promises"),{execFileSync}=require("node:child_process");
const path=require("node:path");
const root=path.resolve("generated-artifacts/registration-sheet-qa");
(async()=>{
 const env=JSON.parse(await fs.readFile(root+"/env.json","utf8"));
 await fs.mkdir(root+"/public/admin-data",{recursive:true});
 await fs.mkdir(root+"/public/data",{recursive:true});
 for(const name of ["registration.php","mester-adatlap-feladas.php","hirdetes.php"]) {
  await fs.copyFile("artifacts/szakmester/public/"+name,root+"/public/"+name);
 }
 for(const name of ["data/categories.json","data/work-countries.json","data/postcodes.json","data/hu-public-postcodes.json","admin-data/subcategories.json","admin-data/platform-category-ads.json"]){
  try{await fs.copyFile("artifacts/szakmester/public/"+name,root+"/public/"+name);}catch(error){if(error.code!=="ENOENT")throw error;}
 }
 // Category content is admin-managed live data, not necessarily in the checkout.
 for(const [url,target] of [
  ["https://www.szakmester.hu/data/categories.json","data/categories.json"],
  ["https://www.szakmester.hu/php/subcategories.php?all=1","admin-data/subcategories.json"]
 ]){
  const response=await fetch(url,{signal:AbortSignal.timeout(30000)});
  if(!response.ok)throw Error("Live public catalogue unavailable");
  const rows=await response.json();if(!Array.isArray(rows))throw Error("Invalid live public catalogue");
  await fs.writeFile(root+"/public/"+target,JSON.stringify(rows));
 }
 await fs.copyFile("artifacts/szakmester/public/services/hu-search-intents.json",root+"/public/services/hu-search-intents.json");
 await fs.writeFile(root+"/public/admin-data/approved-masters.json","[]");
 await fs.copyFile("services/ImageOptimizer.php",root+"/public/services/ImageOptimizer.php");
 await fs.writeFile(root+"/public/php/email-registration-mailer.php",`<?php
function emailRegistrationConfiguration():array{return ['enabled'=>true];}
function emailRegistrationSend(array $context,string $recipient,string $subject,string $body):bool{
 file_put_contents(getenv('SHEET_QA_MAIL'),json_encode(compact('recipient','subject','body'))."\\n",FILE_APPEND|LOCK_EX);return true;
}`);
 // Captured mail is local-only synthetic test data, not a real mailbox.
 let router=await fs.readFile(root+"/router.php","utf8");
 const marker="$file=realpath($public.$path);";
 router=router.replace(marker,`
if($path==='/qa-mail'){header('Content-Type: application/json');$rows=[];
 foreach(file(getenv('SHEET_QA_MAIL'),FILE_IGNORE_NEW_LINES)?:[]as$line){$d=json_decode($line,true);if(is_array($d))$rows[]=$d;}
 echo json_encode($rows);exit;}
if($path==='/qa-projection'){
 header('Content-Type: application/json');
 define('HU_PUBLIC_MASTERS_LIBRARY_ONLY',true);
 require_once $public.'/php/profile-read-guard.php';
 require_once $public.'/php/public-member-registrations.php';
 require_once $public.'/php/hu-public-masters.php';
 $rows=pmp_registered_masters('HU');
 echo json_encode(['approved'=>$rows,'visitor'=>huPublicMasterRows($rows,[])]);exit;
}
if(in_array($path,['/registration.php','/mester-adatlap-feladas.php','/hirdetes.php','/php/email-registration-api.php','/php/worker-account.php','/php/hu-master-media.php','/php/map-master-search.php'],true)){
 require $public.$path;exit;
}
`+marker);
 await fs.writeFile(root+"/full-audit-router.php",router);
 await fs.writeFile(root+"/full-audit-server.cjs",`const{spawn}=require('node:child_process'),fs=require('node:fs');const env=JSON.parse(fs.readFileSync(${JSON.stringify(root+"/env.json")},'utf8'));const p=spawn('php',['-S','127.0.0.1:8766',${JSON.stringify(root+"/full-audit-router.php")}],{env:{...process.env,...env},stdio:'inherit'});process.on('SIGTERM',()=>p.kill('SIGTERM'));p.on('exit',code=>process.exit(code??1));`);
 execFileSync("php",["-l",root+"/full-audit-router.php"],{stdio:"inherit"});
 console.log("Isolated audit harness ready at port 8766; no live accounts or outgoing SMTP.");
})().catch(error=>{console.error(error.message);process.exitCode=1;});
