<?php
declare(strict_types=1);
$temp=sys_get_temp_dir().'/master-sheet-policy-'.bin2hex(random_bytes(8));
mkdir($temp,0700);
putenv('WORKER_ACCOUNT_TEST_STORAGE_DIR='.$temp);
$_SERVER['HTTP_HOST']='www.szakmester.hu';
define('MASTER_ONBOARDING_NO_MEDIA_BOOTSTRAP',true);
function imageUploadNameMasterMedia(array &$state,string $directory): void {}
require __DIR__.'/../../artifacts/szakmester/public/php/master-sheet-admin.php';
function verify(bool $value,string $message):void {if(!$value)throw new RuntimeException($message);echo "PASS ".$message."\n";}
function refuses(callable $test,string $message):void {try{$test();}catch(InvalidArgumentException){verify(true,$message);return;}throw new RuntimeException($message);}
$draft=['version'=>1,'formVersion'=>2,'plan'=>'profi',
    'business'=>['companyName'=>'Privát próbacég','address'=>'Belső utca 1','zip'=>'1111','city'=>'Budapest','county'=>'Budapest',
        'taxNumber'=>'12345678-1-12','registeredAddress'=>'Belső utca 1','officialPhone'=>'+36123456789','phones'=>[],
        'email'=>'private@example.invalid','billingEmail'=>'billing@example.invalid','contactName'=>'Teszt kapcsolattartó',
        'contactEmail'=>'contact@example.invalid','contactPhone'=>'+36123456789','truthConfirmed'=>true],
    'listings'=>[['country'=>'HU','displayName'=>'Nyilvános próba','street'=>'Külső utca','houseNumber'=>'2','zip'=>'1111','city'=>'Budapest',
        'categorySlugs'=>['villanyszerelo'],'subcategories'=>[],'shortBio'=>'Valós vállalkozás bemutatkozása.','longBio'=>'',
        'phones'=>['+36201234567'],'publicEmail'=>'ad@example.invalid','messageEmail'=>'inquiry@example.invalid',
        'whatsapp'=>'+36201234567','visibility'=>['phone'=>false,'email'=>false,'whatsapp'=>false,'viber'=>false,'googleReviews'=>false],
        'openingHours'=>[['day'=>0,'closed'=>false,'from'=>'08:00','to'=>'16:00']],
        'socials'=>['facebook'=>'https://facebook.com/test','twitter'=>'https://x.com/test'],'mediaIds'=>[],
        'sos'=>['enabled'=>true,'email'=>'sos@example.invalid','visibility'=>['email'=>false]],'videos'=>['enabled'=>false,'urls'=>[]]]],
    'terms'=>['accepted'=>true,'version'=>MASTER_REGISTRATION_TERMS],'video'=>[],'advertiserDetails'=>advertiserDetailsEmpty()];
$draft=masterOnboardingValidateDraft($draft);
masterFormValidate($draft,true);verify(true,'full v2 private and public sheet validates separately');
$invalid=$draft;$invalid['business']['truthConfirmed']=false;
refuses(fn()=>masterFormValidate($invalid,true),'truth confirmation is required on submission');
$invalid=$draft;$invalid['plan']='minimalista';
refuses(fn()=>masterOnboardingValidateDraft($invalid),'social limits are server enforced');
$hidden=masterFormPublicListing($draft['listings'][0]);
verify($hidden['phones']===[]&&$hidden['publicEmail']===''&&$hidden['whatsapp']===''&&$hidden['sos']['email']===''&&!isset($hidden['messageEmail']),'NO decisions redact public JSON, including private SOS recipient');
$map=['lat'=>'47.50','lng'=>'19.04','baseLat'=>'47.50','baseLng'=>'19.04'];
$map['proof']=masterFormMapProof($draft['listings'][0],$map);
$mapped=$draft;$mapped['listings'][0]['map']=$map;
masterFormValidate($mapped,true);
$mapped['listings'][0]['map']['lat']='48.00';
refuses(fn()=>masterFormValidate($mapped,true),'map correction outside 2km is rejected');
$mapped['listings'][0]['map']=$map;$mapped['listings'][0]['map']['proof']=str_repeat('0',64);
refuses(fn()=>masterFormValidate($mapped,true),'map base requires server-signed address proof');
$account=['id'=>str_repeat('a',32),'email'=>'login@example.invalid'];
$submitted=registrationSubmit($account,$draft,'HU');
verify($submitted['status']==='pending','submission does not publish');
$approved=registrationReview($submitted['id'],'approve-gift',[],'unit-test');
verify($approved['status']==='approved'&&str_starts_with($approved['registrationNumber'],'szakmester.hu-'),'approval creates website/year/month/day unique identifier');
$changed=$draft;$changed['listings'][0]['displayName']='Új ellenőrizendő név';
$pending=registrationSubmit($account,$changed,'HU');
verify($pending['reviewPending']===true&&$pending['draft']['listings'][0]['displayName']==='Nyilvános próba','owner edit preserves previously approved public snapshot');
$detail=registrationAdminDetail($pending);
verify(hash_equals($detail['editVersion'],registrationEditVersion($pending)),'admin revision matches stored row even with pending changes');
$accepted=registrationReview($pending['id'],'approve-changes',[],'unit-test');
verify($accepted['draft']['listings'][0]['displayName']==='Új ellenőrizendő név'&&!$accepted['reviewPending'],'new version only goes public after admin acceptance');
$version=registrationEditVersion($accepted);
$paid=masterSheetAdminAction($accepted['id'],'mark-payment',['payment'=>'paid','edit_version'=>$version],'unit-test');
verify($paid['paymentStatus']==='paid','payment marking persists independently of invoicing');
refuses(fn()=>masterSheetAdminAction($accepted['id'],'extend-months',['months'=>'2','edit_version'=>$version],'unit-test'),'stale admin updates are rejected');
$extended=masterSheetAdminAction($accepted['id'],'extend-months',['months'=>'2','edit_version'=>registrationEditVersion($paid)],'unit-test');
verify($extended['package']['endsAt']>$paid['package']['endsAt'],'calendar-month extension persists');
verify(masterSheetAddMonths('2026-01-31',1)==='2026-02-28','month-end extension is clamped correctly');
$preview=masterSheetPreview($extended);
verify($preview[0]['email']===''&&$preview[0]['phones']===[]&&!str_contains(json_encode($preview),'private@example'),'same-renderer preview does not mix private company contacts into ad');
$files=new RecursiveIteratorIterator(new RecursiveDirectoryIterator($temp,FilesystemIterator::SKIP_DOTS),RecursiveIteratorIterator::CHILD_FIRST);
foreach($files as $file) $file->isDir()?rmdir($file->getPathname()):unlink($file->getPathname());
rmdir($temp);
