"use strict";
// Read-only connection check from Loopia PHP. Credentials travel only in a TLS POST;
// they are never written to a file, printed, or returned in the response.
const {randomBytes,createHash}=require("node:crypto");
const {Readable}=require("node:stream");
const {connect}=require("../daily-tips/remote.cjs");
(async()=>{
  const prefix=process.argv.includes("--adriagroup")?"ADRIAGROUP":"MARKETPLACE";
  const keys=["HOST","NAME","USER","PASSWORD"].map(suffix=>prefix+"_DB_"+suffix);
  const token=randomBytes(32).toString("hex"),digest=createHash("sha256").update(token).digest("hex");
  const name="loading-sql-check-"+randomBytes(12).toString("hex")+".php";
  const remote="/szakmester.hu/public_html/admin/"+name;
  const php=`<?php
ini_set('display_errors','0');
header('Content-Type: application/json');header('Cache-Control: no-store');header('X-Robots-Tag: noindex,nofollow');
if(($_SERVER['REQUEST_METHOD']??'')!=='POST'||($_SERVER['HTTP_HOST']??'')!=='www.szakmester.hu'||!hash_equals('${digest}',hash('sha256',$_SERVER['HTTP_X_CHECK']??''))){http_response_code(404);echo '{"ok":false}';exit;}
$input=json_decode(file_get_contents('php://input'),true);
try{
 $file=dirname(__DIR__,2).'/private-data/shop-central-pdo.php';
 $configured=${prefix==="MARKETPLACE"?"true":"false"}&&is_file($file)&&!is_link($file);
 $db=$configured?require $file:new PDO('mysql:host='.$input['host'].';dbname='.$input['name'].';charset=utf8mb4',$input['user'],$input['password'],[PDO::ATTR_ERRMODE=>PDO::ERRMODE_EXCEPTION,PDO::ATTR_TIMEOUT=>8]);
 $tables=[];
 if(${process.argv.includes("--profile-schema")?"true":"false"}){
  $names=$db->query('SELECT TABLE_NAME FROM information_schema.TABLES WHERE TABLE_SCHEMA=DATABASE() ORDER BY TABLE_NAME')->fetchAll(PDO::FETCH_COLUMN);
  $columns=[];
  foreach($names as $table){
   if(!preg_match('/master|mester|profile|account|advert|invoice/i',$table))continue;
   $q=$db->prepare('SELECT COLUMN_NAME FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME=? ORDER BY ORDINAL_POSITION');
   $q->execute([$table]);$columns[$table]=$q->fetchAll(PDO::FETCH_COLUMN);
  }
  echo json_encode(['ok'=>true,'bootstrapPresent'=>$configured,'tables'=>$names,'profileColumns'=>$columns]);exit;
 }
 foreach(['master_b2b_categories','shop_product_groups'] as $table){
  $q=$db->prepare('SELECT COUNT(*) FROM information_schema.TABLES WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME=?');$q->execute([$table]);
  $tables[$table]=['exists'=>(bool)$q->fetchColumn()];
  if($tables[$table]['exists'])$tables[$table]['rows']=(int)$db->query('SELECT COUNT(*) FROM '.$table)->fetchColumn();
 }
 echo json_encode(['ok'=>true,'tables'=>$tables,'bootstrapPresent'=>$configured,'source'=>$configured?'verified-primary-configuration':'provided-configuration']);
}catch(Throwable $e){$code=$e instanceof PDOException?(int)($e->errorInfo[1]??0):0;echo json_encode(['ok'=>false,'reason'=>$code===1045?'DATABASE_LOGIN_REJECTED':($code===1049?'DATABASE_NOT_FOUND':'CONNECTION_UNAVAILABLE'),'driverCode'=>$code]);}
`;
  const ftp=await connect();let uploaded=false;
  try{
    await ftp.uploadFrom(Readable.from(php),remote);uploaded=true;
    const url="https://www.szakmester.hu/admin/"+name;
    const denied=await fetch(url,{signal:AbortSignal.timeout(20000)});
    if(denied.status!==404)throw Error("Inspection guard failed");
    const response=await fetch(url,{method:"POST",headers:{"Content-Type":"application/json","X-Check":token},
      body:JSON.stringify({host:(process.env[keys[0]]||"").trim(),name:(process.env[keys[1]]||"").trim(),user:process.env[keys[2]]||"",password:process.env[keys[3]]||""}),
      signal:AbortSignal.timeout(25000)});
    if(!response.ok)throw Error("Inspection HTTP failure");
    console.log(JSON.stringify(await response.json()));
  }finally{if(uploaded){await ftp.remove(remote);console.log("Temporary read-only SQL check removed.");}ftp.close();}
})().catch(()=>{console.error("Read-only SQL check failed; no credentials logged.");process.exitCode=1;});
