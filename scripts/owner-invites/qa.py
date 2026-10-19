"""Disposable integration fixture using real PHP authentication and transitions."""
from pathlib import Path
import os, json, subprocess, shutil
root=Path(__file__).resolve().parents[2]
subprocess.run(["python",str(root/"scripts/master-onboarding/sheet-qa.py")],check=True,stdout=subprocess.DEVNULL)
existing=root/"generated-artifacts/registration-sheet-qa"
env=json.loads((existing/"env.json").read_text())
public=Path(env["SHEET_QA_PUBLIC"])
mailer=public/"php/email-registration-mailer.php"
mailer.write_text(mailer.read_text()+"\nfunction emailRegistrationConfiguration():array {return ['enabled'=>true];}\n")
for name in ["registration.php","php/hu-ad-lifecycle.php","php/hu-owner-rules.php","php/hu-public-jobs.php"]:
    shutil.copyfile(root/"artifacts/szakmester/public"/name,public/name)
(public/"data").mkdir(exist_ok=True)
(public/"data/jobs-munkaborze.json").write_text(json.dumps([{
    "id":919191,"ownerAccountId":"c"*32,"title":"Próba – elvégzett javítás","description":"Private detailed job description",
    "approved":True,"approvedAt":"2020-01-01T00:00:00Z","expiresAt":"2020-02-01","deadline":"2020-02-01",
    "nationalVisibility":True,"category":"villanyszerelo","categoryLabel":"Villanyszerelő","city":"Budapest","county":"Budapest",
    "phone":"PRIVATE PHONE","email":"private@example.invalid","posterName":"PRIVATE NAME","images":[]
}],ensure_ascii=False))
seed=r"""<?php
$_SERVER['HTTP_HOST']='www.szakmester.hu';
require getenv('SHEET_QA_PUBLIC').'/php/master-registration-core.php';
foreach(['c'=>'megrendelo','d'=>'worker'] as $letter=>$role){
 workerAccountWithStore(static function(&$state)use($letter,$role){
  $id=str_repeat($letter,32);
  $state['accounts'][$id]=['id'=>$id,'role'=>$role,'country'=>'hu','originDomain'=>'szakmester.hu',
   'email'=>$role.'@example.invalid','username'=>'qa_'.$role,'firstName'=>'Disposable QA','verified'=>true,
   'passwordHash'=>password_hash('Sheet-QA-password-2026!',PASSWORD_DEFAULT),'sessionVersion'=>1,'createdAt'=>gmdate('c')];
  return [true,true];
 });
}
huOwnerInvitationRecord(['invite_email'=>'sheet@example.invalid','invite_role'=>'master','invite_channel'=>'owner-email'],'fixture-owner');
"""
(existing/"owner-seed.php").write_text(seed)
subprocess.run(["php",str(existing/"owner-seed.php")],env={**os.environ,**env},check=True)
router=(existing/"router.php").read_text()
insert=r"""
// The production Secure cookies are retained in production, but stripped only
// in this loopback-only HTTP harness so a browser can exercise real sessions.
header_register_callback(static function(){
 $cookies=array_values(array_filter(headers_list(),static fn($v)=>stripos($v,'Set-Cookie:')===0));
 header_remove('Set-Cookie');
 foreach($cookies as $cookie)header(preg_replace('/;\s*secure\b/i','',$cookie),false);
});
if(str_starts_with($path,'/szakmester/'))$path=substr($path,11);
if(in_array($path,['/registration.php','/php/email-registration-api.php','/php/hu-ad-lifecycle.php','/php/hu-public-jobs.php'],true)){
 if($path==='/registration.php')ob_start(static fn($html)=>str_replace('/js/hu-ad-controls.js','/szakmester/js/hu-ad-controls.js',$html));
 $_SERVER['SCRIPT_FILENAME']=$public.$path;
 require $public.$path;exit;
}
if($path==='/munkaborze'){
 require_once $public.'/php/hu-public-jobs.php';
 $rows=json_decode(file_get_contents($public.'/data/jobs-munkaborze.json'),true);
 $rows=huPublicJobProjection($rows,time(),false,null);
 echo '<!doctype html><meta charset="utf-8"><title>Disposable work board</title><main>';
 foreach($rows as $row){
  echo '<article data-job-id="'.(int)$row['id'].'"><h3>'.htmlspecialchars($row['title']).'</h3><p>'.htmlspecialchars($row['description']).'</p><a href="/php/hu-public-jobs.php?id='.(int)$row['id'].'">Részletek</a></article>';
 }
 echo '</main><script src="/szakmester/js/hu-ad-controls.js"></script>';exit;
}
"""
router=router.replace("if ($path==='/php/master-onboarding.php')",insert+"\nif ($path==='/php/master-onboarding.php')",1)
(existing/"owner-router.php").write_text(router)
print("Loopback fixture prepared; customer qa_megrendelo, worker qa_worker, master sheet_master; test-only password: Sheet-QA-password-2026!")
