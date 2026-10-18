"use strict";
// Explicit owner approval required. Never use invoice-send or create a profile.
const fs=require("node:fs/promises"),{Readable}=require("node:stream");
const{randomBytes,createHash}=require("node:crypto");
const{execFileSync}=require("node:child_process");
const{connect,read,sha}=require("../../daily-tips/remote.cjs");
const out="generated-artifacts/billing-one-test",receipt=out+"/receipt.json";
async function main(){
 if(!process.argv.includes("--owner-approved"))throw Error("Explicit test-mail approval required");
 let prior=null;
 try{prior=JSON.parse(await fs.readFile(receipt,"utf8"));}catch(e){if(e.code!=="ENOENT")throw e;}
 if(prior&&!(process.argv.includes("--retry-confirmed-not-started")&&prior.state==="confirmed_not_started"))
  throw Error("A prior attempt is recorded; refusing automatic resend");
 const nonce=randomBytes(24).toString("hex"),token=randomBytes(32).toString("hex");
 const digest=createHash("sha256").update(token).digest("hex");
 const id="SZAMLA-TESZT-"+new Date().toISOString().slice(0,10).replaceAll("-","")+"-"+nonce.slice(0,8);
 const name="billing-test-"+nonce+".php",remote="/szakmester.hu/public_html/admin/"+name;
 const php=`<?php
declare(strict_types=1);
ini_set('display_errors','0');header('Content-Type: application/json');header('Cache-Control: no-store');
if(($_SERVER['REQUEST_METHOD']??'')!=='POST'||($_SERVER['HTTP_HOST']??'')!=='www.szakmester.hu'||time()>${Math.floor(Date.now()/1000)+600}||!hash_equals('${digest}',hash('sha256',$_SERVER['HTTP_X_CHECK']??''))){http_response_code(404);echo '{}';exit;}
$root=dirname(__DIR__);$once=rtrim(sys_get_temp_dir(),'/').'/szakmester-billing-one-test-${nonce}.json';
umask(0077);
$lock=@fopen($once,'x');if(!$lock){http_response_code(409);echo json_encode(['ok'=>false,'state'=>is_file($once)?'already_attempted':'not_started']);exit;}
fwrite($lock,json_encode(['state'=>'attempted','id'=>'${id}','at'=>gmdate('c')]));fclose($lock);chmod($once,0600);
$result=['ok'=>false,'id'=>'${id}','state'=>'uncertain','invoiceCreated'=>false,'billingStatusChanged'=>false];
try {
 require_once $root.'/php/email-registration-mailer.php';
 require_once $root.'/services/adriagroup/billing/bootstrap.php';
 // Reuse the verified live Loopia transport without exporting credentials or
 // changing any country's saved SMTP settings. Use the actual billing sender.
 $configuration=emailRegistrationConfiguration();$smtp=$configuration['smtp']??[];
 $settings=['smtp_host'=>$smtp['host']??'','smtp_port'=>$smtp['port']??0,
  'smtp_user'=>$smtp['username']??'','smtp_password'=>$smtp['password']??'',
  'from_email'=>$smtp['username']??''];
 $sender=adr_invoice_sender($settings);
 $sender(['to'=>'szamla@szakmester.hu','cc'=>[],
  'subject'=>'TESZT - ADRIA GROUP BILLING - HIVATALOS REKLÁM SZÁMLA ADATOK - HU - TESZT NEM SZÁMLA',
  'body'=>"TESZTLEVÉL – NEM SZÁMLA ÉS NEM FIZETÉSI FELSZÓLÍTÁS.\\n\\nA tulajdonos kérésére küldött egyszeri ellenőrzőlevél a közös számlázási postafiókhoz.\\nNem keletkezett számla, tartozás vagy fizetési kötelezettség, és nem módosult számlázási státusz.\\n\\nAzonosító: ${id}\\n"]);
 $result['ok']=true;$result['state']='smtp_accepted';$result['smtpPort']=(int)$settings['smtp_port'];
}catch(AdriaInvoiceNotSent){$result['state']='not_sent';}
catch(InvalidArgumentException){$result['state']='configuration_rejected';}
catch(Throwable){$result['state']='uncertain';}
$result['at']=gmdate('c');file_put_contents($once,json_encode($result),LOCK_EX);
http_response_code($result['ok']?200:503);echo json_encode($result);
`;
 execFileSync("php",["-l"],{input:php,stdio:["pipe","ignore","pipe"]});
 await fs.mkdir(out,{recursive:true});
 const c=await connect();let uploaded=false,attempted=false;
 try{
  if(await read(c,remote))throw Error("Unexpected existing test endpoint");
  await c.uploadFrom(Readable.from(php),remote);uploaded=true;
  if(sha(await read(c,remote))!==sha(Buffer.from(php)))throw Error("Test endpoint readback mismatch");
  const denied=await fetch("https://www.szakmester.hu/admin/"+name,{redirect:"error",signal:AbortSignal.timeout(15000)});
  if(denied.status!==404)throw Error("Test endpoint access guard failed");
  await fs.writeFile(receipt,JSON.stringify({id,state:"attempted",at:new Date().toISOString(),automaticResendForbidden:true},null,2));
  attempted=true;
  const r=await fetch("https://www.szakmester.hu/admin/"+name,{method:"POST",redirect:"error",
   headers:{"X-Check":token},signal:AbortSignal.timeout(75000)});
  const result=await r.json();
  const record={id,state:result.state??"uncertain",smtpAccepted:result.ok===true,smtpPort:result.smtpPort??null,
   invoiceCreated:false,billingStatusChanged:false,at:result.at??new Date().toISOString(),automaticResendForbidden:true};
  await fs.writeFile(receipt,JSON.stringify(record,null,2));console.log(JSON.stringify(record));
  if(!r.ok||!record.smtpAccepted)process.exitCode=1;
 }catch(e){
  if(attempted)console.error("Test outcome may be uncertain; no automatic resend.");
  else console.error("Test not initiated.");
  process.exitCode=1;
 }finally{
  if(uploaded){await c.remove(remote);console.log("Temporary mail endpoint removed.");}
  c.close();
 }
}
main().catch(()=>{console.error("Stopped without automatic resend; private details withheld.");process.exitCode=1;});
