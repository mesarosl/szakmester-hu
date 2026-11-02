import fs from "node:fs/promises";
import {randomBytes,createHash} from "node:crypto";
import {Readable} from "node:stream";
import {createRequire} from "node:module";
import {execFileSync} from "node:child_process";
const require=createRequire(import.meta.url),{connect,read}=require("../daily-tips/remote.cjs");
const out="generated-artifacts/hu-live-launch",f=JSON.parse(await fs.readFile(out+"/registration-fixture.json"));
if(!/^livecheck[a-f0-9]{16}@[a-z0-9.-]+$/.test(f.email))throw Error("Fixture ownership not confirmed");
const token=randomBytes(32).toString("hex"),hash=createHash("sha256").update(token).digest("hex"),name="php/live-check-cleanup-"+randomBytes(12).toString("hex")+".php";
const php=`<?php
declare(strict_types=1);
ini_set('display_errors','0');
header('Content-Type: application/json');header('Cache-Control: no-store');header('X-Robots-Tag: noindex');
if(($_SERVER['REQUEST_METHOD']??'')!=='POST'||!hash_equals('${hash}',hash('sha256',$_SERVER['HTTP_X_LIVE_CHECK']??''))){http_response_code(404);echo '{"ok":false}';exit;}
require __DIR__.'/email-account-primitives.php';
$email=${JSON.stringify(f.email)};$username=${JSON.stringify(f.username)};
$out=workerAccountWithStore(static function(array &$state)use($email,$username):array {
 $deleted=0;
 foreach($state['accounts'] as $id=>$row){
  if(($row['email']??'')!==$email||workerAccountRole($row)!=='master'||($row['country']??'')!=='hu'||empty($row['emailRegistrationConsentAt']))continue;
  if(!empty($row['verified'])&&($row['username']??'')!==$username)continue;
  $directory=workerAccountStorageDirectory();
  if(!$directory)throw new RuntimeException('Fixture storage missing');
  $favorites=$directory.'/master-favorites-'.hash('sha256',(string)$id).'.json';
  if(is_link($favorites)||is_link($favorites.'.lock'))throw new RuntimeException('Fixture favorites path invalid');
  if(is_file($favorites)||is_file($favorites.'.lock')){
   $lock=fopen($favorites.'.lock','c+b');
   if(!$lock||!flock($lock,LOCK_EX))throw new RuntimeException('Fixture favorites lock unavailable');
   try{if(is_file($favorites)&&!unlink($favorites))throw new RuntimeException('Fixture favorites removal failed');}
   finally{flock($lock,LOCK_UN);fclose($lock);}
   if(is_file($favorites.'.lock')&&!unlink($favorites.'.lock'))throw new RuntimeException('Fixture lock removal failed');
  }
  unset($state['accounts'][$id]);$deleted++;
 }
 return [['deleted'=>$deleted],$deleted>0];
});
echo json_encode(['ok'=>is_array($out),'deleted'=>$out[0]['deleted']??0]);
`;
const c=await connect(),remote="/szakmester.hu/public_html/"+name;
try{
 execFileSync("php",["-l"],{input:php,stdio:["pipe","pipe","pipe"]});
 await c.uploadFrom(Readable.from(php),remote);
 if(!(await read(c,remote))?.equals(Buffer.from(php)))throw Error("Cleanup readback mismatch");
 if((await fetch("https://www.szakmester.hu/"+name)).status!==404)throw Error("Cleanup guard failed");
 const res=await fetch("https://www.szakmester.hu/"+name,{method:"POST",headers:{"X-Live-Check":token}});
 const result=await res.json();if(!res.ok||result.ok!==true||result.deleted!==1)throw Error("Private fixture cleanup incomplete");
 await fs.writeFile(out+"/registration-cleanup-evidence.json",JSON.stringify({at:new Date().toISOString(),deletedOwnAccount:result.deleted}),{mode:0o600});
 console.log("Removed the sole private verification account; real accounts unchanged.");
}finally{await c.remove(remote,true);c.close();}
const res=await fetch(f.mailApi+"/accounts/"+f.mailboxId,{method:"DELETE",headers:{Authorization:"Bearer "+f.mailToken}});
if(res.status!==204)throw Error("Disposable mailbox removal failed");
await fs.unlink(out+"/registration-fixture.json");
console.log("Disposable mailbox and local temporary credentials removed.");
