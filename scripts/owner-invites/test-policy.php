<?php
declare(strict_types=1);
ob_start();
$temp=sys_get_temp_dir().'/hu-owner-policy-'.bin2hex(random_bytes(8));
mkdir($temp,0700);
putenv('WORKER_ACCOUNT_TEST_STORAGE_DIR='.$temp);
$_SERVER['HTTP_HOST']='www.szakmester.hu';
define('MASTER_ONBOARDING_NO_MEDIA_BOOTSTRAP',true);
define('PUBLIC_WORKERS_TEST_MODE',true);
function imageUploadNameMasterMedia(array &$state,string $directory):void {}
require __DIR__.'/../../artifacts/szakmester/public/php/master-sheet-admin.php';
require __DIR__.'/../../artifacts/szakmester/public/php/hu-public-jobs.php';
require __DIR__.'/../../artifacts/szakmester/public/php/public-workers.php';
function verify(bool $condition,string $message):void {if(!$condition)throw new RuntimeException($message);echo "PASS $message\n";}
function refuses(callable $fn,string $message,string $class=InvalidArgumentException::class):void {
    try{$fn();}catch(Throwable $e){if($e instanceof $class){verify(true,$message);return;}throw $e;}
    throw new RuntimeException('Not rejected: '.$message);
}
try{
    // Reuse the existing valid, full registration fixture; no validation stubs.
    $fixture=file_get_contents(__DIR__.'/../master-onboarding/sheet-policy-tests.php');
    $start=strpos($fixture,'$draft=[');$end=strpos($fixture,'masterFormValidate($draft,true);');
    eval(substr($fixture,$start,$end-$start));
    verify(huOwnerGiftEnd(new DateTimeImmutable('2024-02-29'))==='2025-02-28','one calendar year clamps leap day');
    $master=['id'=>str_repeat('a',32),'email'=>'invited-master@example.invalid','role'=>'master'];
    $generic=['id'=>str_repeat('b',32),'email'=>'ordinary-master@example.invalid','role'=>'master'];
    huOwnerInvitationRecord(['invite_email'=>$master['email'],'invite_role'=>'master','invite_channel'=>'owner-phone'],'fixture-owner');
    $application=registrationSubmit($master,$draft,'HU');
    registrationWithStore(static function(&$state){$state['giftUsed']['HU']=600;return [true,true];});
    verify(registrationCampaign('HU',$master)['trialMonths']===12&&registrationCampaign('HU',$master)['giftAvailable']===true,'private plan chooser receives invitation exception at exhausted quota');
    $active=registrationReview($application['id'],'approve-gift',[],'fixture-owner');
    verify($active['package']['tier']==='profi'&&$active['package']['trialMonths']===12,'owner invitation activates Profi for twelve months');
    verify($active['package']['endsAt']===huOwnerGiftEnd(registrationDate($active['package']['startsAt'])),'trial starts at approved activation');
    $again=registrationReview($application['id'],'approve-gift',[],'fixture-owner');
    verify($again['package']===$active['package'],'duplicate activation cannot restart or extend trial');
    huOwnerInvitationRecord(['invite_email'=>$master['email'],'invite_role'=>'master','invite_channel'=>'owner-email'],'fixture-owner');
    verify(registrationApplication($master['id'],'HU')['package']===$active['package'],'re-recording invitation does not start another year');
    verify(registrationCampaign('HU')['remaining']===0,'owner exception does not reset or corrupt existing quota');
    $normal=registrationSubmit($generic,$draft,'HU');
    refuses(fn()=>registrationReview($normal['id'],'approve-gift',[],'fixture-owner'),'uninvited account cannot bypass exhausted campaign');
    registrationWithStore(static function(&$state){$state['giftUsed']['HU']=0;return [true,true];});
    $normal=registrationReview($normal['id'],'approve-gift',[],'fixture-owner');
    verify($normal['package']['endsAt']===registrationGiftEnd(registrationDate($normal['package']['startsAt'])),'regular six-month campaign unchanged');
    $poster=['id'=>'poster-fixture','role'=>'megrendelo'];
    $job=['id'=>91,'ownerAccountId'=>$poster['id'],'title'=>'Próba javítás','description'=>'PRIVATE FULL DESCRIPTION',
        'approved'=>true,'approvedAt'=>'2020-01-01T00:00:00Z','expiresAt'=>'2020-02-01','deadline'=>'2020-02-01',
        'nationalVisibility'=>true,'city'=>'Budapest','county'=>'Budapest','category'=>'villanyszerelo',
        'phone'=>'PRIVATE PHONE','email'=>'private@example.invalid','posterName'=>'PRIVATE NAME','images'=>['private.webp']];
    verify(count(huPublicJobProjection([$job],time(),false,null))===1,'owned job does not expire automatically');
    refuses(fn()=>huOwnerLifecycleChange(['id'=>'other','role'=>'megrendelo'],'complete-job','91',0,[$job]),'cannot close another account job');
    huOwnerLifecycleChange($poster,'complete-job','91',0,[$job]);
    $closed=huPublicJobProjection([$job],time(),false,null);
    verify(count($closed)===1&&$closed[0]['isCompleted']===true&&$closed[0]['statusLabel']==='Elvégzett munka','completed basic listing retained');
    verify(!str_contains(json_encode($closed),'PRIVATE')&&!str_contains(json_encode($closed),'private.webp'),'closed details contacts and images never leave PHP');
    verify(count(huPublicJobProjection([],time(),false,null))===1,'basic completed archive survives source cleanup');
    refuses(fn()=>huOwnerLifecycleChange($poster,'reopen-job','91',0,[$job]),'stale revision rejected',DomainException::class);
    huOwnerLifecycleChange($poster,'reopen-job','91',1,[$job]);
    verify(empty(huPublicJobProjection([$job],time(),false,null)[0]['isCompleted']),'owner can reopen original moderated listing');
    $worker=['id'=>'worker-fixture','role'=>'worker'];
    $workerAd=['workerAccountId'=>$worker['id'],'isApproved'=>true,'isActive'=>true,'publicSearchConsent'=>true,'publicProfileVersion'=>3];
    huOwnerLifecycleChange($worker,'worker-visibility',$worker['id'],0,[]);
    $GLOBALS['huWorkerLifecycleSnapshot']=huOwnerLifecycleSnapshot();
    verify(!publicWorkerCanPublish($workerAd),'owner-hidden worker excluded from public search');
    huOwnerLifecycleChange($worker,'worker-visibility',$worker['id'],1,[]);
    $GLOBALS['huWorkerLifecycleSnapshot']=huOwnerLifecycleSnapshot();
    verify(publicWorkerCanPublish($workerAd),'restoring visibility preserves approval');
    $workerAd['isApproved']=false;
    verify(!publicWorkerCanPublish($workerAd),'visibility action cannot bypass moderation');
    refuses(fn()=>huOwnerLifecycleChange($poster,'worker-visibility',$worker['id'],0,[]),'other roles cannot change worker visibility');
    $_SERVER['HTTP_HOST']='www.fachmeister.eu';
    verify(huOwnerLifecycleSnapshot()===[],'other country sites not affected');
    echo "All owner invitation and ad-lifecycle policy checks passed.\n";
}finally{
    $it=new RecursiveIteratorIterator(new RecursiveDirectoryIterator($temp,FilesystemIterator::SKIP_DOTS),RecursiveIteratorIterator::CHILD_FIRST);
    foreach($it as $file){if($file->isDir())rmdir($file->getPathname());else unlink($file->getPathname());}rmdir($temp);
}
ob_end_flush();
