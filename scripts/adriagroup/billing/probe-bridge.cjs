"use strict";
// Read-only signed invoice-list from the actual country PHP runtime.
const{connect}=require("../../daily-tips/remote.cjs"),{Readable}=require("node:stream");
const{randomBytes,createHash}=require("node:crypto");
(async()=>{
 for(const domain of ["masterbun.ro","fachmeister.eu","mojmajstor.eu","dobrymistrz.pl","werkbijons.eu"]){
 const token=randomBytes(32).toString("hex"),digest=createHash("sha256").update(token).digest("hex");
 const name="invoice-read-probe-"+randomBytes(10).toString("hex")+".php",path="/"+domain+"/public_html/admin/"+name;
 const php=`<?php
ini_set('display_errors','0');header('Content-Type: application/json');header('Cache-Control: no-store');
if(($_SERVER['REQUEST_METHOD']??'')!=='POST'||($_SERVER['HTTP_HOST']??'')!=='www.${domain}'||!hash_equals('${digest}',hash('sha256',$_SERVER['HTTP_X_CHECK']??''))){http_response_code(404);echo '{}';exit;}
try{
define('ADRIAGROUP_INTERNAL',true);
$config=require dirname(__DIR__).'/admin-data/adriagroup-bridge/config.php';
$key=base64_decode($config['key']??'',true);
$results=[];
foreach($config['countries'] as $country){
$body=json_encode(['action'=>'invoice-list','country'=>$country,'id'=>'','timestamp'=>time(),'nonce'=>bin2hex(random_bytes(32))],JSON_THROW_ON_ERROR);
$context=stream_context_create(['http'=>['method'=>'POST','content'=>$body,'timeout'=>30,'ignore_errors'=>true,'follow_location'=>0,'header'=>"Content-Type: application/json\\r\\nX-Adria-Signature: ".hash_hmac('sha256',$body,$key)."\\r\\n"],'ssl'=>['verify_peer'=>true,'verify_peer_name'=>true]]);
$raw=@file_get_contents('https://www.szakmester.hu/services/adriagroup/billing/bridge.php',false,$context,0,1000001);
$data=is_string($raw)?json_decode($raw,true):null;
$results[]=['country'=>$country,'status'=>($http_response_header??[])[0]??null,'ok'=>is_array($data)&&($data['ok']??false)===true&&($data['country']??null)===$country&&($data['registry_ready']??false)===true,'profiles'=>is_array($data['profiles']??null)?count($data['profiles']):null];
}
echo json_encode(['ok'=>true,'results'=>$results]);
}catch(Throwable){http_response_code(500);echo '{"ok":false}';}
`;
 const c=await connect();let uploaded=false;
 try{
  await c.uploadFrom(Readable.from(php),path);uploaded=true;
  const r=await fetch("https://www."+domain+"/admin/"+name,{method:"POST",headers:{"X-Check":token},signal:AbortSignal.timeout(45000)});
  const text=await r.text();let data=null;try{data=JSON.parse(text);}catch{}
  console.log(JSON.stringify({domain,probeStatus:r.status,data}));
  if(!r.ok||data?.ok!==true||!data.results?.length||data.results.some(c=>!c.ok))throw Error("BRIDGE_READ_FAILED");
 }finally{if(uploaded)await c.remove(path);c.close();}
 }
})().catch(e=>{console.error("Read-only bridge probe failed; private data withheld. "+e.name);process.exitCode=1;});
