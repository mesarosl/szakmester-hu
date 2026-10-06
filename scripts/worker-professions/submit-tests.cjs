"use strict";
const fs=require("node:fs"),os=require("node:os"),path=require("node:path"),cp=require("node:child_process"),assert=require("node:assert/strict");
const release="/tmp/worker-professions-release/szakmester",baseline="/tmp/worker-professions-baseline/szakmester";
const root=fs.mkdtempSync(path.join(os.tmpdir(),"worker-submit-fixture-"));
try{
  for(const d of ["php","data","admin-data"])fs.mkdirSync(root+"/"+d);
  for(const [from,to]of [["php__worker-professions-core.php","php/worker-professions-core.php"],
    ["data__worker-professions.json","data/worker-professions.json"],
    ["data__worker-profession-specialties.json","data/worker-profession-specialties.json"]])
    fs.copyFileSync(release+"/"+from,root+"/"+to);
  fs.copyFileSync(baseline+"/php/master-specialties.php",root+"/php/master-specialties.php");
  fs.copyFileSync("artifacts/szakmester/public/data/work-countries.json",root+"/data/work-countries.json");
  const existing={id:41,status:"pending",name:"Preserved fixture",categorySlugs:["legacy-fixture"],unchanged:"yes"};
  const pending=root+"/admin-data/pending-munkas.json";
  fs.writeFileSync(pending,JSON.stringify([existing]));
  const source=fs.readFileSync(release+"/php__submit.php","utf8").replace("file_get_contents('php://input')","file_get_contents('php://stdin')")
    .replace("<?php","<?php\n$_SERVER=['REQUEST_METHOD'=>'POST','CONTENT_TYPE'=>'application/json','HTTP_HOST'=>'www.szakmester.hu','HTTP_ORIGIN'=>'https://www.szakmester.hu','REMOTE_ADDR'=>'127.0.0.1'];$_GET=['type'=>'register-worker'];\n");
  fs.writeFileSync(root+"/php/submit.php",source);
  const mapping=JSON.parse(fs.readFileSync("/tmp/worker-professions-release/hu-mapping.json"));
  const payload={firstName:"Teszt",lastName:"Próba",displayName:"Teszt",email:"fixture@example.invalid",
    phone:"+36123456789",county:"Budapest",city:"Budapest",categorySlugs:[mapping.eperszedo],
    experienceCategorySlugs:[mapping.targoncavezeto],subcategories:[],workTypes:["full"],
    workerStatus:"other",workCountries:["HU"],workCounties:["Budapest"],
    bio:"Megbízható munkavállalóként szezonális feladatokat és mezőgazdasági kisegítő munkát keresek. Pontosan dolgozom, és nyitott vagyok új feladatok megtanulására.",
    experienceDescription:"Korábban raktári és szezonális munkát végeztem.",publicSearchConsent:true,website:""};
  function submit(body){
    fs.rmSync(root+"/admin-data/worker-submit-rate.json",{force:true});
    const output=cp.execFileSync("php",["-d","sendmail_path=/bin/true",root+"/php/submit.php"],{input:JSON.stringify(body),encoding:"utf8",stdio:["pipe","pipe","pipe"]});
    return JSON.parse(output);
  }
  const result=submit(payload);assert.equal(result.ok,true,JSON.stringify(result));
  let data=JSON.parse(fs.readFileSync(pending));
  assert.deepEqual(data[0],existing);assert.equal(data.length,2);
  assert.deepEqual(data[1].categorySlugs,payload.categorySlugs);
  assert.deepEqual(data[1].experienceCategorySlugs,payload.experienceCategorySlugs);
  assert.equal(data[1].status,"pending");assert.equal(data[1].publicSearchConsent,true);
  console.log("PASS full live v1 registration persists the new desired/previous roles and preserves existing pending data");
  const program=mapping["szoftverfejleszto-programozo"];
  const bad=submit({...payload,subcategories:[{parentSlug:program,slug:"full-stack-programozo",name:"FORGED"}]});
  assert.equal(typeof bad.error,"string");assert.equal(JSON.parse(fs.readFileSync(pending)).length,2);
  console.log("PASS full live v1 handler rejects cross-profession specializations without storing a record");
  const valid=submit({...payload,categorySlugs:[program],subcategories:[{parentSlug:program,slug:"full-stack-programozo",name:"FORGED"}]});
  assert.equal(valid.ok,true,JSON.stringify(valid));
  data=JSON.parse(fs.readFileSync(pending));
  assert.equal(data[2].subcategories[0].name,"Full-stack");
  assert.deepEqual(data[0],existing);
  console.log("PASS full live v1 handler persists server-owned specialization names");
}finally{fs.rmSync(root,{recursive:true,force:true});}
