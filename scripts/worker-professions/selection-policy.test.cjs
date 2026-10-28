"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
const {omitWorkerSitemap}=require("./publish-hu-selection-policy.cjs");
const source=fs.readFileSync("artifacts/szakmester/public/js/hu-home-workers.js","utf8");
const names=new Map([["past","Korábbi szakma"],["future","Jövőbeli szakma"]]);
const prefix='const professionNames=names;const workLabels=slugs=>Array.isArray(slugs)?slugs.map(slug=>professionNames.get(slug)||slug).join(" · "):"";';
const mapper=source.slice(source.indexOf("  function mapped("),source.indexOf("  function ensureSection("));
function mapped(worker){return vm.runInNewContext(prefix+mapper+";mapped(worker,0)",{names,worker});}
test("home profile retains both selected lists and complete public projection",()=>{
 const record=mapped({id:12,displayName:"Tesztadat",categorySlugs:["future"],desiredCategorySlugs:["future"],experienceCategorySlugs:["past"],advertiserDetails:{languages:[{language:"hu"}]}});
 assert.match(record.description,/Korábban végzett munkák: Korábbi szakma/);
 assert.match(record.description,/Jövőben keresett munkák: Jövőbeli szakma/);
 assert.equal(record.experienceCategorySlugs[0],"past");
 assert.equal(record.desiredCategorySlugs[0],"future");
 assert.equal(record.advertiserDetails.languages[0].language,"hu");
 assert.equal(record.id,"worker:12");
});
test("wanted work must not be presented as previous experience",()=>{
 const record=mapped({id:12,categorySlugs:["future"]});
 assert.match(record.description,/Korábban végzett munkák: Nincs megadva/);
 assert.match(record.description,/Jövőben keresett munkák: Jövőbeli szakma/);
});
test("worker-only sitemap cleanup preserves master and other public URLs",()=>{
 const input='<urlset><url><loc>https://www.szakmester.hu/kategoria/epito</loc></url><url><loc>https://www.szakmester.hu/munkas-szakma/worker-future</loc></url><url><loc>https://www.szakmester.hu/munkat-keresok</loc></url></urlset>';
 const result=omitWorkerSitemap(input);
 assert.equal((result.match(/<url>/g)||[]).length,2);
 assert.match(result,/\/kategoria\/epito/);
 assert.match(result,/\/munkat-keresok/);
 assert.doesNotMatch(result,/munkas-szakma/);
});
test("visible employment search shows independently selected past and future work",()=>{
 const mapSource=fs.readFileSync("artifacts/szakmester/public/js/hu-employment-map.js","utf8");
 const fn=mapSource.slice(mapSource.indexOf("  function occupationSelections("),mapSource.indexOf("  function renderCard("));
 const rows=vm.runInNewContext(fn+';occupationSelections(item,categories)',{
  item:{categorySlugs:["future"],experienceCategorySlugs:["past"]},
  categories:[{slug:"past",name:"Korábbi szakma"},{slug:"future",name:"Jövőbeli szakma"},{slug:"not-selected",name:"Nem választotta ki"}],
 });
 assert.equal(rows[0][1],"Korábbi szakma");assert.equal(rows[1][1],"Jövőbeli szakma");
 assert.doesNotMatch(JSON.stringify(rows),/Nem választotta ki/);
 const empty=vm.runInNewContext(fn+';occupationSelections({categorySlugs:["future"]},[])');
 assert.equal(empty[0][1],"Nincs megadva");
});
