<?php
// CLI-only disposable test accounts; never uploaded or served.
declare(strict_types=1);
if (PHP_SAPI !== 'cli') exit(1);
$dir=$argv[1]??'';
if (!preg_match('#^/tmp/worker-quiz-preview-[^/]+/accounts$#',$dir) || !is_dir($dir)) exit(2);
require_once __DIR__.'/../../../artifacts/szakmester/public/php/worker-account-core.php';
$hash=password_hash('Practice-Only-1163!',PASSWORD_DEFAULT);
$accounts=[];
foreach (['tester-a','tester-b','tester-master']as$id) {
    $accounts[]=['id'=>$id,'role'=>$id==='tester-master'?'master':'worker','verified'=>true,
        'sessionVersion'=>1,'firstName'=>'Teszt','lastName'=>'Munkakereső','email'=>$id.'@example.invalid',
        'phone'=>'+3612345678','county'=>'Budapest','city'=>'Budapest','passwordHash'=>$hash];
}
$path=$dir.'/worker-accounts.json';
if (is_file($path)) { $s=json_decode((string)file_get_contents($path),true);if(!is_array($s))exit(3);$accounts=array_merge($s['accounts'],$accounts); }
file_put_contents($path,json_encode(['version'=>1,'accounts'=>$accounts,'rateLimits'=>[]]),LOCK_EX);chmod($path,0600);
$profile=['id'=>900001,'isApproved'=>true,'publicSearchConsent'=>true,'publicProfileVersion'=>2,
    'displayName'=>'Teszt munkakereső','categorySlugs'=>['villanyszerelo'],'workTypes'=>['full'],
    'workCountries'=>['HU'],'workCounties'=>['Budapest'],'workerStatus'=>'other',
    'bio'=>'Izolált előnézeti tesztprofil, nem éles hirdetés.','workerAccountId'=>'tester-a'];
file_put_contents($dir.'/preview-profiles.json',json_encode([$profile]),LOCK_EX);
echo "Disposable preview accounts and profile seeded.\n";
