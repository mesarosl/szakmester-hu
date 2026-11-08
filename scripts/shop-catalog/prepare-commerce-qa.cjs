"use strict";
const fs=require("node:fs/promises"),path=require("node:path");
(async()=>{
 const root=await fs.mkdtemp("/tmp/hu-commerce-qa-"),pub=root+"/public",source="artifacts/szakmester/public";
 await fs.mkdir(pub,{recursive:true});
 for(const name of ["php","services","js","css","premium-shop","master"])await fs.cp(source+"/"+name,pub+"/"+name,{recursive:true});
 // Loopia installs the canonical class, not the monorepo-only include shim.
 await fs.copyFile("services/ImageOptimizer.php",pub+"/php/services/ImageOptimizer.php");
 await fs.mkdir(pub+"/admin-data",{recursive:true});
 const dir=root+"/private/accounts",suite=root+"/private/master-suite-data";
 await fs.mkdir(dir,{recursive:true,mode:0o700});await fs.mkdir(suite,{mode:0o700});
 const seller=id=>({id,role:"master",email:id+"@example.test",verified:true,sessionVersion:1,country:"hu",originDomain:"szakmester.hu",firstName:"QA",lastName:id});
 const accounts=[{...seller("seller1"),phone:"+36301234567",city:"Budapest",zip:"1111",address:"Mester utca 12."},seller("seller2"),{...seller("buyer"),role:"megrendelo",phone:"+36301234567",city:"Budapest",zip:"2222",address:"Vásárló utca 5."},seller("stranger")];
 await fs.writeFile(dir+"/worker-accounts.json",JSON.stringify({version:1,accounts,rateLimits:[]}),{mode:0o600});
 await fs.writeFile(pub+"/admin-data/approved-masters.json",JSON.stringify(accounts.filter(a=>a.role==="master").map(a=>({ownerAccountId:a.id,approved:true,countryCode:"HU"}))));
 const base={title:"QA munkaruha",description:"Elkülönített teszttermék, soha nem kerül az éles oldalra.",trade_type:"sale",price:10000,published:true,available:true,images:[],
  publicName:"QA eladó",publicPhone:"+36301234567",commerceVersion:1,stock:5,shippingFee:900,previousPrice:12000,rentalUnit:"day",
  model:"QA típus",dimensions:"QA méret",warranty:"QA jótállás",carrier:"QA szállító",arrival:"3 munkanap",videoUrl:""};
 const crypto=require("node:crypto"),variant=(size,color,stock)=>({id:crypto.createHash("sha256").update(size.toLowerCase()+"\0"+color.toLowerCase()).digest("hex").slice(0,24),size,color,stock});
 const products={
  ["a".repeat(32)]:{...base,id:"a".repeat(32),ownerId:"seller1",variants:[variant("M","fekete",3),variant("L","piros",2)]},
  ["b".repeat(32)]:{...base,id:"b".repeat(32),ownerId:"seller2",title:"QA munkacipő",price:2000,variants:[]},
  ["c".repeat(32)]:{...base,id:"c".repeat(32),ownerId:"seller1",title:"QA bérelhető fúrógép",price:1500,trade_type:"rental",stock:1,shippingFee:0,rentalUnit:"hour",variants:[]}
 };
 await fs.writeFile(suite+"/suite.json",JSON.stringify({version:1,brigades:[],invitations:[],products,sellerGrants:{seller1:{enabled:true,saleLimit:50,rentalLimit:2},seller2:{enabled:true,saleLimit:100,rentalLimit:0}},marketOrders:{},marketRequests:{}}),{mode:0o600});
 await fs.writeFile(pub+"/php/email-registration-mailer.php",`<?php function emailRegistrationSend(array $c,string $to,string $subject,string $body):bool {file_put_contents('${root}/mail.jsonl',json_encode(compact('to','subject','body'))."\\n",FILE_APPEND);return !is_file('${root}/mail-fail');}`);
 const router=`<?php
 $_SERVER['HTTP_HOST']='www.szakmester.hu';$_SERVER['HTTPS']='on';
 if(isset($_SERVER['HTTP_ORIGIN']))$_SERVER['HTTP_ORIGIN']='https://www.szakmester.hu';
 putenv('WORKER_ACCOUNT_PRIVATE_DATA_DIR=${dir}');
 $path=parse_url($_SERVER['REQUEST_URI'],PHP_URL_PATH);
 if($path==='/__qa/login'){$role=$_GET['role']??'';if(!in_array($role,['buyer','seller1','seller2','stranger','admin'],true)){http_response_code(400);exit;}
 setcookie('qa_role',$role,['path'=>'/','httponly'=>true,'samesite'=>'Lax']);echo 'QA role selected';exit;}
 $role=$_COOKIE['qa_role']??'';
 if(in_array($role,['buyer','seller1','seller2','stranger'],true)){
  require '${pub}/php/worker-account-core.php';
  session_id(substr(hash('sha256','isolated-commerce-'.$role),0,32));workerAccountStartSession();
  $_SESSION['worker_account_id']=$role;$_SESSION['worker_session_version']=1;$_SESSION['worker_csrf']=hash('sha256','isolated-csrf-'.$role);
 }
 if($path==='/admin/') {function isAdmin():bool{return ($_COOKIE['qa_role']??'')==='admin';}function adminToken():string{return hash('sha256','fixture-admin');}
  if(!isAdmin()){http_response_code(403);exit;}echo '<!doctype html><html lang="hu"><meta charset="utf-8"><title>Elkülönített adminpróba</title>';
  require '${pub}/services/online-market/seller-grants.php';exit;}
 if($path==='/php/master-suite.php'&&($_GET['action']??'')==='categories'){header('Content-Type: application/json');echo json_encode(['ok'=>true,'categories'=>[['seed_key'=>'SHOP210_001','name'=>'QA kategória','main_block'=>'QA','transaction_type'=>$_GET['transaction_type']??'SALE']]]);exit;}
 if($path==='/'||$path==='/premium-shop/'||$path==='/premium-shop/index.php'){
  require '${pub}/php/sos-core.php';sosContext();$suiteBase='';
  require '${pub}/php/master-suite-market-view.php';exit;}
 if(str_ends_with($path,'.php')&&is_file('${pub}'.$path)){require '${pub}'.$path;exit;}
 return false;
 `;
 await fs.writeFile(root+"/router.php",router);
 await fs.writeFile("/tmp/hu-commerce-qa-location",root,{mode:0o600});
 console.log("Prepared isolated commerce fixture "+root);
})();
