<?php
declare(strict_types=1);
$temp=sys_get_temp_dir().'/owner-overview-test-'.bin2hex(random_bytes(6));
mkdir($temp,0700,true);mkdir($temp.'/private',0700);mkdir($temp.'/admin-data',0700);
putenv('WORKER_ACCOUNT_TEST_STORAGE_DIR='.$temp.'/private');
$_SERVER['HTTP_HOST']='www.szakmester.hu';
require_once __DIR__.'/../../artifacts/szakmester/public/php/owner-country-overview.php';
function check(bool $condition,string $message):void {if(!$condition)throw new RuntimeException($message);}
$accounts=['a'=>['id'=>'a','country'=>'hu','role'=>'master','email'=>'owner-probe@invalid.test','name'=>'QA Master','verified'=>false,'sessionVersion'=>1,'passwordHash'=>'not-returned','emailRegistrationTokenHash'=>'not-returned'],
 'b'=>['id'=>'b','country'=>'ro','role'=>'worker','email'=>'other@invalid.test','verified'=>false]];
file_put_contents($temp.'/private/worker-accounts.json',json_encode(['version'=>1,'accounts'=>$accounts,'rateLimits'=>[]]));
$row=['id'=>'application-a','ownerId'=>'a','country'=>'HU','email'=>$accounts['a']['email'],'status'=>'pending','draft'=>['plan'=>'profi'],'createdAt'=>gmdate('c'),'history'=>[]];
file_put_contents($temp.'/private/master-registration.json',json_encode(['version'=>1,'applications'=>['application-a'=>$row],'giftUsed'=>[],'sequences'=>[],'outbox'=>[]]));
file_put_contents($temp.'/admin-data/pending-mester.json',json_encode([['id'=>17,'country'=>'hu','email'=>$accounts['a']['email'],'status'=>'pending']]));
foreach(['pending-munkas.json','pending-megrendelo.json']as $f)file_put_contents($temp.'/admin-data/'.$f,'[]');
$event=['date'=>date('Y-m-d'),'ts'=>gmdate('c'),'session'=>'session-a','page'=>'/#/kategoriak?q=private','country'=>'AT','device'=>'mobile','browser'=>'safari','ref_cat'=>'social','duration'=>0];
file_put_contents($temp.'/admin-data/analytics.json',json_encode([$event,$event+['eventId'=>'id-a'],array_replace($event,['eventId'=>'id-a']),array_replace($event,['duration'=>5]),array_replace($event,['session'=>'','page'=>'/masik'])]));
$overview=ownerCountryOverview($temp,'hu');
check($overview['totals']['master']===1,'Legacy/new duplicate counted twice.');
check($overview['totals']['worker']===0,'Foreign worker leaked into HU.');
check($overview['analytics']['pageViews']===3,'Page event dedup/heartbeat incorrect.');
check($overview['analytics']['sessions']===1,'Empty sessions counted as visitors.');
check(!str_contains(json_encode($overview),'not-returned'),'Secrets exposed.');
check(ownerOverviewAnalytics($temp.'/missing.json',30)['pageViews']===null,'Missing traffic fabricated as zero.');
try{ownerVerifyEmail('ro',['accountId'=>'a','role'=>'master','note'=>'Phone ownership independently checked'],'QA');throw new RuntimeException('Cross-country verification accepted.');}catch(InvalidArgumentException){}
try{ownerVerifyEmail('hu',['accountId'=>'a','role'=>'master','note'=>'short'],'QA');throw new RuntimeException('Missing proof accepted.');}catch(InvalidArgumentException){}
try{ownerCountryReview($temp,'hu',['applicationId'=>'application-a','role'=>'master','origin'=>'email','decision'=>'approve-gift'],'QA');throw new RuntimeException('Unverified approval accepted.');}catch(InvalidArgumentException){}
ownerVerifyEmail('hu',['accountId'=>'a','role'=>'master','note'=>'Independently confirmed email ownership by phone'],'QA');
$state=json_decode(file_get_contents($temp.'/private/worker-accounts.json'),true);
check($state['accounts']['a']['verified']===true&&!isset($state['accounts']['a']['emailRegistrationTokenHash']),'Verification persistence/token invalidation failed.');
check($state['accounts']['a']['sessionVersion']===2,'Old account sessions not revoked.');
check(json_decode(file_get_contents($temp.'/private/master-registration.json'),true)['applications']['application-a']['status']==='pending','Email verification published a profile.');
ownerCountryReview($temp,'hu',['applicationId'=>'application-a','role'=>'master','origin'=>'email','decision'=>'approve-gift'],'QA');
$registration=json_decode(file_get_contents($temp.'/private/master-registration.json'),true);
check($registration['applications']['application-a']['status']==='approved'&&$registration['giftUsed']['HU']===1,'Safe gift approval failed.');
check(count($registration['outbox'])===1,'No registered notice queued.');
try{ownerCountryReview($temp,'hu',['applicationId'=>'application-a','role'=>'master','origin'=>'email','decision'=>'approve-gift'],'QA');throw new RuntimeException('Repeated approval accepted.');}catch(InvalidArgumentException){}
check(json_decode(file_get_contents($temp.'/private/master-registration.json'),true)['giftUsed']['HU']===1,'Repeated approval consumed gift quota.');
check(ownerCountryOverview($temp,'hu',7)['registrations'][0]['status']==='approved','Fresh approval state not visible.');
echo "Owner overview: aggregation, privacy, country bounds, proof, persisted verification, approval, quota and reload checks passed.\n";
