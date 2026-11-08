"use strict";
const fs=require("node:fs/promises"),{Readable}=require("node:stream"),{execFileSync}=require("node:child_process");
const crypto=require("node:crypto"),assert=require("node:assert/strict");
const {connect,read,sha}=require("../daily-tips/remote.cjs");
const local="artifacts/szakmester/public/",root="/szakmester.hu/public_html/";
const out="generated-artifacts/registration-owner-notice";
async function main(){
 const recipient=process.argv[2];
 assert.match(recipient||"",/^[A-Za-z0-9.!#$%&*+/=?^_`{|}~-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/);
 const stamp=Date.now(),nonce=crypto.randomBytes(12).toString("hex"),token=crypto.randomBytes(32).toString("hex");
 const digest=sha(Buffer.from(token)),name="owner-notice-check-"+nonce+".php",endpoint=root+"php/"+name;
 const backup="/szakmester.hu/private-data/owner-notice-backups/"+stamp;
 const config=Buffer.from("<?php\nif (!defined('REGISTRATION_OWNER_NOTICE_INTERNAL')) { http_response_code(404); exit; }\nreturn ['recipient'=>"+JSON.stringify(recipient)+"];\n");
 const plans=[];
 for(const n of ["php/registration-owner-notice.php","php/email-registration-api.php"]){
  const next=await fs.readFile(local+n);
  execFileSync("php",["-l"],{input:next,stdio:["pipe","ignore","pipe"]});
  let expected=null;try{expected=execFileSync("git",["show","HEAD:"+local+n],{stdio:["ignore","pipe","ignore"]});}catch{}
  plans.push({name:n,path:root+n,next,expected});
 }
 plans.unshift({name:"private-config",path:"/szakmester.hu/private-data/registration-owner-notice.php",next:config,expected:null});
 const php=`<?php
declare(strict_types=1);
ini_set('display_errors','0');
header('Content-Type: application/json');header('Cache-Control: no-store');header('X-Robots-Tag: noindex');
if(($_SERVER['REQUEST_METHOD']??'')!=='POST'||($_SERVER['HTTP_HOST']??'')!=='www.szakmester.hu'||time()>${Math.floor(Date.now()/1000)+900}
 ||!hash_equals('${digest}',hash('sha256',$_SERVER['HTTP_X_CHECK']??''))){http_response_code(404);echo '{}';exit;}
require_once __DIR__.'/email-account-primitives.php';
require_once __DIR__.'/email-registration-mailer.php';
require_once __DIR__.'/registration-owner-notice.php';
$mode=$_SERVER['HTTP_X_MODE']??'inspect';
$inspect=static function():array {
 $s=workerAccountWithStore(static function(array &$state):array {
  $counts=[];
  foreach($state['accounts'] as $row) if(isset($row['ownerRegistrationNotice'])){
   $status=$row['ownerRegistrationNotice']['status']??'unknown';$counts[$status]=($counts[$status]??0)+1;
  }
  return [$counts,false];
 });return ['ok'=>$s!==null,'states'=>$s[0]??[]];
};
if($mode==='deliver'){
 $once=dirname(__DIR__,2).'/private-data/.owner-notice-check-${nonce}';
 $lock=@fopen($once,'x');if(!$lock){http_response_code(409);echo '{"ok":false,"state":"already_attempted"}';exit;}fclose($lock);chmod($once,0600);
 $selected=workerAccountWithStore(static function(array &$state):array {
  $key=null;
  foreach($state['accounts'] as $i=>$row) if(registrationOwnerNoticeEligible($row)
   && substr($row['createdAt']??'',0,10)==='2026-11-08'
   && ($key===null||strcmp($row['createdAt'],$state['accounts'][$key]['createdAt'])>0))$key=$i;
  if($key===null)return [false,false];
  registrationOwnerNoticeQueue($state['accounts'][$key]);return [true,true];
 });
 if(!($selected[0]??false)){http_response_code(503);echo '{"ok":false,"state":"no_matching_recent_account"}';exit;}
 $result=registrationOwnerNoticeDeliver();echo json_encode(['ok'=>$result['state']==='smtp_accepted','delivery'=>$result,'inspection'=>$inspect()]);exit;
}
echo json_encode($inspect());
`;
 execFileSync("php",["-l"],{input:php,stdio:["pipe","ignore","pipe"]});
 await fs.mkdir(out,{recursive:true});
 const c=await connect();let uploaded=false,attempted=false;
 try{
  for(const p of plans){p.before=await read(c,p.path);assert.equal(p.before?sha(p.before):null,p.expected?sha(p.expected):null,"Live/source drift: "+p.name);}
  await c.ensureDir(backup);
  for(const p of plans){
   if(p.before){const dest=backup+"/"+p.name.replaceAll("/","_");await c.uploadFrom(Readable.from(p.before),dest);assert.equal(sha(await read(c,dest)),sha(p.before));}
   const stage=p.path+".stage-"+stamp+".php";
   try{
    await c.uploadFrom(Readable.from(p.next),stage);assert.equal(sha(await read(c,stage)),sha(p.next));
    const current=await read(c,p.path);assert.equal(current?sha(current):null,p.before?sha(p.before):null);
    await c.rename(stage,p.path);assert.equal(sha(await read(c,p.path)),sha(p.next));
   }finally{await c.remove(stage).catch(()=>{});}
   console.log("Verified release:",p.name);
  }
  await fs.writeFile(out+"/release.json",JSON.stringify({backup,files:plans.map(p=>({name:p.name,before:p.before?sha(p.before):null,after:sha(p.next)}))},null,2));
  await c.uploadFrom(Readable.from(php),endpoint);uploaded=true;assert.equal(sha(await read(c,endpoint)),sha(Buffer.from(php)));
  const url="https://www.szakmester.hu/php/"+name;
  assert.equal((await fetch(url,{signal:AbortSignal.timeout(20000)})).status,404,"Diagnostic endpoint must deny unauthenticated access");
  await fs.writeFile(out+"/delivery.json",JSON.stringify({state:"attempted",automaticResendForbidden:true}));
  attempted=true;
  const response=await fetch(url,{method:"POST",headers:{"X-Check":token,"X-Mode":"deliver"},signal:AbortSignal.timeout(75000)});
  const result=await response.json();
  await fs.writeFile(out+"/delivery.json",JSON.stringify(result,null,2));console.log(JSON.stringify(result));
  assert.equal(result.ok,true,"SMTP delivery not confirmed; do not resend automatically");
  const again=await fetch(url,{method:"POST",headers:{"X-Check":token,"X-Mode":"inspect"},signal:AbortSignal.timeout(20000)});
  const evidence=await again.json();assert.equal(evidence.ok,true);console.log("Persisted delivery status:",JSON.stringify(evidence));
 }catch(error){
  console.error(attempted?"Live check attempted: inspect delivery receipt before any resend.":"Release stopped before live mail check.");
  throw error;
 }finally{
  if(uploaded){await c.remove(endpoint);console.log("Temporary check endpoint removed.");}
  await c.remove("/szakmester.hu/private-data/.owner-notice-check-"+nonce).catch(()=>{});
  c.close();
 }
}
main().catch(error=>{console.error(error.message);process.exitCode=1;});
