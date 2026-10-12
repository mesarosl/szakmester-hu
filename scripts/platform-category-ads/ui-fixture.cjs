// Extends the isolated QA console only. No real accounts or live records copied.
const fs=require('node:fs'),path=require('node:path');
const fixture=JSON.parse(fs.readFileSync('/tmp/adr-owner-overview-fixture.json','utf8')),root=fixture.root;
fs.cpSync('scripts/adriagroup/module',root+'/services/adriagroup/module',{recursive:true});
fs.cpSync('scripts/platform-category-ads/ui',root+'/services/platform-category-ads/ui',{recursive:true});
for(const file of ['platform-category-ads-core.php','platform-category-ads.php','platform-category-ad-image.php','platform-ad-invoices.php'])fs.copyFileSync('artifacts/szakmester/public/php/'+file,root+'/php/'+file);
fs.copyFileSync('artifacts/szakmester/public/admin/platform-category-ads-controller.php',root+'/admin/platform-category-ads-controller.php');
fs.mkdirSync(root+'/images/platform-category-ads',{recursive:true});
const image='platform_szakmester_hu_qa_category_europa_0123456789.webp';
const row={id:'PADS-HU-C-116',source:'platform',country:'hu',categoryId:116,categoryKey:'category:116',categorySlug:'autobonto',categoryName:'Autóbontó',parentSlug:'',aliases:['autobonto'],title:'QA platform promotion only',body:'Isolated test platform advertisement. This is not a real master account or a published campaign.',brand:'QA fixture',domain:'invalid.test',email:'qa@invalid.test',phone:'+43111111111',imageFile:image,imageUrl:'/php/platform-category-ad-image.php?id=PADS-HU-C-116',signupUrl:'/registration.php?country=hu',status:'approved',labels:{ownAd:'Saját platformhirdetés',register:'Regisztráció',details:'Részletek'},steps:[{step:'seed',status:'ready',at:new Date().toISOString(),detail:'Isolated QA only.'}]};
fs.writeFileSync(root+'/admin-data/platform-category-ads.json',JSON.stringify({version:1,records:[row],audit:[{country:'hu',step:'seed',status:'ready',at:new Date().toISOString(),detail:'QA fixture, not production.'}]}));
// The UI fixture needs an image response, not a print-logo renderer.
fs.copyFileSync('artifacts/szakmester/public/images/category-scenes/szakmester-magyarorszag-logo.webp',root+'/images/platform-category-ads/'+image);
fs.writeFileSync(root+'/admin/platform-category-ads.php',`<?php
declare(strict_types=1);$_GET['tab']='platform-category-ads';
function isAdmin():bool{return true;}function getAuthUser():array{return ['username'=>'QA-native-owner'];}
define('AUTH_COOKIE','qa-only-native-owner');$_COOKIE[AUTH_COOKIE]='qa-native-cookie';
require __DIR__.'/platform-category-ads-controller.php';
?><!doctype html><html lang="hu"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body><p>Isolated QA only.</p><?php require dirname(__DIR__).'/services/platform-category-ads/ui/admin.php';?></body></html>`);
fs.writeFileSync(root+'/index.html',`<!doctype html><html lang="hu"><head><meta charset="utf-8"></head><body><main><h1>Autóbontó</h1><div class="flex-1 min-w-0"><h2>0 szakembert találtunk</h2><p id="real-record-marker">Existing content preserved.</p></div></main><script src="/services/platform-category-ads/ui/public.js" data-country="hu" data-endpoint="/php/platform-category-ads.php"></script></body></html>`);
console.log('Existing isolated QA console updated with one explicitly synthetic platform record.');
