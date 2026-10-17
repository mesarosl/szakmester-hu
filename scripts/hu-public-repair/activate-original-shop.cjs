"use strict";
const {randomBytes,createHash}=require("node:crypto"),{Readable}=require("node:stream"),fs=require("node:fs/promises");
const {connect,read,sha}=require("../daily-tips/remote.cjs");
(async()=>{
 const ftp=await connect(),root="/szakmester.hu",web=root+"/public_html",dir=root+"/private-data/market-catalog-import";
 const token=randomBytes(32).toString("hex"),digest=createHash("sha256").update(token).digest("hex"),name="market-original-"+randomBytes(12).toString("hex")+".php";
 let uploaded=false;
 try{
  const source=await fs.readFile("artifacts/szakmester/public/services/PremiumShopCatalog.php"),before=await read(ftp,web+"/services/PremiumShopCatalog.php");
  if(!before)throw Error("Live catalog service missing");
  await fs.mkdir("generated-artifacts/market-sql",{recursive:true});await fs.writeFile("generated-artifacts/market-sql/catalog-before.php",before);
  for(const [local,remote] of [["scripts/shop-catalog/OriginalShopCatalogSeeder.php","OriginalShopCatalogSeeder.php"],["scripts/shop-catalog/approved-reference.json","approved-reference.json"]]){
   const bytes=await fs.readFile(local),old=await read(ftp,dir+"/"+remote);
   if(old&&sha(old)!==sha(bytes))throw Error("Import source already changed");
   if(!old)await ftp.uploadFrom(Readable.from(bytes),dir+"/"+remote);
  }
  const php=`<?php
declare(strict_types=1);ini_set('display_errors','0');header('Content-Type: application/json');header('Cache-Control: no-store');header('X-Robots-Tag: noindex');
if(($_SERVER['HTTP_HOST']??'')!=='www.szakmester.hu'||($_SERVER['REQUEST_METHOD']??'')!=='POST'||!hash_equals('${digest}',hash('sha256',$_SERVER['HTTP_X_SHOP_SETUP']??''))){http_response_code(404);echo '{"ok":false}';exit;}
try{$dir=dirname(__DIR__,2).'/private-data';$db=require $dir.'/shop-central-pdo.php';require $dir.'/market-catalog-import/OriginalShopCatalogSeeder.php';
$reference=json_decode(file_get_contents($dir.'/market-catalog-import/approved-reference.json'),true,512,JSON_THROW_ON_ERROR);
$result=\\Szakmester\\ShopCatalog\\OriginalShopCatalogSeeder::seed($db,$reference);
$again=\\Szakmester\\ShopCatalog\\OriginalShopCatalogSeeder::seed($db,$reference);
echo json_encode(['ok'=>true,'original'=>$result,'repeat'=>$again,'total'=>(int)$db->query('SELECT COUNT(*) FROM shop_product_groups')->fetchColumn()]);
}catch(Throwable $error){http_response_code(503);echo '{"ok":false,"error":"Original catalog activation failed; existing values preserved."}';}`;
  await ftp.uploadFrom(Readable.from(php),web+"/admin/"+name);uploaded=true;
  const url="https://www.szakmester.hu/admin/"+name;
  if((await fetch(url)).status!==404)throw Error("Guard failed");
  const response=await fetch(url,{method:"POST",headers:{"X-Shop-Setup":token},signal:AbortSignal.timeout(40000)});
  const result=await response.json();console.log(JSON.stringify(result));if(!response.ok||!result.ok||result.total!==635||result.repeat.inserted!==0)throw Error("Original import not confirmed");
  if(sha(await read(ftp,web+"/services/PremiumShopCatalog.php"))!==sha(before))throw Error("Concurrent service update; import retained, no service overwritten");
  await ftp.uploadFrom(Readable.from(source),web+"/services/PremiumShopCatalog.php.market-stage");
  if(sha(await read(ftp,web+"/services/PremiumShopCatalog.php.market-stage"))!==sha(source))throw Error("Stage checksum mismatch");
  await ftp.rename(web+"/services/PremiumShopCatalog.php.market-stage",web+"/services/PremiumShopCatalog.php");
  if(sha(await read(ftp,web+"/services/PremiumShopCatalog.php"))!==sha(source))throw Error("Live checksum mismatch");
  await fs.writeFile("generated-artifacts/market-sql/original-activation.json",JSON.stringify({at:new Date().toISOString(),result,serviceBefore:sha(before),serviceAfter:sha(source)},null,2));
  console.log("Primary catalog service activated; other countries unchanged.");
 }finally{if(uploaded)await ftp.remove(web+"/admin/"+name);ftp.close();}
})().catch(e=>{console.error(e.message);process.exitCode=1;});
