<?php
declare(strict_types=1);
require __DIR__.'/../../artifacts/szakmester/public/php/hu-live-launch.php';
require __DIR__.'/../../artifacts/szakmester/public/php/hu-public-jobs.php';
$passed=0;
function check(bool $ok,string $name): void { global $passed;if(!$ok)throw new RuntimeException($name);$passed++; }
$d=['title'=>'Technikai munkapróba','description'=>'Elkülönített, nem nyilvános tesztadat.',
    'category'=>'asztalos','city'=>'Budapest','county'=>'Budapest',
    'startDate'=>gmdate('Y-m-d',time()+172800),'deadline'=>gmdate('Y-m-d',time()+259200),
    'posterName'=>'Technikai Teszt','phone'=>'+36 30 123 4567','consent'=>true,
    'approved'=>true,'ownerAccountId'=>'forged','nationalVisibility'=>true,'contactPublicationConsent'=>true];
$cats=[['slug'=>'asztalos','name'=>'Asztalos','isActive'=>true]];
$owner=['id'=>'owner'];
$r=huLiveLaunchJobInput($d,$owner,$cats);
check($r['category']==='asztalos','Canonical slug must survive old validator');
check($r['categoryLabel']==='Asztalos','Native display name is separate');
check($r['approved']===false,'Client cannot approve');
check($r['ownerAccountId']==='owner','Client cannot change owner');
check($r['contactPublicationConsent']===false,'Contacts remain private');
check($r['nationalVisibility']===true,'Separate national choice');
foreach([
    ['consent'=>false],['category'=>'nonexistent'],['phone'=>'x'],['email'=>'broken'],
    ['deadline'=>'2026-02-30'],['startDate'=>'2020-01-01'],['title'=>'a'],
    ['description'=>'short'],['subcategories'=>'forged'],['county'=>''],
] as $invalid) {
    try{huLiveLaunchJobInput(array_replace($d,$invalid),$owner,$cats);throw new RuntimeException('Invalid input accepted');}
    catch(InvalidArgumentException $e){$passed++;}
}
$d['nationalVisibility']='true';
check(huLiveLaunchJobInput($d,$owner,$cats)['nationalVisibility']===false,'No string-based nationwide consent');
$now=time();
$job=array_merge($r,['id'=>1000000000,'approved'=>true,'approvedAt'=>gmdate('c',$now-90000),'expiresAt'=>gmdate('c',$now+50000),
    'deadline'=>gmdate('Y-m-d',$now+259200),'phone'=>'private','email'=>'private','ownerAccountId'=>'owner',
    'billing'=>['secret'=>'private'],'consentAt'=>'private','status'=>'approved','nationalVisibility'=>true]);
$public=huPublicJobProjection([$job],$now,false,null);
check(count($public)===1,'Approved nationwide job is visible after 24h');
check($public[0]['phone']===''&&$public[0]['email']==='','Private contacts redacted');
check(!isset($public[0]['ownerAccountId'],$public[0]['billing'],$public[0]['consentAt']),'Private metadata omitted');
$fresh=array_replace($job,['approvedAt'=>gmdate('c',$now-60)]);
check(huPublicJobProjection([$fresh],$now,false,null)===[],'First 24h guest blocked');
check(count(huPublicJobProjection([$fresh],$now,true,null))===1,'Master first 24h');
check(count(huPublicJobProjection([$fresh],$now,false,'owner'))===1,'Owner can see own');
foreach([['approved'=>false],['submissionPending'=>true],['rejected'=>true],
    ['status'=>'pending'],['expiresAt'=>gmdate('c',$now-60)],['nationalVisibility'=>false]] as $invalid){
    check(huPublicJobProjection([array_replace($job,$invalid)],$now,false,null)===[],'Non-public job excluded');
}
$privateAccount=['id'=>'worker-owner','firstName'=>'Technikai','lastName'=>'Próba','email'=>'private@example.invalid'];
$worker=huLiveLaunchWorkerInput(['firstName'=>'Technikai','lastName'=>'Próba','email'=>'forged@example.invalid',
    'workerAccountId'=>'forged','approved'=>true,'status'=>'approved','published'=>true],$privateAccount);
check($worker['workerAccountId']==='worker-owner','Worker owner is server bound');
check($worker['email']==='private@example.invalid','Worker uses verified private email');
check($worker['originCountry']==='HU','Worker origin is server bound');
check(!isset($worker['approved'],$worker['status'],$worker['published']),'Worker cannot self-approve');
try{huLiveLaunchWorkerInput(['firstName'=>'Forged','lastName'=>'Próba'],$privateAccount);throw new RuntimeException('Worker identity spoof allowed');}catch(InvalidArgumentException $e){$passed++;}
echo "PASS: $passed launch policy, moderation, consent, private projection, owner and first-24h checks\n";
