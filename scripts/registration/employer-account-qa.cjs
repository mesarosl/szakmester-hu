"use strict";
// Isolated native PHP fixture. Never upload its accounts, fake mail or synthetic ads.
const fs=require("node:fs/promises"),path=require("node:path"),{execFileSync}=require("node:child_process");
(async()=>{
 const base=path.resolve("generated-artifacts/employer-account/qa"),pub=base+"/public",accounts=base+"/accounts",original=path.resolve("artifacts/szakmester/public");
 await fs.mkdir(pub,{recursive:true});await fs.mkdir(accounts,{recursive:true,mode:0o700});
 for(const dir of ["php","services","data"])await fs.cp(original+"/"+dir,pub+"/"+dir,{recursive:true});
 await fs.mkdir(pub+"/admin-data",{recursive:true});
 for(const name of ["registration.php","registration-hu.php","registration-employer-hu.php","hirdetes-szerkesztes.php","munka-feladas.php"])await fs.copyFile(original+"/"+name,pub+"/"+name);
 await fs.writeFile(pub+"/php/email-registration-mailer.php",`<?php
function emailRegistrationConfiguration():array{return ['enabled'=>true];}
function emailRegistrationSend(array $context,string $recipient,string $subject,string $body):bool{
return file_put_contents(getenv('EMPLOYER_QA_ROOT').'/mail.jsonl',json_encode(compact('recipient','subject','body'))."\\n",FILE_APPEND|LOCK_EX)!==false;}`);
 const fixtureAccounts=JSON.parse(execFileSync("php",["-r",`$out=[];foreach(['employer','stranger','master'] as $index=>$label){$id=str_repeat((string)($index+1),32);$out[$id]=['id'=>$id,'role'=>$label==='master'?'master':'megrendelo','email'=>$label.'-qa@example.invalid','verified'=>true,'sessionVersion'=>1,'passwordHash'=>password_hash('Synthetic-Employer-2026',PASSWORD_DEFAULT),'country'=>'hu','originDomain'=>'szakmester.hu','firstName'=>'Minta','lastName'=>$label,'phone'=>'+3630999900'.$index,'birthDate'=>'1990-01-01','county'=>'Pest','city'=>'Érd','registrationProfile'=>['residenceCountry'=>'HU','street'=>'Minta utca','houseNumber'=>'1','avatarId'=>'face-1']];}echo json_encode($out);`],{encoding:"utf8"}));
 await fs.writeFile(accounts+"/worker-accounts.json",JSON.stringify({version:1,accounts:fixtureAccounts,rateLimits:{}}));
 const categories=JSON.parse(await fs.readFile(pub+"/data/categories.json"));
 const category=categories.find(r=>r.slug&&r.name)||{slug:"villanyszerelo",name:"Villanyszerelő"};
 const job={id:991001,ownerAccountId:"1".repeat(32),title:"Próba javítandó munkafeladat",description:"Részletes próbamunka: az elromlott szerelvény javítása a saját tesztfiókból.",category:category.slug,categoryLabel:category.name,county:"Pest",city:"Érd",approved:true,status:"approved",approvedAt:new Date(Date.now()-72*3600000).toISOString(),priorityHours:24,nationalVisibility:true,publicContacts:["email"],contactPublicationConsent:true,email:"employer-qa@example.invalid",phone:"",images:[],schemaVersion:2,allowMessages:true,startDate:"2026-11-20",deadline:"2026-11-30",startTime:"08:00",deadlineTime:"16:00"};
 await fs.writeFile(pub+"/data/jobs-munkaborze.json",JSON.stringify([job,{...job,id:991002,ownerAccountId:"2".repeat(32),title:"Másik feladó privát munkája"}]));
 await fs.writeFile(pub+"/admin-data/approved-jobs.json",JSON.stringify([job]));
 await fs.writeFile(pub+"/admin-data/pending-job.json","[]");
 const preview="/tmp/szakmester-sos-employer-qa";await fs.mkdir(preview,{recursive:true});
 await fs.writeFile(preview+"/employment-catalog.json",JSON.stringify({categories:[{slug:category.slug,name:category.name}],subcategories:[]}));
 await fs.writeFile(base+"/router.php",`<?php
if(PHP_SAPI!=='cli-server'||!in_array($_SERVER['REMOTE_ADDR']??'',['127.0.0.1','::1'],true)){http_response_code(404);exit;}
$public=${JSON.stringify(pub)};$original=${JSON.stringify(original)};
$_SERVER['DOCUMENT_ROOT']=$public;$_SERVER['HTTPS']='on';$_SERVER['HTTP_HOST']='www.szakmester.hu';
if(preg_match('~^http://(?:127\\\\.0\\\\.0\\\\.1|localhost):8766$~D',$_SERVER['HTTP_ORIGIN']??''))$_SERVER['HTTP_ORIGIN']='https://www.szakmester.hu';
$p=parse_url($_SERVER['REQUEST_URI'],PHP_URL_PATH);
if(preg_match('~^/(?:php/[a-z0-9-]+|registration|munka-feladas|hirdetes-szerkesztes)\\\\.php$~D',$p)&&is_file($public.$p)){$_SERVER['SCRIPT_FILENAME']=$public.$p;require $public.$p;exit;}
if(preg_match('~^/(?:js|css|assets|fonts|images|registration-assets|data)/[a-zA-Z0-9_./-]+$~D',$p)&&!str_contains($p,'..')&&is_file($original.$p)){
$ext=pathinfo($p,PATHINFO_EXTENSION);header('Content-Type: '.match($ext){'js'=>'application/javascript','css'=>'text/css','json'=>'application/json','woff2'=>'font/woff2','svg'=>'image/svg+xml',default=>'application/octet-stream'});readfile($original.$p);exit;}
http_response_code(404);`);
 await fs.writeFile(base+"/server.cjs",`const{spawn}=require('node:child_process');const c=spawn('php',['-S','127.0.0.1:8766',${JSON.stringify(base+"/router.php")}],{env:{...process.env,EMPLOYER_QA_ROOT:${JSON.stringify(base)},WORKER_ACCOUNT_PRIVATE_DATA_DIR:${JSON.stringify(accounts)},SOS_PREVIEW_ROOT:${JSON.stringify(preview)}},stdio:'inherit'});process.on('SIGTERM',()=>c.kill());c.on('exit',code=>process.exit(code||0));`);
 console.log("Employer fixture prepared, synthetic category: "+category.slug+". Start generated-artifacts/employer-account/qa/server.cjs");
})().catch(e=>{console.error(e.message);process.exitCode=1});
