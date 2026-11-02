"use strict";
const fs=require("node:fs"),path=require("node:path"),os=require("node:os"),assert=require("node:assert/strict"),{spawnSync}=require("node:child_process");
const root=fs.mkdtempSync(path.join(os.tmpdir(),"hu-owner-seo-"));
try{
 for(const dir of ["php","js","data","php/international-seo"])fs.mkdirSync(root+"/"+dir);
 fs.writeFileSync(root+"/php/international-seo/site.json",'{"script":""}');
 for(const file of ["php/owner-requested-seo.php","js/owner-requested-seo.js"])
  fs.copyFileSync("artifacts/szakmester/public/"+file,root+"/"+file);
 fs.writeFileSync(root+"/data/categories.json",JSON.stringify([{slug:"villanyszerelo-szakemberek",name:"Villanyszerelő"},{slug:"asztalos-beepitett-butor",name:"Asztalos"}]));
 const initial='<html><head><title>Existing title</title><meta name="description" content="Existing description"><meta name="robots" content="index, follow"><link rel="canonical" href="https://www.szakmester.hu/"></head><body>Unchanged content</body></html>';
 function run(uri,query){
  const code=`$_SERVER['REQUEST_URI']=${JSON.stringify(uri)};$_GET=json_decode(${JSON.stringify(JSON.stringify(query))},true);require ${JSON.stringify(path.resolve("artifacts/szakmester/public/php/hu-route-integrity.php"))};require ${JSON.stringify(root+"/php/owner-requested-seo.php")};echo ${JSON.stringify(initial)};`;
  const result=spawnSync("php",["-r",code],{encoding:"utf8"});assert.equal(result.status,0,result.stderr);assert.equal(result.stderr,"");return result.stdout;
 }
 const home=run("/",{});
 assert.match(home,/<title>Szakmester.hu – Szakemberek és szolgáltatások<\/title>/);
 assert.match(home,/<meta name="description" content="Keressen szakembereket, mestereket és szolgáltatásokat Magyarországon a Szakmester.hu segítségével\."/);
 assert.match(home,/<meta property="og:description" content="Találja meg a megfelelő szakembert Magyarországon\."/);
 assert.match(home,/<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1"/);
 assert.match(home,/<meta name="theme-color" content="#ffffff"/);
 assert.match(home,/<link rel="canonical" href="https:\/\/www.szakmester.hu\/"/);
 const schema=[...home.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(m=>JSON.parse(m[1]));
 assert.equal(schema.filter(x=>x["@type"]==="WebSite").length,1);
 assert.equal(schema[0].url,"https://www.szakmester.hu/");
 assert.ok(!schema[0].potentialAction);
 assert.match(run("/szakmesterek_mesterek_szakemberek_szakik_jomesterek_joszakember_ugyes-mester",{}),/<title>Szakmester.hu – Szakemberek és szakmai megbízások<\/title>/);
 const selected=run("/?kategoria=villanyszerelo",{kategoria:"villanyszerelo"});
 assert.match(selected,/<title>Megbízható Villanyszerelő szakemberek \| Szakmester.hu<\/title>/);
 assert.match(selected,/Böngésszen az ellenőrzött Villanyszerelő profilok és hirdetések között\. Találja meg a legjobb mestert!/);
 assert.match(selected,/<meta property="og:title" content="Megbízható Villanyszerelő/);
 assert.match(selected,/Unchanged content/);
 assert.equal(run("/kontakt",{}),initial);
 assert.equal(run("/?kategoria[]=bad",{kategoria:["bad"]}),initial);
 assert.equal(run("/?kategoria=unknown",{kategoria:"unknown"}),initial);
 console.log("PASS exact default/category copy, accented catalogue labels, social metadata, unchanged unrelated pages and safe invalid input");
}finally{fs.rmSync(root,{recursive:true,force:true});}
