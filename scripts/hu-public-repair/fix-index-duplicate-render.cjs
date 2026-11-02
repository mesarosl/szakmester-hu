"use strict";
const fs=require("node:fs/promises"),path=require("node:path"),{Readable}=require("node:stream"),{spawnSync}=require("node:child_process"),assert=require("node:assert/strict"),os=require("node:os");
const {connect}=require("../hu-cleanup/capture-at-copy.cjs"),{read,sha}=require("../daily-tips/remote.cjs");
const OUT="generated-artifacts/hu-html-duplication",LOCAL="artifacts/szakmester/public/index.php",REMOTE="/szakmester.hu/public_html/index.php";
async function main(){
 const before=await fs.readFile(OUT+"/before/index.php"),local=await fs.readFile(LOCAL,"utf8");
 const redirect=local.slice(local.indexOf("// Old category-query bookmarks"),local.indexOf("require_once __DIR__.'/php/hu-category-public.php';"));
 const tail=local.slice(local.indexOf("// guardPublicDocument already runs"));
 assert.ok(redirect&&tail);assert.ok(before.toString().includes("echo \\Szakmester\\Security\\protectHtml($html);"));
 const owner="require_once __DIR__.'/php/owner-requested-seo.php';";
 const after=Buffer.from(before.toString().replace(owner,owner+"\n"+redirect.trimEnd())
  .replace("\\Szakmester\\Security\\guardPublicDocument();","$publicDocumentProtection = \\Szakmester\\Security\\guardPublicDocument();")
  .replace("echo \\Szakmester\\Security\\protectHtml($html);",tail.trimEnd()));
 const lint=spawnSync("php",["-l"],{input:after,encoding:"utf8"});assert.equal(lint.status,0,lint.stderr);
 // Exercise the unchanged real guard: the old entry renders twice, the new one once.
 const temp=await fs.mkdtemp(path.join(os.tmpdir(),"hu-render-once-"));
 try{
  for(const dir of ["php/content-protection","php/international-seo"])await fs.mkdir(temp+"/"+dir,{recursive:true});
  await fs.copyFile(OUT+"/before/php/content-protection/guard.php",temp+"/php/content-protection/guard.php");
  await fs.writeFile(temp+"/php/content-protection/bootstrap.php",`<?php namespace Szakmester\\Security; class HoneypotMiddleware {function handle($s){return false;}static function isPublicDocument($s){return false;}function frontendTags($p){return '<script data-content-protection="true"></script>';}}return new HoneypotMiddleware;`);
  await fs.writeFile(temp+"/php/international-seo/render.php",`<?php namespace Szakmester\\InternationalSeo;function render($html){return str_replace('</head>','<script id="hu-slider-image-catalog"></script></head>',$html);}`);
  for(const [name,end,count]of [["before","echo \\Szakmester\\Security\\protectHtml($html);",2],["after",tail,1]]){
   const code=`require '${temp}/php/content-protection/guard.php';$publicDocumentProtection=\\Szakmester\\Security\\guardPublicDocument();$html='<html><head></head><body><nav>Szakmesterek Munkabörze Webshop</nav></body></html>';${end}`;
   const r=spawnSync("php",["-r",code],{encoding:"utf8"});assert.equal(r.status,0,r.stderr);
   assert.equal((r.stdout.match(/id="hu-slider-image-catalog"/g)||[]).length,count,name+" render count");
   assert.equal((r.stdout.match(/data-content-protection="true"/g)||[]).length,1,"Public protection retained");
  }
  for(const [value,expected]of [["asztalos",301],["villanyszerelo",301],["kutfuro-k-ttisztit-",301],["<svg/onload=alert(1)>",200],[["asztalos"],200],["nincs-ilyen",200]]){
   const encoded=Buffer.from(JSON.stringify(value)).toString("base64");
   const code=`http_response_code(200);$_SERVER=['REQUEST_URI'=>'/?kategoria=test','REQUEST_METHOD'=>'GET'];$_GET=['kategoria'=>json_decode(base64_decode('${encoded}'),true)];$ownerSeoConfig=['names'=>['asztalos'=>'Asztalos','villanyszerelo'=>'Villanyszerelő','kutfuro-k-ttisztit-'=>'Kútfúró']];register_shutdown_function(function(){echo http_response_code();});${redirect}`;
   const r=spawnSync("php",["-r",code],{encoding:"utf8"});assert.equal(r.status,0,r.stderr);assert.equal(r.stderr,"");assert.equal(r.stdout,String(expected));
  }
 }finally{await fs.rm(temp,{recursive:true,force:true});}
 await fs.mkdir(OUT+"/after",{recursive:true});await fs.writeFile(OUT+"/after/index.php",after);
 console.log("PASS single renderer, existing protection retained, approved category redirects, malformed/array/unknown input rejected");
 if(!process.argv.includes("--publish"))return;
 const c=await connect();
 try{
  const current=await read(c,REMOTE);assert.equal(sha(current),sha(before),"Concurrent live index change");
  const stage=REMOTE+".seo-render-once-stage";await c.uploadFrom(Readable.from(after),stage);
  assert.ok((await read(c,stage)).equals(after),"Staged bytes differ");
  await c.rename(stage,REMOTE);assert.ok((await read(c,REMOTE)).equals(after),"Live readback differs");
 }finally{c.close();}
 await fs.writeFile(OUT+"/receipt.json",JSON.stringify({changed:["index.php"],before:sha(before),after:sha(after),scope:"Single SEO renderer and legacy category-query canonical redirect; no database or CSS changes"},null,2));
 console.log("Verified Loopia update: index.php only");
}
main().catch(e=>{console.error("HTML repair stopped:",e.message);process.exitCode=1;});
