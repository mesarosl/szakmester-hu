<?php
declare(strict_types=1);
$_SERVER['DOCUMENT_ROOT']=realpath(__DIR__.'/../../artifacts/szakmester/public');
require_once __DIR__.'/../../artifacts/szakmester/public/php/hu-job-priority.php';
require_once __DIR__.'/../../artifacts/szakmester/public/php/hu-public-jobs.php';
function employerCheck(bool $ok,string $message): void {if(!$ok)throw new RuntimeException($message);}
$now=time();$owner=str_repeat('a',32);
$job=['id'=>'priority-test','ownerAccountId'=>$owner,'approved'=>true,'approvedAt'=>gmdate('c',$now-3600),
    'title'=>'Próbamunka','description'=>'Saját tesztfeladat részletes leírása.','county'=>'Pest','city'=>'Érd',
    'priorityHours'=>72,'nationalVisibility'=>true,'publicContacts'=>['email'],'contactPublicationConsent'=>true,
    'email'=>'fixture@example.invalid','images'=>[],'allowMessages'=>true,'schemaVersion'=>2];
employerCheck(huJobPriorityHours($job)===72,'72 hours accepted');
$state=['unrelated'=>['must'=>'survive']];
$base=huJobPriorityEnd($job,[]);
$first=huJobExtendPriority($state,$job,$owner,24,$base,str_repeat('b',32),$now);
employerCheck($first['priorityEndsAt']===$base+86400,'Extends an unexpired period from its end');
employerCheck(huJobExtendPriority($state,$job,$owner,24,$base,str_repeat('b',32),$now)===$first,'Idempotent network retry');
$before=$state;
try{huJobExtendPriority($state,$job,$owner,48,$base,str_repeat('c',32),$now);throw new RuntimeException('Stale request succeeded');}
catch(LogicException $e){}
employerCheck($state===$before,'Stale request does not modify data');
try{huJobExtendPriority($state,$job,str_repeat('d',32),48,$first['priorityEndsAt'],str_repeat('e',32),$now);throw new RuntimeException('Other owner succeeded');}
catch(OutOfBoundsException $e){}
$second=huJobExtendPriority($state,$job,$owner,72,$first['priorityEndsAt'],str_repeat('f',32),$now);
employerCheck($second['priorityEndsAt']===$first['priorityEndsAt']+72*3600,'72-hour extension works');
employerCheck($state['unrelated']===['must'=>'survive'],'Unrelated state preserved');
$old=$job;$old['approvedAt']=gmdate('c',$now-10*86400);
$old['id']='expired-period';
$renewed=huJobExtendPriority($state,$old,$owner,48,huJobPriorityEnd($old,[]),str_repeat('1',32),$now);
employerCheck($renewed['priorityEndsAt']===$now+48*3600,'Expired period restarts from now');
foreach([0,25,96] as $invalid) {
    try{huJobExtendPriority($state,$job,$owner,$invalid,$second['priorityEndsAt'],str_repeat('2',32),$now);throw new RuntimeException('Invalid hours succeeded');}
    catch(InvalidArgumentException $e){}
}
huJobState(static function(array &$saved)use($state):array{$saved=$state;return [null,true];});
$guest=huPublicJobProjection([$old],$now,false,null,true);
employerCheck(count($guest)===1&&($guest[0]['restricted']??false)===true,'Extension re-enforces anonymous restriction');
employerCheck(!isset($guest[0]['email'])&&empty($guest[0]['images']),'Restricted projection does not leak contacts or images');
$master=huPublicJobProjection([$old],$now,true,null,true);
employerCheck(count($master)===1&&empty($master[0]['restricted']),'Master retains full access');
$noConsent=$old;$noConsent['nationalVisibility']=false;
$future=huPublicJobProjection([$noConsent],$now+60*86400,false,null,true);
employerCheck(count($future)===1&&($future[0]['restricted']??false)===true,'No automatic national publication after extension');
employerCheck(!isset($job['expiresAt']),'Ad lifetime remains unchanged');
try{huJobPriorityEnd($job,[$job['id']=>['ownerId'=>$owner,'endsAt'=>'invalid']]);throw new LogicException('Malformed period silently unlocked privacy');}
catch(RuntimeException $e){employerCheck(!($e instanceof LogicException),'Malformed private extension fails explicitly');}
echo "PASS 24/48/72 hours, idempotency, stale/other-owner rejection, future and expired periods, private projection and unchanged ad lifetime/consent.\n";
