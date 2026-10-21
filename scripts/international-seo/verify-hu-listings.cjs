"use strict";
const {connect,sha,read}=require("../daily-tips/remote.cjs");
const {Readable}=require("node:stream"),crypto=require("node:crypto"),fs=require("node:fs/promises");
(async()=>{
 const c=await connect(),root="/szakmester.hu/public_html",name="php/listing-check-"+crypto.randomBytes(16).toString("hex")+".php";
 const php=`<?php
ini_set('display_errors','0');header('Content-Type: application/json');
require __DIR__.'/listing-seo-core.php';
$out=[];
foreach(['workers'=>fn()=>count(huListingPublicWorkers()),'jobs'=>fn()=>huListingPublicRecord('job','not-public'),'products'=>fn()=>huListingPublicRecord('sale','not-public')] as $stage=>$fn){
 try{$value=$fn();$out[$stage]=['ok'=>true,'count'=>is_int($value)?$value:null];}
 catch(Throwable $error){$out[$stage]=['ok'=>false,'class'=>get_class($error),'file'=>basename($error->getFile()),'line'=>$error->getLine(),'trace'=>array_map(fn($r)=>['file'=>basename($r['file']??''),'line'=>$r['line']??0,'function'=>$r['function']??''],array_slice($error->getTrace(),0,4))];}
}
try{
 require_once __DIR__.'/../services/PremiumShopMedia.php';
 $source=tempnam(sys_get_temp_dir(),'codec-source-');$dest=tempnam(sys_get_temp_dir(),'codec-dest-');
 try{$im=imagecreatetruecolor(48,24);imagepng($im,$source);imagedestroy($im);$meta=PremiumShopMedia::encode($source,$dest);
 $out['codec']=['ok'=>file_get_contents($dest,false,null,8,4)==='WEBP','mime'=>(new finfo(FILEINFO_MIME_TYPE))->file($dest),'name'=>PremiumShopMedia::filename('RENTAL','teszt szerszam','furo'),'width'=>$meta['width']];}
 finally{if(is_file($source))unlink($source);if(is_file($dest))unlink($dest);}
}catch(Throwable $e){$out['codec']=['ok'=>false,'class'=>get_class($e),'file'=>basename($e->getFile()),'line'=>$e->getLine()];}
echo json_encode($out);
`;
 try{
  const hashes={};for(const f of ["php/listing-seo-core.php","hirdetes.php","hirdetes-sitemap.php"])hashes[f]=sha(await read(c,root+"/"+f));
  await fs.writeFile("/tmp/hu-listing-seo-new-file-baselines.json",JSON.stringify(hashes));
  await c.uploadFrom(Readable.from(Buffer.from(php)),root+"/"+name);
  const r=await fetch("https://www.szakmester.hu/"+name,{signal:AbortSignal.timeout(30000)});
  console.log(await r.text());
 }finally{await c.remove(root+"/"+name,true).catch(()=>{});c.close();}
})().catch(e=>{console.error(e.message);process.exitCode=1;});
