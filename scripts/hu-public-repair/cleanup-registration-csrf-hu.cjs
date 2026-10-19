"use strict";
const fs=require("node:fs/promises"),{Readable}=require("node:stream"),{randomBytes,createHash}=require("node:crypto");
const{connect,read}=require("../daily-tips/remote.cjs");
(async()=>{
  const fixtures=JSON.parse(await fs.readFile("/tmp/hu-launch-browser-fixtures.json","utf8"));
  const selected=fixtures.map(({email,role,username})=>({email,role,username}));
  if(selected.length!==3||selected.some(f=>!/^szaklaunch[a-f0-9]{12}@[a-z0-9.-]+$/.test(f.email)||!["master","worker","megrendelo"].includes(f.role)||!/^HUlaunch[a-f0-9]{12}(master|worker|megrendelo)$/.test(f.username)))throw Error("Synthetic-fixture cleanup scope rejected");
  const token=randomBytes(32).toString("hex"),digest=createHash("sha256").update(token).digest("hex");
  const file="registration-fixture-cleanup-"+randomBytes(12).toString("hex")+".php",remote="/szakmester.hu/public_html/php/"+file;
  const php=`<?php
declare(strict_types=1);ini_set('display_errors','0');
header('Content-Type: application/json');header('Cache-Control: no-store');header('X-Robots-Tag: noindex');
if(($_SERVER['REQUEST_METHOD']??'')!=='POST'||!hash_equals('${digest}',hash('sha256',$_SERVER['HTTP_X_FIXTURE_CLEANUP']??''))){http_response_code(404);echo '{"ok":false}';exit;}
require __DIR__.'/email-account-primitives.php';
$items=json_decode(file_get_contents('php://input'),true);
if(!is_array($items)||count($items)!==3){http_response_code(400);exit;}
foreach($items as $item)if(!is_array($item)||!preg_match('/^szaklaunch[a-f0-9]{12}@[a-z0-9.-]+$/D',$item['email']??'')||!in_array($item['role']??'',['master','worker','megrendelo'],true)||!preg_match('/^HUlaunch[a-f0-9]{12}(master|worker|megrendelo)$/D',$item['username']??'')){http_response_code(400);exit;}
$out=workerAccountWithStore(static function(array &$state)use($items):array{
 $deleted=0;
 foreach($state['accounts'] as $id=>$row)foreach($items as $item){
  if(($row['email']??'')!==$item['email']||workerAccountRole($row)!==$item['role']||strtolower((string)($row['country']??''))!=='hu'||($row['originDomain']??'')!=='szakmester.hu')continue;
  if(!isset($row['emailRegistrationConsentAt'])||($row['username']??'')!==$item['username'])continue;
  unset($state['accounts'][$id]);$deleted++;break;
 }
 $remaining=0;
 foreach($state['accounts'] as $row)foreach($items as $item)if(($row['email']??'')===$item['email']&&workerAccountRole($row)===$item['role'])$remaining++;
 return [['deleted'=>$deleted,'remaining'=>$remaining],$deleted>0];
});
echo json_encode(['ok'=>is_array($out),'deleted'=>$out[0]['deleted']??0,'remaining'=>$out[0]['remaining']??-1]);`;
  const c=await connect();let result;
  try{
    await c.uploadFrom(Readable.from(php),remote);
    const url="https://www.szakmester.hu/php/"+file;
    if((await fetch(url)).status!==404)throw Error("Cleanup guard failed");
    const response=await fetch(url,{method:"POST",headers:{"Content-Type":"application/json","X-Fixture-Cleanup":token},body:JSON.stringify(selected)});
    result=await response.json();
    if(!response.ok||result.ok!==true||result.remaining!==0)throw Error("Fixture cleanup incomplete");
  }finally{
    try{
      await c.remove(remote);
      // Loopia may serve the SPA with HTTP 200 for a missing PHP path.
      if(await read(c,remote))throw Error("Temporary cleanup endpoint still present on FTP");
    }finally{c.close();}
  }
  console.log("Removed exactly own HU synthetic accounts: "+result.deleted+"; remaining fixtures: "+result.remaining+"; temporary endpoint removed.");
  const mailbox=JSON.parse(await fs.readFile("/tmp/hu-launch-mailbox.json","utf8"));
  if(!/^https:\/\/api\.mail\.(?:tm|gw)$/.test(mailbox.api)||mailbox.box!==fixtures[0].email)throw Error("Mailbox cleanup scope rejected");
  const headers={Authorization:"Bearer "+mailbox.auth},me=await fetch(mailbox.api+"/me",{headers});
  const account=await me.json();
  if(!me.ok||account.address!==mailbox.box||typeof account.id!=="string")throw Error("Synthetic mailbox ownership check failed");
  const removed=await fetch(mailbox.api+"/accounts/"+encodeURIComponent(account.id),{method:"DELETE",headers});
  if(!removed.ok)throw Error("Synthetic mailbox removal failed");
  await fs.rm("/tmp/hu-launch-browser-fixtures.json");await fs.rm("/tmp/hu-launch-mailbox.json");
  console.log("Private disposable mailbox and temporary credential files removed.");
})().catch(error=>{console.error(error.message);process.exitCode=1;});
