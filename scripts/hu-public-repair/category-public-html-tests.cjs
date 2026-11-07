"use strict";
const fs=require("node:fs"),os=require("node:os"),path=require("node:path"),assert=require("node:assert/strict"),{spawnSync}=require("node:child_process");
const root=fs.mkdtempSync(path.join(os.tmpdir(),"hu-category-html-")),before="generated-artifacts/hu-category-icons-seo/before",publicRoot="artifacts/szakmester/public";
try{
 for(const name of ["php/hu-route-integrity.php","php/hu-category-public.php","php/hu-category-initial.php","js/hu-category-public.js","data/hu-category-icons.json"]){
  fs.mkdirSync(path.dirname(root+"/"+name),{recursive:true});fs.copyFileSync(publicRoot+"/"+name,root+"/"+name);
 }
 for(const name of ["data/categories.json","admin-data/category-pages.json"]){
  fs.mkdirSync(path.dirname(root+"/"+name),{recursive:true});fs.copyFileSync(before+"/"+name,root+"/"+name);
 }
 fs.copyFileSync(before+"/index.html",root+"/input.html");
 fs.writeFileSync(root+"/admin-data/subcategories.json","[]");
 const base="/szakember-kategoria-mester-kategoriak-mestersegek-leirasai";
 for(const url of ["/",base,base+"/acs-teto-gerenda-fa-faszerkezet-javit-tetofedo"]){
  const code=`http_response_code(200);$_SERVER['REQUEST_URI']=${JSON.stringify(url)};require ${JSON.stringify(root+"/php/hu-category-public.php")};echo file_get_contents(${JSON.stringify(root+"/input.html")});`;
  const output=spawnSync("php",["-r",code],{encoding:"utf8",maxBuffer:2097152});assert.equal(output.status,0,output.stderr);assert.equal(output.stderr,"");
  const h=output.stdout;assert.match(h,/<div id="root"><main data-hu-initial-category>/);
  assert.match(h,/hu-category-public-data/);
  if(url!=="/"){
   assert.doesNotMatch(h,/window\.location\.replace\('\/#'/);
   const schema=h.match(/<script type="application\/ld\+json" data-hu-category-schema>([\s\S]*?)<\/script>/);
   assert.ok(schema);assert.equal(JSON.parse(schema[1])["@context"],"https://schema.org");
   const config=h.match(/id="international-seo-config"[^>]*>([\s\S]*?)<\/script>/);
   const settings=JSON.parse(config[1]),row=settings.rows.find(r=>r.site===settings.site&&new URL(r.path,"https://www.szakmester.hu").pathname.replace(/\/$/,"")===url);
   assert.ok(row);assert.ok(row.title.includes(url===base?"Mesterségek":"Ács"));
  }
  if(url.endsWith("tetofedo"))assert.match(h,/<article><p>.{80}/);
 }
 console.log("PASS real live HTML gains initial crawlable body, full descriptions, JSON-LD and clean URLs; the existing metadata controller receives the corrected title");
}finally{fs.rmSync(root,{recursive:true,force:true});}
