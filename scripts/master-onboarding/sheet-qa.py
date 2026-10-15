"""Build a disposable local fixture. This directory must never be released."""
from pathlib import Path
import shutil, subprocess, json, re, tempfile
root=Path(__file__).resolve().parents[2]
target=root/"generated-artifacts/registration-sheet-qa"
public=target/"public"
private=Path(tempfile.mkdtemp(prefix="master-sheet-browser-"))
private.mkdir(parents=True,exist_ok=True)
for part in ["php","services","admin"]:
    for source in (root/"artifacts/szakmester/public"/part).rglob("*.php"):
        if any("private" in p.lower() for p in source.parts) or "config" in source.name.lower(): continue
        relative=source.relative_to(root/"artifacts/szakmester/public")
        destination=public/relative
        destination.parent.mkdir(parents=True,exist_ok=True)
        shutil.copyfile(source,destination)
# SMTP is replaced only in the generated fixture, never in application source.
(public/"php/email-registration-mailer.php").write_text("""<?php
function emailRegistrationSend(array $context,string $recipient,string $subject,string $body):bool {
  file_put_contents(getenv('SHEET_QA_MAIL'),json_encode(['to'=>$recipient,'body'=>$body])."\\n",FILE_APPEND|LOCK_EX);
  return true;
}
""")
fixture_source=(root/"scripts/master-onboarding/sheet-policy-tests.php").read_text()
draft=fixture_source[fixture_source.index("$draft=["):fixture_source.index("$invalid=$draft;")]
draft=draft[:draft.index("masterFormValidate($draft,true);")]
seed="""<?php
$_SERVER['HTTP_HOST']='www.szakmester.hu';
require getenv('SHEET_QA_PUBLIC').'/php/master-sheet-admin.php';
"""+draft+"""
$owner=str_repeat('a',32);
workerAccountWithStore(static function(&$state)use($owner) {
  $state['accounts'][$owner]=['id'=>$owner,'role'=>'master','country'=>'hu','originDomain'=>'szakmester.hu',
    'email'=>'sheet@example.invalid','username'=>'sheet_master','firstName'=>'Sheet QA','verified'=>true,
    'passwordHash'=>password_hash('Sheet-QA-password-2026!',PASSWORD_DEFAULT),'sessionVersion'=>1,'createdAt'=>gmdate('c')];
  return [true,true];
});
masterOnboardingWithDraft($owner,static function(&$state)use($draft){$state['draft']=$draft;return [true,true];});
$row=registrationSubmit(['id'=>$owner,'email'=>'sheet@example.invalid'],$draft,'HU');
registrationReview($row['id'],'approve-gift',[],'disposable-fixture');
echo "Disposable registration fixture created.\\n";
"""
(target/"seed.php").write_text(seed)
router=(root/"scripts/registration/qa-router.php").read_text()
router=re.sub(r"\$public=realpath\([^;]+;", "$public=getenv('SHEET_QA_PUBLIC');",router,count=1)
marker="$file=realpath($public.$path);"
router=router.replace(marker,"""if ($path==='/php/master-specialties.php') {
 header('Content-Type: application/json');echo json_encode(['categories'=>[['id'=>1,'name'=>'Villanyszerelő','slug'=>'villanyszerelo']]]);exit;
}
if ($path==='/js/master-ad-preview.js') {
 header('Content-Type: application/javascript');readfile(getenv('SHEET_QA_ROOT').'/scripts/hu-public-repair/ad-detail.js');exit;
}
if ($path==='/php/advertiser-details.php') {require $public.$path;exit;}
if ($path==='/php/hu-public-masters.php') {require $public.$path;exit;}
$static=getenv('SHEET_QA_ROOT').'/artifacts/szakmester/public'.$path;
if(is_file($static)&&preg_match('/\\.(js|css|json|webp|png|woff2)$/D',$static)){
 header('Content-Type: '.match(pathinfo($static,PATHINFO_EXTENSION)){'js'=>'application/javascript','css'=>'text/css','json'=>'application/json','webp'=>'image/webp','png'=>'image/png',default=>'font/woff2'});
 readfile($static);exit;
}
"""+marker)
(target/"router.php").write_text(router)
env={**__import__("os").environ,"WORKER_ACCOUNT_TEST_STORAGE_DIR":str(private),
     "WORKER_ACCOUNT_PRIVATE_DATA_DIR":str(private),"SHEET_QA_PUBLIC":str(public),
     "SHEET_QA_MAIL":str(target/"mail.jsonl"),"SHEET_QA_ROOT":str(root)}
subprocess.run(["php",str(target/"seed.php")],env=env,check=True)
(target/"env.json").write_text(json.dumps({k:env[k] for k in ["WORKER_ACCOUNT_TEST_STORAGE_DIR","WORKER_ACCOUNT_PRIVATE_DATA_DIR","SHEET_QA_PUBLIC","SHEET_QA_MAIL","SHEET_QA_ROOT"]}))
