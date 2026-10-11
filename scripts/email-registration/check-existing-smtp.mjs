// Return presence metadata only; never download or print mailbox credentials.
import {createRequire} from "node:module";
import {randomBytes,createHash} from "node:crypto";
import {Readable} from "node:stream";
const require=createRequire(import.meta.url);
const {connect}=require("../src/official-country-mirror.cjs");
const token=randomBytes(32).toString("hex");
const digest=createHash("sha256").update(token).digest("hex");
const name="email-smtp-presence-"+randomBytes(10).toString("hex")+".php";
const remote="/szakmester.hu/public_html/php/"+name;
const php=`<?php
declare(strict_types=1);
ini_set('display_errors','0');
header('Content-Type: application/json');header('Cache-Control: no-store');header('X-Robots-Tag: noindex');
if(($_SERVER['REQUEST_METHOD']??'')!=='POST'||!hash_equals('${digest}',hash('sha256',$_SERVER['HTTP_X_SMTP_AUDIT']??''))){http_response_code(404);echo '{"ok":false}';exit;}
try {
 $root=dirname(__DIR__);$private=$root.'/admin-data/adriagroup-nexus';
 if(!is_file($private.'/owner.php')){echo '{"ok":true,"configured":false,"countries":[]}';exit;}
 define('ADRIAGROUP_INTERNAL',true);
 $owner=require $private.'/owner.php';
 $key=base64_decode($owner['encryption_key']??'',true);
 require $root.'/services/adriagroup/module/file-store.php';
 $store=new AdriaFileStore($private,$key);
 $state=$store->read();$out=[];$ready=false;
 foreach(['hu','ro','pl','nl','at','de','hr','si','rs','ba','me','mk'] as $country){
  $s=$state['settings'][$country]??[];
  $hasUser=is_string($s['smtp_user']??null)&&$s['smtp_user']!=='';
  $hasPassword=is_string($s['smtp_password']??null)&&$s['smtp_password']!=='';
  $hasFrom=filter_var($s['from_email']??'',FILTER_VALIDATE_EMAIL)!==false;
  $validHost=preg_match('/^[a-z0-9.-]+\\\\.loopia\\\\.se$/Di',$s['smtp_host']??'')===1;
  $validPort=in_array((int)($s['smtp_port']??0),[465,587],true);
  $configured=$hasUser&&$hasPassword&&$hasFrom&&$validHost&&$validPort;
  $ready=$ready||$configured;
  $out[$country]=['usernamePresent'=>$hasUser,'passwordPresent'=>$hasPassword,'senderPresent'=>$hasFrom,'configured'=>$configured];
 }
 echo json_encode(['ok'=>true,'configured'=>$ready,'countries'=>$out]);
} catch(Throwable $e){http_response_code(503);echo '{"ok":false,"code":"CONFIG_METADATA_UNAVAILABLE"}';}
`;
const client=await connect();
try{
 await client.uploadFrom(Readable.from(php),remote);
 const url="https://www.szakmester.hu/php/"+name;
 if((await fetch(url)).status!==404)throw Error("SMTP metadata guard failed");
 const response=await fetch(url,{method:"POST",headers:{"X-SMTP-Audit":token},signal:AbortSignal.timeout(20000)});
 const result=await response.json();
 if(!response.ok||result.ok!==true)throw Error("SMTP metadata check failed");
 console.log(JSON.stringify(result));
} finally {
 try{await client.remove(remote);}finally{client.close();}
}
