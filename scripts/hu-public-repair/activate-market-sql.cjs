"use strict";
// Credentials go directly from the authorized customer-zone browser/environment
// to primary-host PHP over TLS. Never print or persist them in the workspace.
const {randomBytes,createHash}=require("node:crypto");
const {Readable}=require("node:stream");
const fs=require("node:fs/promises");
const {connect,read,sha}=require("../daily-tips/remote.cjs");
const {connect:browser}=require("../logo-factory/cdp-client.cjs");
const root="/szakmester.hu",web=root+"/public_html",privateDir=root+"/private-data/market-catalog-import";
(async()=>{
 const c=await browser(9230);
 let configuration;
 try {
  configuration=await c.evaluate(`(()=>{
   if(location.origin!=='https://customerzone.loopia.rs'||location.pathname!=='/mysql/81003')return null;
   const heading=[...document.querySelectorAll('h1,h2,h3,h4')].map(n=>n.textContent.trim()).find(t=>/MySQL podešavanja za/i.test(t));
   const name=(heading||'').replace(/^.*MySQL podešavanja za\\s*/i,'').trim();
   const servers=[...new Set(document.body.innerHTML.match(/mysql[0-9]+\\.loopia\\.se/g)||[])];
   if(!/^szakmester[_a-z0-9]*$/i.test(name)||servers.length!==1||!document.body.textContent.includes('szakpiac@s81003'))return null;
   return {host:servers[0],name,user:'szakpiac@s81003'};
  })()`);
 } finally {c.close();}
 if(!configuration||!process.env.MARKETPLACE_DB_PASSWORD)throw Error("Verified new primary configuration missing");
 configuration.password=process.env.MARKETPLACE_DB_PASSWORD;
 const token=randomBytes(32).toString("hex"),digest=createHash("sha256").update(token).digest("hex");
 const endpoint="market-activate-"+randomBytes(12).toString("hex")+".php";
 const php=`<?php
declare(strict_types=1);ini_set('display_errors','0');
header('Content-Type: application/json');header('Cache-Control: no-store');header('X-Robots-Tag: noindex,nofollow');
if(($_SERVER['HTTP_HOST']??'')!=='www.szakmester.hu'||($_SERVER['REQUEST_METHOD']??'')!=='POST'
 ||!hash_equals('${digest}',hash('sha256',$_SERVER['HTTP_X_MARKET_SETUP']??''))){http_response_code(404);echo '{"ok":false}';exit;}
try {
 $in=json_decode(file_get_contents('php://input',false,null,0,4096),true,8,JSON_THROW_ON_ERROR);
 foreach(['host','name','user','password'] as $key)if(!is_string($in[$key]??null)||$in[$key]==='')throw new RuntimeException('CONFIG');
 if(!preg_match('/^mysql[0-9]+\\\\.loopia\\\\.se$/D',$in['host'])||!preg_match('/^szakmester[_a-z0-9]*$/Di',$in['name'])||$in['user']!=='szakpiac@s81003')throw new RuntimeException('SCOPE');
 $private=dirname(__DIR__,2).'/private-data';
 $file=$private.'/shop-central-pdo.php';
 if(is_file($file)||is_link($file))throw new RuntimeException('EXISTING_CONFIG_PRESERVED');
 $pdo=new PDO('mysql:host='.$in['host'].';dbname='.$in['name'].';charset=utf8mb4',$in['user'],$in['password'],[PDO::ATTR_ERRMODE=>PDO::ERRMODE_EXCEPTION,PDO::ATTR_EMULATE_PREPARES=>false,PDO::ATTR_TIMEOUT=>10]);
 $tables=$pdo->query('SHOW TABLES')->fetchAll(PDO::FETCH_COLUMN);
 if($tables)throw new RuntimeException('NEW_DATABASE_NOT_EMPTY');
 require $private.'/market-catalog-import/ShopProductGroupSeeder.php';
 require $private.'/market-catalog-import/MasterB2BSeeder.php';
 $shop=\\Szakmester\\ShopCatalog\\ShopProductGroupSeeder::seed($pdo,\\Szakmester\\ShopCatalog\\ShopProductGroupSeeder::approved(),'szakmester.hu');
 $b2b=\\Szakmester\\MasterB2B\\MasterB2BSeeder::seed($pdo,\\Szakmester\\MasterB2B\\MasterB2BSeeder::approved(),'szakmester.hu');
 $dsn='mysql:host='.$in['host'].';dbname='.$in['name'].';charset=utf8mb4';
 $content="<?php\\ndeclare(strict_types=1);\\nif(PHP_SAPI!=='cli' && !in_array(\\$_SERVER['HTTP_HOST']??'', ['szakmester.hu','www.szakmester.hu'],true))throw new RuntimeException('PRIMARY_HOST_REQUIRED');\\nreturn new PDO(".var_export($dsn,true).",".var_export($in['user'],true).",".var_export($in['password'],true).",[PDO::ATTR_ERRMODE=>PDO::ERRMODE_EXCEPTION,PDO::ATTR_EMULATE_PREPARES=>false,PDO::ATTR_TIMEOUT=>10]);\\n";
 $handle=fopen($file,'x');if(!$handle)throw new RuntimeException('CONFIG_WRITE');
 chmod($file,0600);$written=fwrite($handle,$content);fclose($handle);
 if($written!==strlen($content)){unlink($file);throw new RuntimeException('CONFIG_WRITE');}
 $check=require $file;
 $counts=$check->query('SELECT transaction_type,COUNT(*) AS total FROM shop_product_groups GROUP BY transaction_type')->fetchAll(PDO::FETCH_ASSOC);
 echo json_encode(['ok'=>true,'shop'=>$shop,'b2b'=>$b2b,'counts'=>$counts,'private_configuration_saved'=>true]);
} catch(Throwable $error) {
 http_response_code(503);$code=$error instanceof PDOException?(int)($error->errorInfo[1]??0):0;
 echo json_encode(['ok'=>false,'driverCode'=>$code,'stage'=>in_array($error->getMessage(),['CONFIG','SCOPE','EXISTING_CONFIG_PRESERVED','NEW_DATABASE_NOT_EMPTY','CONFIG_WRITE'],true)?$error->getMessage():'PRIMARY_SETUP_FAILED']);
}`;
 const ftp=await connect();let uploaded=false;
 try{
  if(await read(ftp,root+"/private-data/shop-central-pdo.php"))throw Error("Primary configuration already exists; no overwrite");
  await ftp.ensureDir(privateDir);
  for(const [local,name] of [
   ["scripts/shop-catalog/ShopProductGroupSeeder.php","ShopProductGroupSeeder.php"],
   ["scripts/shop-catalog/approved-210.json","approved-210.json"],
   ["scripts/master-b2b/MasterB2BSeeder.php","MasterB2BSeeder.php"],
   ["scripts/master-b2b/approved-60.json","approved-60.json"]]){
   const bytes=await fs.readFile(local),before=await read(ftp,privateDir+"/"+name);
   if(before&&sha(before)!==sha(bytes))throw Error("Private import source changed");
   if(!before)await ftp.uploadFrom(Readable.from(bytes),privateDir+"/"+name);
  }
  await ftp.uploadFrom(Readable.from(php),web+"/admin/"+endpoint);uploaded=true;
  const url="https://www.szakmester.hu/admin/"+endpoint;
  if((await fetch(url,{signal:AbortSignal.timeout(15000)})).status!==404)throw Error("Setup guard failed");
  const response=await fetch(url,{method:"POST",headers:{"Content-Type":"application/json","X-Market-Setup":token},body:JSON.stringify(configuration),signal:AbortSignal.timeout(45000)});
  const result=await response.json();console.log(JSON.stringify(result));
  if(!response.ok||!result.ok)throw Error("Primary setup not completed");
  await fs.mkdir("generated-artifacts/market-sql",{recursive:true});
  await fs.writeFile("generated-artifacts/market-sql/activation.json",JSON.stringify({at:new Date().toISOString(),result},null,2));
 }finally{configuration.password="";if(uploaded){await ftp.remove(web+"/admin/"+endpoint);console.log("Temporary activation endpoint removed.");}ftp.close();}
})().catch(e=>{console.error(/configuration already|Private import source changed|guard failed/.test(e.message)?e.message:"Primary market activation failed; no credentials logged.");process.exitCode=1;});
