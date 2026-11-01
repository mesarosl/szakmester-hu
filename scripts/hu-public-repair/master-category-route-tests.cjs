"use strict";
const fs=require("node:fs"),os=require("node:os"),path=require("node:path"),assert=require("node:assert/strict");
const {spawnSync}=require("node:child_process");
const root=fs.mkdtempSync(path.join(os.tmpdir(),"hu-category-route-"));
try{
 fs.mkdirSync(root+"/data");fs.mkdirSync(root+"/php");fs.mkdirSync(root+"/js");
 fs.copyFileSync("artifacts/szakmester/public/js/master-category-route.js",root+"/js/master-category-route.js");
 fs.copyFileSync("artifacts/szakmester/public/szakmesterek.php",root+"/szakmesterek.php");
 fs.writeFileSync(root+"/data/categories.json",JSON.stringify([
  {id:10,name:"Asztalos",slug:"asztalos-beepitett-butor"},
  {id:1,name:"Villanyszerelő",slug:"villanyszerelo-szakemberek"},
  {id:20,name:"Kútfúró",slug:"kutfuro-k-ttisztit-"},
  {id:2,name:"Régi szakma",slug:"regi-szakma",isActive:false},
  {id:3,name:"Burkoló A",slug:"burkolo-a"},{id:4,name:"Burkoló B",slug:"burkolo-b"}
 ]));
 fs.writeFileSync(root+"/php/master-category-route-assets.json",JSON.stringify({original:"/assets/original.js",variant:"/assets/variant.js"}));
 fs.writeFileSync(root+"/index.php",`<?php echo '<html><head><title>Old</title><link rel="canonical" href="https://www.szakmester.hu/old"><meta name="description" content="Old"><script type="module" src="/assets/original.js"></script></head><body><div id="existing-search">Existing search</div><script>(function() {var path = window.location.pathname;window.location.replace(\\'/#\\' + path);})();</script><pre>'.htmlspecialchars(json_encode(['query'=>$_GET,'uri'=>$_SERVER['REQUEST_URI']])).'</pre></body></html>';`);
 function run(uri,get){
  const php=`$_SERVER['REQUEST_URI']=${JSON.stringify(uri)};$_GET=json_decode(${JSON.stringify(JSON.stringify(get))},true);require ${JSON.stringify(root+"/szakmesterek.php")};`;
  const r=spawnSync("php",["-r",php],{encoding:"utf8"});assert.equal(r.status,0,r.stderr);return r.stdout;
 }
 const html=run("/szakmesterek/asztalos?county=Pest",{kategoria:"wrong-query",county:"Pest"});
 assert.match(html,/Existing search/);assert.match(html,/src="\/assets\/variant.js"/);
 assert.match(html,/Megbízható Asztalos szakemberek/);assert.match(html,/https:\/\/www\.szakmester\.hu\/szakmesterek\/asztalos\?county=Pest/);
 assert.match(html,/asztalos-beepitett-butor/);assert.doesNotMatch(html,/wrong-query|window\.location\.replace/);
 console.log("PASS clean route uses path category, retains QSA county and original search, swaps only scoped asset");
 assert.match(run("/szakmesterek/villanyszerelo-szakemberek",{kategoria:"villanyszerelo-szakemberek"}),/Villanyszerelő/);
 console.log("PASS exact native category slug and short unambiguous alias resolve");
 assert.match(run("/szakmesterek/kutfuro-k-ttisztit-",{kategoria:"kutfuro-k-ttisztit-"}),/Megbízható Kútfúró/);
 console.log("PASS existing catalogue slug with trailing hyphen opens without renaming");
 for(const slug of ["nincs-ilyen","regi-szakma","burkolo"])
  assert.match(run("/szakmesterek/"+slug,{kategoria:slug}),/nem található/);
 console.log("PASS unknown, inactive and ambiguous categories are not silently misclassified");
 assert.match(run("/szakmesterek.php",{kategoria:"<script>"}),/Érvénytelen/);
 console.log("PASS invalid category input is rejected");
}finally{fs.rmSync(root,{recursive:true,force:true});}
