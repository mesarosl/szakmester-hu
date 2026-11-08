<?php
declare(strict_types=1);
// Synthetic accounts and files only. Does not access the Loopia filesystem.
$temp=sys_get_temp_dir().'/registration-audit-'.bin2hex(random_bytes(8));
mkdir($temp,0700);
putenv('WORKER_ACCOUNT_TEST_STORAGE_DIR='.$temp);
$_SERVER['HTTP_HOST']='www.szakmester.hu';
define('MASTER_ONBOARDING_NO_MEDIA_BOOTSTRAP',true);
define('HU_PUBLIC_MASTERS_LIBRARY_ONLY',true);
function imageUploadNameMasterMedia(array &$state,string $directory):void {}
require __DIR__.'/../../artifacts/szakmester/public/php/master-sheet-admin.php';
require __DIR__.'/../../artifacts/szakmester/public/php/profile-read-guard.php';
require __DIR__.'/../../artifacts/szakmester/public/php/public-member-registrations.php';
require __DIR__.'/../../artifacts/szakmester/public/php/hu-public-masters.php';
$checks=[];
function auditCheck(string $name,bool $passed,array $evidence=[]):void {
    global $checks;
    $checks[]=compact('name','passed','evidence');
    echo ($passed?'PASS ':'FAIL ').$name."\n";
}
function auditLogoEndpoint(string $adId,string $mediaId):int {
    $endpoint=realpath(__DIR__.'/../../artifacts/szakmester/public/php/hu-master-media.php');
    $code='$_SERVER["HTTP_HOST"]="www.szakmester.hu";$_SERVER["REQUEST_METHOD"]="GET";'
        .'$_GET='.var_export(['adId'=>'master:'.$adId,'mediaId'=>$mediaId],true).';http_response_code(200);ob_start();'
        .'register_shutdown_function(static function(){ob_end_clean();echo json_encode(["status"=>http_response_code()]);});'
        .'require '.var_export($endpoint,true).';';
    $process=proc_open([PHP_BINARY,'-r',$code],[1=>['pipe','w'],2=>['pipe','w']],$pipes);
    if(!is_resource($process))throw new RuntimeException('Media endpoint test could not start.');
    $output=stream_get_contents($pipes[1]);$errors=stream_get_contents($pipes[2]);
    fclose($pipes[1]);fclose($pipes[2]);
    if(proc_close($process)!==0||$errors!=='')throw new RuntimeException('Media endpoint test failed: '.$errors);
    return (int)(json_decode($output,true,512,JSON_THROW_ON_ERROR)['status']??0);
}
$owner=str_repeat('b',32);
$draft=['version'=>1,'formVersion'=>2,'plan'=>'profi',
 'business'=>['companyName'=>'Belső Audit Cég','address'=>'Privát cím 1','zip'=>'1111','city'=>'Budapest','county'=>'Budapest',
 'taxNumber'=>'12345678-1-12','registeredAddress'=>'Privát cím 1','officialPhone'=>'+36123456789','phones'=>[],
 'email'=>'private@example.invalid','billingEmail'=>'billing@example.invalid','contactName'=>'Privát kapcsolattartó',
 'contactEmail'=>'contact@example.invalid','contactPhone'=>'+36123456789','truthConfirmed'=>true,'logoPublicConsent'=>false],
 'listings'=>[['country'=>'HU','displayName'=>'Nyilvános Audit Cég','street'=>'Nyilvános utca','houseNumber'=>'2','zip'=>'1111','city'=>'Budapest','county'=>'Budapest',
 'categorySlugs'=>['villanyszerelo-szakemberek','asztalos'],
 'subcategories'=>[['parentSlug'=>'villanyszerelo-szakemberek','slug'=>'lakas-villanyszereles-es-vezetekcsere']],
 'shortBio'=>'Kiválasztott villanyszerelési munkák auditja.','longBio'=>'Nem vállalt kaputelefon-szerelés nélkül.',
 'phones'=>['+36201234567'],'publicEmail'=>'public@example.invalid','messageEmail'=>'inquiry@example.invalid',
 'visibility'=>['phone'=>false,'email'=>true,'whatsapp'=>false,'viber'=>false,'googleReviews'=>false],
 'socials'=>[],'openingHours'=>[],'mediaIds'=>[],'sos'=>['enabled'=>false],'videos'=>['enabled'=>false,'urls'=>[]]]],
 'terms'=>['accepted'=>true,'version'=>MASTER_REGISTRATION_TERMS],'video'=>[],'advertiserDetails'=>advertiserDetailsEmpty()];
try {
 $draft=masterOnboardingValidateDraft($draft);
 $mediaId=str_repeat('c',32);
 $dir=masterOnboardingDirectory($owner);
 copy(__DIR__.'/../../artifacts/szakmester/public/favicon-32.png',$dir.'/logo.png');
 masterOnboardingWithDraft($owner,static function(array &$state)use($draft,$mediaId):array{
  $state['draft']=$draft;
  $state['media']=[['id'=>$mediaId,'kind'=>'logo','file'=>'logo.png','mime'=>'image/png']];
  return [true,true];
 });
 auditCheck('Private draft is not public',pmp_registered_masters('HU')===[]);
 $row=registrationSubmit(['id'=>$owner,'email'=>'login@example.invalid'],$draft,'HU');
 auditCheck('Pending application is not public',pmp_registered_masters('HU')===[]);
 $approved=registrationReview($row['id'],'approve-gift',[],'isolated-audit');
 $raw=pmp_registered_masters('HU');
 auditCheck('Approved active application becomes public',count($raw)===1);
 $visitor=huPublicMasterRows($raw,[]);
 auditCheck('Both selected categories survive approved raw projection',($raw[0]['categorySlugs']??[])===$draft['listings'][0]['categorySlugs']);
 auditCheck('Both selected categories survive visitor projection',array_column($visitor[0]['categories']??[],'slug')===$draft['listings'][0]['categorySlugs'],
  ['rawCount'=>count($raw[0]['categorySlugs']??[]),'visitorCount'=>count($visitor[0]['categories']??[])]);
 $publicChildren=array_map(static fn(array $item):array=>['parentSlug'=>$item['parentSlug']??'','slug'=>$item['slug']??''],$visitor[0]['subcategories']??[]);
 auditCheck('Chosen subcategory survives public projection',$publicChildren===$draft['listings'][0]['subcategories']);
 $public=json_encode($visitor,JSON_THROW_ON_ERROR);
 $leaks=[];
 foreach(['private@example.invalid','billing@example.invalid','login@example.invalid','inquiry@example.invalid','Privát cím','12345678-1-12']as$private)
  if(str_contains($public,$private))$leaks[]=$private;
 auditCheck('Private business/account/inquiry fields excluded',!$leaks,['leakCount'=>count($leaks)]);
 auditCheck('Logo remains private without explicit consent',empty($raw[0]['imageUrl']),['publicLogoPresent'=>!empty($raw[0]['imageUrl'])]);
 $publicId=registrationPublicId($approved);
 auditCheck('Actual media endpoint denies unconsented logo',auditLogoEndpoint($publicId,$mediaId)===404);
 masterOnboardingWithDraft($owner,static function(array &$state):array{$state['draft']['business']['logoPublicConsent']=true;return [true,true];});
 auditCheck('New unapproved consent does not publish logo',empty(pmp_registered_masters('HU')[0]['imageUrl']));
 registrationWithStore(static function(array &$state)use($row,$mediaId):array{
  $state['applications'][$row['id']]['draft']['business']['logoPublicConsent']=true;
  // Even a legacy/crafted gallery selection cannot bypass logo permissions.
  $state['applications'][$row['id']]['draft']['listings'][0]['mediaIds']=[$mediaId];
  return [true,true];
 });
 auditCheck('Approved and current consent permit logo',!empty(pmp_registered_masters('HU')[0]['imageUrl']));
 auditCheck('Actual media endpoint serves consented logo',auditLogoEndpoint($publicId,$mediaId)===200);
 masterOnboardingWithDraft($owner,static function(array &$state):array{$state['draft']['business']['logoPublicConsent']=false;return [true,true];});
 $revoked=pmp_registered_masters('HU')[0];
 auditCheck('Saved withdrawal immediately hides approved logo',empty($revoked['imageUrl']));
 auditCheck('Private logo cannot fall through to gallery',empty($revoked['gallery']));
 auditCheck('Actual media endpoint denies previously public logo after withdrawal',auditLogoEndpoint($publicId,$mediaId)===404);
 masterOnboardingWithDraft($owner,static function(array &$state):array{unset($state['draft']['business']['logoPublicConsent']);return [true,true];});
 auditCheck('Missing current consent fails closed',empty(pmp_registered_masters('HU')[0]['imageUrl']));
 $saved=file_get_contents($dir.'/draft.json');
 file_put_contents($dir.'/draft.json','{');
 auditCheck('Unreadable current consent fails closed',empty(pmp_registered_masters('HU')[0]['imageUrl']));
 auditCheck('Actual media endpoint denies logo when consent cannot be read',auditLogoEndpoint($publicId,$mediaId)===404);
 file_put_contents($dir.'/draft.json',$saved);
 masterOnboardingWithDraft($owner,static function(array &$state):array{$state['draft']['listings'][0]['displayName']='Megváltozott privát piszkozat';return [true,true];});
 auditCheck('Unapproved edits do not alter approved name',(pmp_registered_masters('HU')[0]['title']??'')==='Nyilvános Audit Cég');
 registrationWithStore(static function(array &$state)use($row):array{$state['applications'][$row['id']]['status']='suspended';return [true,true];});
 auditCheck('Suspended application is not public',pmp_registered_masters('HU')===[]);
 $out=__DIR__.'/../../generated-artifacts/registration-full-audit';
 if(!is_dir($out))mkdir($out,0700,true);
 file_put_contents($out.'/publication-checks.json',json_encode($checks,JSON_UNESCAPED_UNICODE|JSON_PRETTY_PRINT));
 if(array_filter($checks,static fn(array $check):bool=>!$check['passed']))$auditFailed=true;
} finally {
 $iterator=new RecursiveIteratorIterator(new RecursiveDirectoryIterator($temp,FilesystemIterator::SKIP_DOTS),RecursiveIteratorIterator::CHILD_FIRST);
 foreach($iterator as$entry){if($entry->isDir())rmdir($entry->getPathname());else unlink($entry->getPathname());}
 rmdir($temp);
}
exit(!empty($auditFailed)?1:0);
