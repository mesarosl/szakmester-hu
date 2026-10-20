"use strict";
const fs=require("node:fs/promises"),path=require("node:path"),{execFileSync}=require("node:child_process");
(async()=>{
 const dir=await fs.mkdtemp("/tmp/hu-job-qa-"),pub=dir+"/public";
 for(const p of ["php","js","css","data","admin-data"])await fs.mkdir(pub+"/"+p,{recursive:true});
 await fs.cp("artifacts/szakmester/public/php",pub+"/php",{recursive:true});
 for(const file of ["categories.json","hu-master-trial-settlements.json","subcategories.json"]){
  try{await fs.copyFile("artifacts/szakmester/public/data/"+file,pub+"/data/"+file);}catch(e){if(e.code!=="ENOENT")throw e;}
 }
 for(const file of ["hu-job-intake.js","hu-job-board-map.js","hu-job-board-ui.js","map-finder.js"])await fs.copyFile("artifacts/szakmester/public/js/"+file,pub+"/js/"+file);
 for(const file of ["email-registration.css","hu-job-intake.css","hu-job-board-ui.css"])await fs.copyFile("artifacts/szakmester/public/css/"+file,pub+"/css/"+file);
 await fs.copyFile("artifacts/szakmester/public/munka-feladas.php",pub+"/munka-feladas.php");
 await fs.writeFile(pub+"/php/email-registration-mailer.php","<?php function emailRegistrationSend(array $c,string $to,string $subject,string $body):bool { return true; }\n");
 const cats=JSON.parse(await fs.readFile(pub+"/data/categories.json","utf8")),cat=cats.find(c=>c.isActive!==false);
 const now=Date.now(),job={id:901,title:"QA – Aba friss munkafeladat",description:"Kizárólag elkülönített tesztmunka, részletes feladatleírás.",category:cat.slug,categoryLabel:cat.name,
  city:"Aba",county:"Fejér",approved:true,approvedAt:new Date(now-3600000).toISOString(),createdAt:new Date(now-3600000).toISOString(),
  startDate:"2027-01-20",deadline:"2027-01-21",startTime:"09:00",deadlineTime:"17:00",ownerAccountId:"qa-owner",nationalVisibility:false,
  posterName:"QA feladó",phone:"+36301234567",email:"owner@example.test",images:[],budgetHuf:125000,budgetMode:"fixed",publicContacts:["phone"],contactPublicationConsent:true,priorityHours:24,allowMessages:true};
 await fs.writeFile(pub+"/data/jobs-munkaborze.json",JSON.stringify([job,
  {...job,id:902,title:"QA – országos munka",county:"Pest",city:"Érd",nationalVisibility:true,approvedAt:new Date(now-90000000).toISOString(),budgetHuf:null,budgetMode:"offers"},
  {...job,id:903,title:"QA – 48 óra, még védett",priorityHours:48,nationalVisibility:true,approvedAt:new Date(now-30*3600000).toISOString()},
  {...job,id:904,title:"QA – 48 óra, már feloldott",priorityHours:48,nationalVisibility:true,approvedAt:new Date(now-49*3600000).toISOString()},
  {...job,id:905,title:"QA – üzenetek nélkül",allowMessages:false,nationalVisibility:true,approvedAt:new Date(now-90000000).toISOString()}]));
 await fs.mkdir(dir+"/private",{mode:0o700});
 const accounts=["owner","master","worker"].map(role=>({id:"qa-"+role,role:role==="owner"?"megrendelo":role,email:role+"@example.test",verified:true,sessionVersion:1,country:"hu",originDomain:"szakmester.hu",firstName:"QA",lastName:role,phone:"+36301234567",county:"Fejér",city:"Aba"}));
 await fs.writeFile(dir+"/private/worker-accounts.json",JSON.stringify({version:1,accounts,rateLimits:[]}),{mode:0o600});
 const option=`<option value="${cat.slug}">${cat.name}</option>`;
 const html=`<!doctype html><html lang="hu"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="/css/hu-job-intake.css"><title>Elkülönített Munkabörze-ellenőrzés</title></head><body>
 <main class="job-search"><header class="job-search__hero" data-review-section="4.27"><h1>Munkabörze</h1></header><section class="job-search__form"><select id="job-category"><option value="">Minden kategória</option>${option}</select><select id="job-subcategory"><option value="">Minden alkategória</option></select><select id="job-county"><option value="">Minden megye</option><option>Fejér</option><option>Pest</option></select><input id="job-city" aria-label="Település"><select id="job-order"><option value="newest">Legújabb</option><option value="oldest">Legrégebbi</option></select></section><section class="job-search__availability"></section></main>
 <script src="/js/hu-job-board-map.js"></script><script src="/js/hu-job-board-ui.js"></script></body></html>`;
 await fs.writeFile(pub+"/index.html",html);
 const router=`<?php
 $_SERVER['HTTP_HOST']='www.szakmester.hu';$_SERVER['HTTPS']='on';
 if(isset($_SERVER['HTTP_ORIGIN']))$_SERVER['HTTP_ORIGIN']='https://www.szakmester.hu';
 putenv('WORKER_ACCOUNT_PRIVATE_DATA_DIR=${dir}/private');
 $path=parse_url($_SERVER['REQUEST_URI'],PHP_URL_PATH);
 if($path==='/__qa/session'){
  require '${pub}/php/worker-account-core.php';$role=$_GET['role']??'owner';
  if(!in_array($role,['owner','master','worker'],true)){http_response_code(400);exit;}
  workerAccountStartSession();workerAccountRotateSession('qa-'.$role,1);header('Content-Type: application/json');echo json_encode(['ok'=>true,'role'=>$role]);exit;
 }
 if($path==='/__qa/pending'){
  header('Content-Type: application/json');$p='${pub}/admin-data/pending-job.json';echo is_file($p)?file_get_contents($p):'[]';exit;
 }
 if($path==='/__qa/logout'){require '${pub}/php/worker-account-core.php';workerAccountEndSession();echo 'Logged out';exit;}
 if($path==='/php/submit.php'){
  require '${pub}/php/hu-live-launch.php';$a=huLiveLaunchJobAuthorize();$input=json_decode(file_get_contents('php://input'),true);
  try{$data=huLiveLaunchJobInput($input,$a,json_decode(file_get_contents('${pub}/data/categories.json'),true));$data['status']='pending';
   file_put_contents('${pub}/admin-data/pending-job.json',json_encode([$data]));header('Content-Type: application/json');echo '{"ok":true}';
  }catch(Throwable $e){http_response_code(422);header('Content-Type: application/json');echo json_encode(['error'=>$e->getMessage()]);}exit;
 }
 if($path==='/php/subcategories.php'){header('Content-Type: application/json');echo '[]';exit;}
 if(str_starts_with($path,'/php/')){require '${pub}'.$path;exit;}
 if($path==='/munka-feladas.php'){require '${pub}/munka-feladas.php';exit;}
 if($path==='/'||$path==='/index.html'){readfile('${pub}/index.html');exit;}return false;
 `;
 await fs.writeFile(dir+"/router.php",router);
 await fs.writeFile("/tmp/hu-job-qa-location",dir,{mode:0o600});
 console.log("Prepared isolated fixture: "+dir);
 console.log("Start: php -S 127.0.0.1:9690 -t "+pub+" "+dir+"/router.php");
})();
