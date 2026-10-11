<?php
declare(strict_types=1);
require __DIR__.'/../../public/php/master-registration-core.php';
$root=sys_get_temp_dir().'/registration-test-'.bin2hex(random_bytes(8));
mkdir($root,0700);
putenv('WORKER_ACCOUNT_TEST_STORAGE_DIR='.$root);
function checkRegistration(bool $condition,string $message): void { if (!$condition) throw new RuntimeException($message); }
function failsRegistration(callable $callback): void {
    try { $callback(); } catch (InvalidArgumentException) { return; }
    throw new RuntimeException('Invalid request unexpectedly accepted');
}
$account=['id'=>str_repeat('a',32),'email'=>'registration-test@example.invalid'];
$draft=['version'=>1,'plan'=>'profi','business'=>['companyName'=>'Test','taxNumber'=>'123','registeredAddress'=>'Test address','phones'=>['+3612345678']],
    'listings'=>[['country'=>'HU','categorySlugs'=>[]]],'video'=>[],
    'terms'=>['accepted'=>true,'version'=>MASTER_REGISTRATION_TERMS]];
try {
    $clean=masterOnboardingValidateDraft($draft);
    checkRegistration(isset($clean['terms']), 'Terms must persist');
    $invalid=$clean; $invalid['terms']['accepted']=false;
    failsRegistration(fn()=>registrationSubmit($account,$invalid,'HU'));
    $row=registrationSubmit($account,$clean,'HU');
    checkRegistration($row['status']==='pending','Submission stays pending');
    checkRegistration(registrationCampaign('HU')['remaining']===600,'Pending must not consume quota');
    failsRegistration(fn()=>registrationSubmit($account,$clean,'HU'));
    failsRegistration(fn()=>registrationReview($row['id'],'reject',['reason'=>'missing','note'=>'Missing tax'],'owner'));
    $row=registrationReview($row['id'],'reject',['reason'=>'missing','fields'=>'business.taxNumber','note'=>'Correct the tax number'],'owner');
    checkRegistration($row['status']==='rejected','Reject must include correction');
    $row=registrationSubmit($account,$clean,'HU');
    checkRegistration($row['revision']===2,'Resubmit same account increments revision');
    $row=registrationReview($row['id'],'approve-gift',[],'owner');
    checkRegistration($row['status']==='approved','Owner activates');
    checkRegistration(str_starts_with($row['registrationNumber'],'SZM'),'Approved prefix');
    checkRegistration(registrationCampaign('HU')['remaining']===599,'Only activation consumes');
    registrationReview($row['id'],'approve-gift',[],'owner');
    checkRegistration(registrationCampaign('HU')['remaining']===599,'Double approval is idempotent');
    checkRegistration(registrationGiftEnd(new DateTimeImmutable('2026-08-31'))==='2027-02-28','Clamp calendar month end');
    checkRegistration(registrationCampaign('RO')['remaining']===600,'Countries independently scoped');
    $number=$row['registrationNumber'];
    $row=registrationReview($row['id'],'grant',['tier'=>'maximalista','endsAt'=>'2030-03-31'],'owner');
    checkRegistration($row['registrationNumber']===$number,'Manual grant must retain number');
    checkRegistration(registrationCampaign('HU')['remaining']===599,'Manual grant not another gift');
    checkRegistration(registrationPackageForEmail($account['email'])['package']['tier']==='maximalista','Effective entitlement changes');
    $queued=registrationScheduleExpiry(new DateTimeImmutable('2030-03-17'));
    checkRegistration($queued===1,'Expiry exactly 14 days before');
    checkRegistration(registrationScheduleExpiry(new DateTimeImmutable('2030-03-17'))===0,'Reminder must not duplicate');
    $row=registrationReview($row['id'],'grant',['tier'=>'profi','endsAt'=>'2030-04-30'],'owner');
    checkRegistration(registrationScheduleExpiry(new DateTimeImmutable('2030-04-16'))===1,'New end date gets its own reminder');
    failsRegistration(fn()=>registrationReview($row['id'],'exclude',['reason'=>'custom','note'=>''],'owner'));
    registrationReview($row['id'],'suspend',['reason'=>'incomplete','note'=>'Investigating reported unfinished work'],'owner');
    checkRegistration(registrationPackageForEmail($account['email'])['package']===null,'Suspension denies entitlements');
    registrationReview($row['id'],'exclude',['reason'=>'custom','note'=>'Documented specific code violation'],'owner');
    checkRegistration(registrationCampaign('HU')['remaining']===599,'Exclusion does not replenish issued gifts');
    $data=registrationWithStore(static fn(&$state)=>[$state,false]);
    checkRegistration(count($data['outbox'])>=5,'Notifications durably queued');
    registrationWithStore(static function (&$state) { $state['giftUsed']['RO']=600; return [true,true]; });
    $other=['id'=>str_repeat('b',32),'email'=>'other@example.invalid'];
    $row=registrationSubmit($other,$clean,'RO');
    failsRegistration(fn()=>registrationReview($row['id'],'approve-gift',[],'owner'));
    checkRegistration(registrationCampaign('HU')['remaining']===599,'Exhaustion in RO leaves HU unaffected');
    echo "Registration core: all checks passed\n";
} finally {
    foreach (glob($root.'/*') ?: [] as $file) unlink($file);
    rmdir($root); putenv('WORKER_ACCOUNT_TEST_STORAGE_DIR');
}
