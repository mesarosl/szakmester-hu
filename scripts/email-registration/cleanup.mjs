// Remove only uniquely named synthetic accounts created by this registration audit.
import fs from "node:fs/promises";
import {Readable} from "node:stream";
import {randomBytes,createHash} from "node:crypto";
import {Client} from "../node_modules/basic-ftp/dist/index.js";
const records=[];
const testDomains=["maildrop.cc"];
try{const data=JSON.parse(await fs.readFile("/tmp/email-registration-mailtm-mailboxes.json","utf8"));if(/^[a-z0-9.-]+$/.test(data.domain))testDomains.push(data.domain);}catch(e){if(e.code!=="ENOENT")throw e;}
const domainPattern=testDomains.map(domain=>domain.replace(/\./g,"\\.")).join("|");
const addressPattern=new RegExp("^szaktest[a-f0-9]{16}[01]@(?:"+domainPattern+")$");
for(const file of ["/tmp/email-registration-prior-cleanup.json","/tmp/email-registration-second-cleanup.json","/tmp/email-registration-cleanup.json"]){
 try{records.push(...JSON.parse(await fs.readFile(file,"utf8")).fixtures);}catch(e){if(e.code!=="ENOENT")throw e;}
}
const ftp=new Client(20000);
await ftp.access({host:process.env.FTP_HOST,user:process.env.FTP_USER,password:process.env.FTP_PASSWORD,secure:true});
try{
 for(const host of new Set(records.map(record=>record.host))){
  const selected=records.filter(row=>row.host===host).map(({email,role,country,username})=>({email,role,country,username}));
  if(selected.some(row=>!addressPattern.test(row.email)))throw Error("Cleanup scope rejected");
  const token=randomBytes(32).toString("hex"),digest=createHash("sha256").update(token).digest("hex"),file="email-audit-cleanup-"+randomBytes(10).toString("hex")+".php";
  const php=`<?php
declare(strict_types=1);ini_set('display_errors','0');
header('Content-Type: application/json');header('Cache-Control: no-store');header('X-Robots-Tag: noindex');
if(($_SERVER['REQUEST_METHOD']??'')!=='POST'||!hash_equals('${digest}',hash('sha256',$_SERVER['HTTP_X_EMAIL_AUDIT']??''))){http_response_code(404);echo '{"ok":false}';exit;}
require __DIR__.'/email-account-primitives.php';
$items=json_decode(file_get_contents('php://input'),true);
if(!is_array($items)||count($items)>30){http_response_code(400);exit;}
foreach($items as $item)if(!is_array($item)||!preg_match('/^szaktest[a-f0-9]{16}[01]@(?:${domainPattern.replaceAll("\\","\\\\")})$/D',$item['email']??'')){http_response_code(400);exit;}
$out=workerAccountWithStore(static function(array &$state)use($items):array{
 $deleted=0;
 foreach($state['accounts'] as $id=>$row)foreach($items as $item){
  if(($row['email']??'')!==$item['email']||workerAccountRole($row)!==$item['role']||($row['country']??'')!==$item['country'])continue;
  if(!isset($row['emailRegistrationConsentAt']))continue;
  if(!empty($row['verified'])&&($row['username']??'')!==$item['username'])continue;
  unset($state['accounts'][$id]);$deleted++;break;
 }
 return [['deleted'=>$deleted],$deleted>0];
});
echo json_encode(['ok'=>is_array($out),'deleted'=>$out[0]['deleted']??0]);`;
  const path="/"+host+"/public_html/php/"+file;
  await ftp.uploadFrom(Readable.from(php),path);
  try{
   const url="https://www."+host+"/php/"+file;
   if((await fetch(url)).status!==404)throw Error("Cleanup guard failed");
   const response=await fetch(url,{method:"POST",headers:{"Content-Type":"application/json","X-Email-Audit":token},body:JSON.stringify(selected)});
   const result=await response.json();if(!response.ok||result.ok!==true)throw Error("Cleanup failed");
   console.log(host+": own synthetic accounts removed: "+result.deleted);
  }finally{await ftp.remove(path);}
 }
}finally{ftp.close();}
