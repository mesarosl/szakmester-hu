// Disposable, localhost-only test harness. Never publish this file or its seed route.
const fs=require("node:fs/promises"),path=require("node:path"),os=require("node:os"),{spawn}=require("node:child_process");
(async()=>{
 const root=await fs.mkdtemp(path.join(os.tmpdir(),"advertiser-details-test-")),pub=path.join(root,"public");
 await fs.mkdir(path.join(pub,"php"),{recursive:true});await fs.mkdir(path.join(root,"private-data","worker-account-data"),{recursive:true});
 const maps={"scripts/advertiser-details/api.php":"php/advertiser-details.php","scripts/advertiser-details/core.php":"php/advertiser-details-core.php","scripts/advertiser-details/page.php":"advertiser-details.php","scripts/advertiser-details/ui.js":"js/advertiser-details-v1.js","scripts/advertiser-details/ui.css":"css/advertiser-details-v1.css","scripts/advertiser-details/locales.json":"data/advertiser-details-locales.json","scripts/email-registration/context.php":"php/email-registration-context.php","artifacts/szakmester/public/php/email-account-primitives.php":"php/email-account-primitives.php","scripts/email-registration/page.css":"css/email-registration.css"};
 Object.assign(maps,{"scripts/advertiser-details/public.php":"php/advertiser-details-public.php","artifacts/szakmester/public/php/master-registration-core.php":"php/master-registration-core.php","artifacts/szakmester/public/php/master-onboarding-core.php":"php/master-onboarding-core.php","artifacts/szakmester/public/php/worker-account-core.php":"php/worker-account-core.php"});
 for(const [from,to]of Object.entries(maps)){await fs.mkdir(path.dirname(path.join(pub,to)),{recursive:true});await fs.copyFile(from,path.join(pub,to));}
 const router=`<?php
$_SERVER['HTTPS']='on';
$country=strtolower($_GET['country'] ?? 'hu');
$hosts=['hu'=>'www.szakmester.hu','de'=>'www.fachmeister.eu','at'=>'www.fachmeister.eu','ro'=>'www.masterbun.ro','pl'=>'www.dobrymistrz.pl','nl'=>'www.werkbijons.eu','hr'=>'www.mojmajstor.eu','sr'=>'www.mojmajstor.eu','rs'=>'www.mojmajstor.eu','si'=>'www.mojmajstor.eu','ba'=>'www.mojmajstor.eu','me'=>'www.mojmajstor.eu','mk'=>'www.mojmajstor.eu'];
$_SERVER['HTTP_HOST']=$hosts[$country] ?? 'www.szakmester.hu';
// Test transport maps loopback HTTP to the canonical HTTPS site's request context.
if(isset($_SERVER['HTTP_ORIGIN'])&&preg_match('~^http://(?:localhost|127\\\\.0\\\\.0\\\\.1):8766$~',$_SERVER['HTTP_ORIGIN']))$_SERVER['HTTP_ORIGIN']='https://'.$_SERVER['HTTP_HOST'];
$route=parse_url($_SERVER['REQUEST_URI'],PHP_URL_PATH);
if($route==='/approve-test-master'){
 require_once __DIR__.'/public/php/email-account-primitives.php';
 require_once __DIR__.'/public/php/advertiser-details-core.php';
 $id=substr(hash('sha256',$country.':master'),0,32);$details=advertiserDetailsForOwner($id);advertiserDetailsReady($details);
 $file=workerAccountStorageDirectory().'/master-registration.json';
 $state=is_file($file)?json_decode(file_get_contents($file),true):['version'=>1,'applications'=>[]];
 $state+=['giftUsed'=>[],'sequences'=>[],'outbox'=>[]];
 $state['applications'][strtoupper($country).':'.$id]=['status'=>'approved','approvedAt'=>gmdate('c'),'package'=>['startsAt'=>'2020-01-01','endsAt'=>'2099-01-01'],'draft'=>['listings'=>[['country'=>strtoupper($country),'displayName'=>'Must not use registration identity']],'advertiserDetails'=>$details]];
 file_put_contents($file,json_encode($state));chmod($file,0600);
 header('Content-Type: application/json');echo json_encode(['id'=>$id]);exit;
}
if($route==='/seed'){
 require_once __DIR__.'/public/php/email-account-primitives.php';
 $role=$_GET['role'] ?? 'worker';if(!in_array($role,['worker','master'],true)){http_response_code(400);exit;}
 $id=substr(hash('sha256',$country.':'.$role),0,32);
 workerAccountWithStore(static function(&$state)use($id,$role,$country){foreach($state['accounts'] as $a)if($a['id']===$id)return[true,false];$state['accounts'][]=['id'=>$id,'role'=>$role,'country'=>$country,'originDomain'=>preg_replace('/^www\\\\./','',$_SERVER['HTTP_HOST']),'email'=>$role.'-'.$country.'@example.invalid','verified'=>true,'sessionVersion'=>1,'firstName'=>'Teszt','lastName'=>'Fiók','username'=>'teszt'];return[true,true];});
 if(!workerAccountStartSession()){http_response_code(503);echo 'Session failed';exit;}
 $_SESSION['worker_account_id']=$id;$_SESSION['worker_session_version']=1;
 header('Location: /advertiser-details.php?country='.urlencode($country).'&role='.urlencode($role).(!empty($_GET['script'])?'&script='.urlencode($_GET['script']):''));exit;
}
if($route==='/logout'){require_once __DIR__.'/public/php/email-account-primitives.php';workerAccountStartSession();workerAccountEndSession();header('Location: /advertiser-details.php?country='.$country.'&role=worker');exit;}
return false;
`;
 await fs.writeFile(path.join(root,"router.php"),router);
 console.log("Disposable advertiser details API fixture: http://localhost:8766/seed?country=hu&role=worker");
 const child=spawn("php",["-S","127.0.0.1:8766","-t",pub,path.join(root,"router.php")],{stdio:"inherit"});
 for(const signal of ["SIGTERM","SIGINT"])process.on(signal,()=>child.kill(signal));
 child.on("exit",code=>process.exit(code||0));
})().catch(e=>{console.error(e.message);process.exitCode=1});
