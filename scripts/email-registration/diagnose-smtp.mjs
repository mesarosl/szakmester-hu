// Live TLS/authentication diagnostics. Outputs only booleans and protocol codes.
import {createRequire} from "node:module";
import fs from "node:fs/promises";
import {Readable} from "node:stream";
import {randomBytes,createHash} from "node:crypto";
const require=createRequire(import.meta.url),{connect}=require("../src/official-country-mirror.cjs");
const token=randomBytes(32).toString("hex"),digest=createHash("sha256").update(token).digest("hex");
const name="email-smtp-diagnostic-"+randomBytes(10).toString("hex")+".php";
const path="/szakmester.hu/public_html/php/"+name;
const ledger=JSON.parse(await fs.readFile("/tmp/email-registration-cleanup.json","utf8"));
const recipient=ledger.mailboxes[0].address;
if(!/^szaktest[a-f0-9]{16}[01]@maildrop\.cc$/.test(recipient))throw Error("Synthetic recipient required");
const php=`<?php
ini_set('display_errors','0');header('Content-Type: application/json');header('Cache-Control: no-store');header('X-Robots-Tag: noindex');
if(($_SERVER['REQUEST_METHOD']??'')!=='POST'||!hash_equals('${digest}',hash('sha256',$_SERVER['HTTP_X_SMTP_AUDIT']??''))){http_response_code(404);echo '{"ok":false}';exit;}
require __DIR__.'/email-registration-mailer.php';
try{
 $c=emailRegistrationConfiguration()['smtp'];
 foreach(['Exception','SMTP','PHPMailer'] as $class)require_once __DIR__.'/email-registration-vendor/'.$class.'.php';
 $m=new PHPMailer\\PHPMailer\\PHPMailer(true);
 $m->isSMTP();$m->Host=$c['host'];$m->Port=587;$m->SMTPSecure='tls';$m->SMTPAuth=true;
 $m->Username=$c['username'];$m->Password=$c['password'];$m->Timeout=12;$m->SMTPDebug=0;
 $m->AuthType='';
 if(($_GET['auth']??'')==='ipv4'){$m->Host=gethostbyname($c['host']);$m->SMTPOptions=['ssl'=>['peer_name'=>$c['host'],'verify_peer'=>true,'verify_peer_name'=>true]];}
 $stage='connect';$connected=$m->smtpConnect();
 if(!$connected)throw new RuntimeException('connect');
 $stage='send';$m->setFrom($c['username'],'Szakmester.hu');$m->addAddress('${recipient}');$m->Subject='Registration delivery diagnostic';$m->Body='Controlled synthetic SMTP delivery diagnostic.';
 $sent=$m->send();echo json_encode(['ok'=>true,'connected'=>true,'sent'=>$sent,'tls'=>extension_loaded('openssl')]);
}catch(Throwable $e){
 $error=isset($m)?$m->getSMTPInstance()->getError():[];
 $text=strtolower((isset($m)?$m->ErrorInfo:'').' '.$e->getMessage());
 $reason='other';
 foreach(['authenticate'=>'authentication','certificate'=>'certificate','timed out'=>'timeout','connect'=>'connection','from address'=>'sender','recipient'=>'recipient','data not accepted'=>'data','syntax error'=>'syntax'] as $needle=>$category)if(str_contains($text,$needle)){$reason=$category;break;}
 echo json_encode(['ok'=>false,'stage'=>$stage??'setup','reason'=>$reason,'exceptionClass'=>get_class($e),'smtpCode'=>$error['smtp_code']??null,'tls'=>extension_loaded('openssl')]);
}finally{if(isset($m))$m->smtpClose();}`;
const client=await connect();
try{
 await client.uploadFrom(Readable.from(php),path);
 for(const auth of ["auto","ipv4"]){
  const r=await fetch("https://www.szakmester.hu/php/"+name+"?auth="+auth,{method:"POST",headers:{"X-SMTP-Audit":token},signal:AbortSignal.timeout(35000)});
  console.log(auth,await r.json());
 }
}finally{try{await client.remove(path);}finally{client.close();}}
