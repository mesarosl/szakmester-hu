<?php
declare(strict_types=1);

// No production accounts, SMTP configuration or external recipients are used.
$fixture = sys_get_temp_dir().'/owner-notice-'.bin2hex(random_bytes(8));
mkdir($fixture.'/public/php',0700,true);
mkdir($fixture.'/private-data',0700,true);
copy(__DIR__.'/../../artifacts/szakmester/public/php/registration-owner-notice.php',$fixture.'/public/php/notice.php');
file_put_contents($fixture.'/private-data/registration-owner-notice.php',"<?php return ['recipient'=>'owner@example.invalid'];");
require $fixture.'/public/php/notice.php';
$state=['accounts'=>[]]; $mails=[]; $success=true; $inSend=null;
function workerAccountWithStore(callable $callback): ?array {
    global $state;
    return $callback($state);
}
function emailRegistrationSend(array $context,string $to,string $subject,string $body): bool {
    global $mails,$success,$inSend;
    if ($inSend) { $run=$inSend; $inSend=null; $run(); }
    $mails[]=compact('to','subject','body'); return $success;
}
function check(bool $condition,string $message): void {
    if (!$condition) throw new RuntimeException($message);
    echo "PASS $message\n";
}
try {
    $base=['verified'=>true,'country'=>'hu','originDomain'=>'szakmester.hu','role'=>'master',
        'username'=>'Teszt mester','email'=>'master@example.invalid','createdAt'=>'2026-11-08T15:35:06+00:00',
        'passwordHash'=>'NEVER_INCLUDE_PASSWORD','birthDate'=>'NEVER_INCLUDE_BIRTHDATE'];
    $row=$base; $row['verified']=false; registrationOwnerNoticeQueue($row);
    check(!isset($row['ownerRegistrationNotice']),'Unverified accounts do not notify');
    $row=$base; $row['country']='ro'; registrationOwnerNoticeQueue($row);
    check(!isset($row['ownerRegistrationNotice']),'Other countries do not notify');
    foreach (['master','worker','megrendelo'] as $role) {
        $row=$base; $row['role']=$role; registrationOwnerNoticeQueue($row);
        $state['accounts'][$role]=$row;
    }
    $inSend=static function() {
        global $state;
        check($state['accounts']['master']['ownerRegistrationNotice']['status']==='sending','SMTP runs after persistent claim');
        // Concurrent delivery can process another row, but not this claimed row.
        check($state['accounts']['master']['ownerRegistrationNotice']['attempts']===1,'No duplicate claim');
    };
    for ($i=0;$i<3;$i++) check(registrationOwnerNoticeDeliver()['state']==='smtp_accepted','All three roles submit to SMTP');
    check(count($mails)===3,'Exactly one notification per completed account');
    foreach($mails as $mail) {
        check($mail['to']==='owner@example.invalid','Configured recipient used');
        check(!str_contains($mail['body'],'NEVER_INCLUDE'),'No passwords or birth dates in mail');
    }
    check(str_contains($mails[0]['body'],'16:35:06'),'Local Hungarian timestamp');
    check(registrationOwnerNoticeDeliver()['state']==='empty','Repeated delivery does not resend');
    registrationOwnerNoticeQueue($state['accounts']['master']);
    check($state['accounts']['master']['ownerRegistrationNotice']['status']==='smtp_accepted','Queueing again preserves sent status');
    $state['accounts']['retry']=$base; registrationOwnerNoticeQueue($state['accounts']['retry']);
    $success=false;
    check(registrationOwnerNoticeDeliver()['state']==='retry','SMTP failure stays pending for retry');
    check(registrationOwnerNoticeDeliver()['state']==='empty','Retry backoff respected');
    $state['accounts']['retry']['ownerRegistrationNotice']['retryAt']=0; $success=true;
    check(registrationOwnerNoticeDeliver()['state']==='smtp_accepted','Failed delivery can recover');
    $state['accounts']['uncertain']=$base; registrationOwnerNoticeQueue($state['accounts']['uncertain']);
    $state['accounts']['uncertain']['ownerRegistrationNotice']['status']='sending';
    check(registrationOwnerNoticeDeliver()['state']==='empty','Interrupted SMTP is not blindly resent');
} finally {
    unlink($fixture.'/public/php/notice.php');
    unlink($fixture.'/private-data/registration-owner-notice.php');
    rmdir($fixture.'/public/php'); rmdir($fixture.'/public'); rmdir($fixture.'/private-data'); rmdir($fixture);
}
