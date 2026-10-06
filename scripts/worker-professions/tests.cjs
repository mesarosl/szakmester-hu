"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),os=require("node:os"),path=require("node:path"),cp=require("node:child_process");
const {rows,children}=require("./approved.cjs"),{seed}=require("./catalogue.cjs"),{reviewed}=require("./reviewed.cjs"),{bind}=require("./bind.cjs");
const translations=reviewed(require("./translations.json"));
const baseline="/tmp/worker-professions-baseline",release="/tmp/worker-professions-release";
let checks=0;
function check(name,fn){fn();checks++;console.log("PASS",name);}
check("Approved 73 occupations and group counts",()=>{
  assert.equal(rows.length,73);assert.deepEqual(["haz","auto","egyeb"].map(g=>rows.filter(r=>r.group===g).length),[21,18,34]);
  assert.equal(new Set(rows.map(r=>r.code)).size,73);
  assert(!rows.some(r=>/Targoncatargonca|szalagunkás/.test(r.name)));
});
const mapping=JSON.parse(fs.readFileSync(release+"/hu-mapping.json"));
for(const [site,locale]of Object.entries({szakmester:"hu",fachmeister:"de",mojmajstor:"sr-Latn",werkbijons:"nl",masterbun:"ro",dobrymistrz:"pl",mastrolavoro:"it"})){
  const read=p=>JSON.parse(fs.readFileSync(release+"/"+site+"/"+p));
  const professions=read("data__worker-professions.json"),subs=read("data__worker-profession-specialties.json");
  check(site+" keeps 73 independent approved roles with native and HU/PL/DE names",()=>{
    for(const role of rows){
      const row=professions.find(p=>p.professionCode===role.code);
      assert(row,role.code);assert.equal(row.group,role.group);
      for(const key of ["name_hu","name_pl","name_de"])assert.equal(typeof row[key],"string");
      for(const [lang,d]of Object.entries(translations))assert.equal(row.names[lang],d[role.code]);
      for(const old of professions.filter(p=>p.slug===role.code&&p.group===role.group&&p.isActive))
        assert.equal(row.slug,old.slug,"Canonical equivalent must not duplicate");
    }
    assert.equal(new Set(professions.map(r=>r.slug)).size,professions.length);
    assert.notEqual(professions.find(r=>r.professionCode==="autolakatos").slug,professions.find(r=>r.professionCode==="karosszerialakatos").slug);
  });
  check(site+" can be reseeded without a duplicate or changed choice",()=>{
    const again=seed(professions,subs,translations,locale);
    assert.deepEqual(again.professions,professions);assert.deepEqual(again.subcategories,subs);
    for(const child of children){const parent=professions.find(p=>p.professionCode===child.parent).slug;
      assert(subs.some(c=>c.parentSlug===parent&&(c.slug===child.code||c.name===(locale==="hu"?child.name:translations[locale][child.code]))));}
  });
}
check("Every legacy HU category and specialization survives without field changes",()=>{
  const old=JSON.parse(fs.readFileSync(baseline+"/szakmester/data/categories.json"));
  const current=JSON.parse(fs.readFileSync(release+"/szakmester/data__worker-professions.json"));
  for(const row of old){const kept=current.find(r=>r.slug===row.slug);for(const [key,val]of Object.entries(row))assert.deepEqual(kept[key],val);}
  const oldSubs=JSON.parse(fs.readFileSync(baseline+"/szakmester/admin-data/subcategories.json"));
  const subs=JSON.parse(fs.readFileSync(release+"/szakmester/data__worker-profession-specialties.json"));
  for(const row of oldSubs){const kept=subs.find(r=>r.parentSlug===row.parentSlug&&r.slug===row.slug);
    assert(kept);for(const key of ["name","keywords","id"])if(row[key]!==undefined)assert.deepEqual(kept[key],row[key]);}
});
const manifest=JSON.parse(fs.readFileSync(release+"/manifest.json"));
check("Guarded release excludes all master catalogues and private profile data",()=>{
  assert(!manifest.some(f=>/^(admin-data|private-data|data\/categories|data-[a-z])/.test(f.remote)));
  assert(!manifest.some(f=>/worker-account|worker-profile-submit|live-v2|master-specialties/.test(f.remote)));
});
check("Candidate PHP and Javascript parse cleanly",()=>{
  for(const file of manifest){
    if(file.remote.endsWith(".php"))cp.execFileSync("php",["-l",file.local],{stdio:"pipe"});
    if(file.remote.endsWith(".js"))cp.execFileSync("node",["--check",file.local],{stdio:"pipe"});
  }
});
check("Live registration binder is repeatable and retains pause/auth gates",()=>{
  const original=fs.readFileSync(baseline+"/szakmester/php/submit.php","utf8"),candidate=bind(original,"php/submit.php");
  assert.equal(bind(candidate,"php/submit.php"),candidate);
  assert(candidate.includes("$publicSubmissionsPaused = true;"));
  assert(candidate.includes("validatedMasterSpecialties($data)"));
  assert(!candidate.includes("worker-account-core.php")); // inactive account code stays inactive on live
});
check("PHP validates new/legacy roles, owned child labels, editing and invalid combinations",()=>{
  const root=fs.mkdtempSync(path.join(os.tmpdir(),"worker-profession-tests-"));
  for(const d of ["php","data","admin"])fs.mkdirSync(root+"/"+d);
  for(const [from,to]of [["php__worker-professions-core.php","php/worker-professions-core.php"],
    ["data__worker-professions.json","data/worker-professions.json"],
    ["data__worker-profession-specialties.json","data/worker-profession-specialties.json"],
    ["admin__worker-professions-admin.php","admin/worker-professions-admin.php"]])
    fs.copyFileSync(release+"/szakmester/"+from,root+"/"+to);
  const script=`<?php
    define('AUTH_COOKIE','test_auth'); $_COOKIE['test_auth']='fixture-session';
    function workerApprovalCsrfToken(string $cookie,int $id):string{return hash_hmac('sha256',(string)$id,$cookie);}
    require __DIR__.'/php/worker-professions-core.php';require __DIR__.'/admin/worker-professions-admin.php';
    $m=json_decode('${JSON.stringify(mapping)}',true);
    function ensure($value){if(!$value)throw new Exception('ASSERTION_FAILED');}
    function rejects($fn){try{$fn();}catch(DomainException $e){return;}throw new Exception('INVALID_ACCEPTED');}
    foreach(workerProfessionRows() as $row)if($row['isActive'])ensure(validatedWorkerSpecialties(['categorySlugs'=>[$row['slug']]])['categorySlugs'][0]===$row['slug']);
    $p=$m['szoftverfejleszto-programozo'];
    $checked=validatedWorkerSpecialties(['categorySlugs'=>[$p],'subcategories'=>[['parentSlug'=>$p,'slug'=>'full-stack-programozo','name'=>'FORGED']]]);
    ensure($checked['subcategories'][0]['name']==='Full-stack');
    rejects(fn()=>validatedWorkerSpecialties(['categorySlugs'=>[$m['eperszedo']],'subcategories'=>[['parentSlug'=>$p,'slug'=>'full-stack-programozo']]]));
    rejects(fn()=>validatedWorkerSpecialties(['categorySlugs'=>['not-approved']]));
    rejects(fn()=>validatedWorkerSpecialties(['categorySlugs'=>[$p,$p]]));
    rejects(fn()=>validatedWorkerExperience(['not-approved']));
    $w=['id'=>4,'name'=>'Fixture','categorySlugs'=>[$m['eperszedo']]];
    workerProfessionAdminApply($w,['worker_professions_present'=>'1','worker_professions_csrf'=>workerApprovalCsrfToken('fixture-session',4),'worker_professions'=>[$p],'worker_profession_children'=>[$p.'/frontend-programozo'],'worker_experience_professions'=>[$m['targoncavezeto']]]);
    ensure($w['categorySlugs']===[$p]&&$w['subcategories'][0]['name']==='Frontend'&&$w['name']==='Fixture');
    $old=$w; rejects(function()use(&$w,$p){workerProfessionAdminApply($w,['worker_professions_present'=>'1','worker_professions_csrf'=>'wrong','worker_professions'=>[$p]]);});ensure($w===$old);
    echo 'PHP_VALIDATION_OK';`;
  fs.writeFileSync(root+"/test.php",script);
  assert.equal(cp.execFileSync("php",[root+"/test.php"],{encoding:"utf8"}),"PHP_VALIDATION_OK");
  fs.rmSync(root,{recursive:true});
});
console.log(checks+" worker profession checks passed.");
