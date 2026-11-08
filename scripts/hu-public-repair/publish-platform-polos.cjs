"use strict";
const fs=require("node:fs/promises"),path=require("node:path"),assert=require("node:assert/strict");
const crypto=require("node:crypto"),{Readable}=require("node:stream"),{connect,read,sha}=require("../daily-tips/remote.cjs");
const out="generated-artifacts/hu-shop-polos",root="/szakmester.hu/public_html/";
const files=["services/PlatformShop.php","php/master-suite-core.php","php/market-commerce-core.php","php/market-commerce.php",
 "services/PremiumShopCatalog.php","js/master-suite-market.js","js/market-commerce.js","premium-shop/product.php"];
(async()=>{
 if(!process.argv.includes("--category-approved"))throw Error("Explicit category approval required.");
 const c=await connect(),stamp=new Date().toISOString().replace(/\D/g,""),backup="/szakmester.hu/private-data/platform-polos/"+stamp;
 const token=crypto.randomBytes(32).toString("hex"),digest=sha(Buffer.from(token)),probe="platform-polos-"+crypto.randomBytes(10).toString("hex")+".php";
 let uploaded=false;
 try{
  const plans=[];
  for(const name of files){
   const before=await fs.readFile(out+"/before/"+name).catch(e=>{if(e.code==="ENOENT")return null;throw e;});
   const current=await read(c,root+name);assert.equal(current?sha(current):null,before?sha(before):null,"Concurrent live change: "+name);
   const local=name==="premium-shop/product.php"?out+"/staged/"+name:"artifacts/szakmester/public/"+name;
   plans.push({name,before,next:await fs.readFile(local)});
  }
  await c.ensureDir(backup);
  for(const p of plans)if(p.before){const b=backup+"/"+p.name.replaceAll("/","_");await c.uploadFrom(Readable.from(p.before),b);assert.equal(sha(await read(c,b)),sha(p.before));}
  for(const p of plans){
   const target=root+p.name,stage=target+".polo-stage"+(p.name.endsWith(".php")?".php":".js");
   try{
    await c.uploadFrom(Readable.from(p.next),stage);assert.equal(sha(await read(c,stage)),sha(p.next));
    const current=await read(c,target);assert.equal(current?sha(current):null,p.before?sha(p.before):null);
    await c.rename(stage,target);assert.equal(sha(await read(c,target)),sha(p.next));
   }catch(e){try{await c.remove(stage)}catch{}throw e;}
   console.log("Verified HU code:",p.name);
  }
  for(const url of ["https://www.szakmester.hu/","https://www.szakmester.hu/php/master-suite.php?action=products","https://www.szakmester.hu/php/market-commerce.php"]){
   const check=await fetch(url,{signal:AbortSignal.timeout(15000)});assert.equal(check.status,200,"Full live entry before product activation");
   if(url.includes("/php/"))assert.equal((await check.json()).ok,true);
  }
  for(const [local,name]of[["scripts/shop-catalog/platform-products.php","drafts.php"],["scripts/shop-catalog/seed-platform-polos.php","seed.php"]]){
   const b=await fs.readFile(local);await c.uploadFrom(Readable.from(b),backup+"/"+name);assert.equal(sha(await read(c,backup+"/"+name)),sha(b));
  }
  for(const style of ["kereknyaku","galleros"]){
   const b=await fs.readFile("artifacts/szakmester/public/images/webshop/szakmester-magyarorszag-"+style+"-polo-negy-szin.webp");
   await c.uploadFrom(Readable.from(b),backup+"/"+style+".webp");assert.equal(sha(await read(c,backup+"/"+style+".webp")),sha(b));
  }
  const php=`<?php declare(strict_types=1);ini_set('display_errors','0');header('Content-Type: application/json');header('Cache-Control: no-store');header('X-Robots-Tag: noindex');if(($_SERVER['HTTP_HOST']??'')!=='www.szakmester.hu'||($_SERVER['REQUEST_METHOD']??'')!=='POST'||!hash_equals('${digest}',hash('sha256',$_SERVER['HTTP_X_POLO_SETUP']??''))){http_response_code(404);exit;}try{require __DIR__.'/../php/market-commerce-core.php';$work=dirname(__DIR__,2).'/private-data/platform-polos/${stamp}';require $work.'/drafts.php';require $work.'/seed.php';sosContext();echo json_encode(seedApprovedPlatformPolos($work,$work),JSON_UNESCAPED_UNICODE|JSON_THROW_ON_ERROR);}catch(Throwable $e){http_response_code(503);echo json_encode(['ok'=>false,'error'=>$e->getMessage()]);}`;
  await c.uploadFrom(Readable.from(php),root+"admin/"+probe);uploaded=true;
  const url="https://www.szakmester.hu/admin/"+probe;assert.equal((await fetch(url)).status,404,"Guarded setup");
  const response=await fetch(url,{method:"POST",headers:{"X-Polo-Setup":token},signal:AbortSignal.timeout(45000)});
  const result=await response.json();assert(response.ok&&result.ok,JSON.stringify(result));
  console.log("PUBLISHED",JSON.stringify(result));
  await fs.writeFile(out+"/release.json",JSON.stringify({backup,result,files:plans.map(p=>({name:p.name,before:p.before?sha(p.before):null,after:sha(p.next)}))},null,2));
 }finally{if(uploaded)await c.remove(root+"admin/"+probe);c.close();}
})().catch(e=>{console.error(e.message);process.exitCode=1;});
