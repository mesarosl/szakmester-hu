"use strict";
const fs=require("node:fs/promises"),assert=require("node:assert/strict"),crypto=require("node:crypto");
const{Readable}=require("node:stream"),{connect,read,sha}=require("../daily-tips/remote.cjs");
const root="/szakmester.hu/public_html/",dir="generated-artifacts/hu-shop-polos";
(async()=>{
 const ids=["2975ec23370b23b76e30ae961fe75a53","2ee343264507a47ac8a270a482a0b347"];
 const before=await(await fetch("https://www.szakmester.hu/php/master-suite.php?action=products")).json();
 const c=await connect(),stamp=String(Date.now()),work="/szakmester.hu/private-data/platform-polos/images-"+stamp;
 const token=crypto.randomBytes(32).toString("hex"),probe="polo-images-"+crypto.randomBytes(10).toString("hex")+".php";
 const files=[],baselines={};
 let uploaded=false;
 try{
  await c.ensureDir(work);
  for(const id of ids){
   const product=before.products.find(p=>p.id===id);
   assert(product?.platformManaged===true);
   baselines[id]=sha(Buffer.from(JSON.stringify(product.images.map(image=>image.name))));
  }
  for(const [i,style]of["kereknyaku","galleros"].entries())for(const [view,suffix]of[["front","negy-szin"],["back","hatulnezet-nagyobb-logo"]]){
   const name=`${i}-${view}.webp`,b=await fs.readFile(`artifacts/szakmester/public/images/webshop/szakmester-magyarorszag-${style}-polo-${suffix}.webp`);
   await c.uploadFrom(Readable.from(b),work+"/"+name);assert.equal(sha(await read(c,work+"/"+name)),sha(b));files.push(name);
  }
  const seed=await fs.readFile("scripts/shop-catalog/refresh-platform-polo-images.php");
  await c.uploadFrom(Readable.from(seed),work+"/refresh.php");files.push("refresh.php");
  const php=`<?php declare(strict_types=1);ini_set('display_errors','0');header('Content-Type: application/json');header('Cache-Control: no-store');header('X-Robots-Tag: noindex');if(($_SERVER['HTTP_HOST']??'')!=='www.szakmester.hu'||($_SERVER['REQUEST_METHOD']??'')!=='POST'||!hash_equals('${sha(Buffer.from(token))}',hash('sha256',$_SERVER['HTTP_X_POLO_SETUP']??''))){http_response_code(404);exit;}try{require __DIR__.'/../php/master-suite-core.php';$work=dirname(__DIR__,2).'/private-data/platform-polos/images-${stamp}';require $work.'/refresh.php';sosContext();echo json_encode(refreshPlatformPoloImages($work,json_decode('${JSON.stringify(baselines)}',true)),JSON_UNESCAPED_UNICODE|JSON_THROW_ON_ERROR);}catch(Throwable $e){http_response_code(503);echo json_encode(['ok'=>false,'error'=>$e->getMessage()]);}`;
  await c.uploadFrom(Readable.from(php),root+"admin/"+probe);uploaded=true;
  const url="https://www.szakmester.hu/admin/"+probe;
  assert.equal((await fetch(url)).status,404);
  const r=await fetch(url,{method:"POST",headers:{"X-Polo-Setup":token},signal:AbortSignal.timeout(45000)});
  const result=await r.json();assert(r.ok&&result.ok,JSON.stringify(result));
  const after=await(await fetch("https://www.szakmester.hu/php/master-suite.php?action=products")).json();
  for(const id of ids){
   const b=before.products.find(p=>p.id===id),a=after.products.find(p=>p.id===id);assert.equal(a.images.length,2);
   for(const field of["price","previousPrice","variants","publicEmail","publicPhone","categoryKey"])assert.deepEqual(a[field],b[field]);
  }
  await fs.writeFile(dir+"/image-refresh.json",JSON.stringify({work,result},null,2));
  console.log("Published imagery only:",JSON.stringify(result));
 }finally{
  if(uploaded)await c.remove(root+"admin/"+probe);
  for(const name of files)try{await c.remove(work+"/"+name)}catch{}
  c.close();
 }
})().catch(e=>{console.error(e.message);process.exitCode=1});
