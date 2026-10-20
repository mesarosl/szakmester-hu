<?php
declare(strict_types=1);
$root=dirname(__DIR__,2).'/artifacts/szakmester/public';
$tmp=sys_get_temp_dir().'/hu-job-unit-'.bin2hex(random_bytes(6));mkdir($tmp,0700);
putenv('WORKER_ACCOUNT_TEST_STORAGE_DIR='.$tmp);
$_SERVER['HTTP_HOST']='www.szakmester.hu';$_SERVER['HTTPS']='on';
require $root.'/php/hu-live-launch.php';require $root.'/php/hu-job-board-core.php';require $root.'/php/hu-public-jobs.php';
$count=0;
function check(bool $value,string $label):void{global $count;if(!$value)throw new RuntimeException($label);$count++;}
function rejects(callable $fn,string $label):void{try{$fn();}catch(InvalidArgumentException $e){check(true,$label);return;}check(false,$label);}
$category=json_decode(file_get_contents($root.'/data/categories.json'),true)[0];
$account=['id'=>'qa-owner','email'=>'owner@example.test'];
$input=['title'=>'Ellenőrző munkafeladat','description'=>'Kizárólag automatikus tesztben tárolt részletes leírás.',
 'category'=>$category['slug'],'county'=>'Fejér','city'=>'Aba',
 'startDate'=>date('Y-m-d',time()+86400*2),'deadline'=>date('Y-m-d',time()+86400*3),
 'startTime'=>'09:00','deadlineTime'=>'17:00','posterName'=>'Próba feladó','phone'=>'+36301234567','email'=>'owner@example.test',
 'whatsapp'=>'+36301234567','viber'=>'','consent'=>true,'intermediaryConsent'=>true,
 'nationalVisibility'=>false,'publicContacts'=>['whatsapp'],'images'=>[],'budgetHuf'=>125000,'priorityHours'=>24,'allowMessages'=>true];
$valid=huLiveLaunchJobInput($input,$account,[$category]);
check($valid['budgetHuf']===125000&&$valid['budgetMode']==='fixed','whole project budget');
check($valid['locationArea']===['county'=>'Fejér','city'=>'Aba','radiusKm'=>60],'coarse location only');
check(!isset($valid['lat'],$valid['address']),'no exact location');
$offers=huLiveLaunchJobInput(array_replace($input,['budgetHuf'=>'']),$account,[$category]);
check($offers['budgetHuf']===null&&$offers['budgetMode']==='offers','missing budget means offers');
foreach([
 ['city'=>'Szeged'],['startTime'=>'25:00'],['deadline'=>$input['startDate'],'deadlineTime'=>'08:00'],
 ['budgetHuf'=>-5],['budgetHuf'=>1.5],['images'=>array_fill(0,6,'x')],
 ['images'=>['/uploads/foreign.webp']],['publicContacts'=>['secret']],['whatsapp'=>'123'],
 ['intermediaryConsent'=>false],['consent'=>false],['priorityHours'=>null],['priorityHours'=>12],['priorityHours'=>49],
 ['priorityHours'=>48.5],['priorityHours'=>[]],['allowMessages'=>'yes']
] as $change)rejects(fn()=>huLiveLaunchJobInput(array_replace($input,$change),$account,[$category]),'reject invalid input');
$token=str_repeat('a',32);file_put_contents(huJobMediaDirectory().'/test.webp','fixture');
huJobState(static function(array &$s)use($token):array{$s['media'][$token]=['ownerId'=>'other','file'=>'test.webp'];return[true,true];});
rejects(fn()=>huLiveLaunchJobInput(array_replace($input,['images'=>['/php/hu-job-media.php?token='.$token]]),$account,[$category]),'cross-owner image rejected');
$row=array_merge($valid,['id'=>123,'approved'=>true,'approvedAt'=>gmdate('c',time()-3600),'createdAt'=>gmdate('c',time()-3600)]);
$guest=huPublicJobProjection([$row],time(),false,null,true);
check(count($guest)===1&&$guest[0]['restricted']===true,'guest sees only restricted marker');
foreach(['county','city','images','posterName','phone','email','contact','budgetHuf','ownerAccountId'] as $key)
 check(!array_key_exists($key,$guest[0]),'restricted field absent: '.$key);
check($guest[0]['title']===$row['title']&&$guest[0]['description']===$row['description'],'restricted visitors can read what the work is');
check($guest[0]['allowMessages']===false&&!huJobMayMessage($guest[0],['id'=>'qa-worker']),'early message requests forbidden');
check(huPublicJobProjection([$row],time(),false,null)===[],'legacy public API excludes protected jobs');
$master=huPublicJobProjection([$row],time(),true,'qa-master');
check(count($master)===1,'master can view local-only first day job');
check(($master[0]['contact']??null)===['whatsapp'=>'+36301234567'],'explicit contacts only');
check($master[0]['phone']===''&&$master[0]['email']==='','legacy contact fields private');
check(!isset($master[0]['ownerAccountId'],$master[0]['consentAt']),'private account metadata absent');
$old=array_replace($row,['approvedAt'=>gmdate('c',time()-90000)]);
check(huPublicJobProjection([$old],time(),false,null)===[],'24 hours never auto-publishes without consent');
$national=array_replace($old,['nationalVisibility'=>true]);
check(count(huPublicJobProjection([$national],time(),false,null))===1,'consented nationwide after 24h');
$clock=1800000000;
foreach([24,48] as $hours){
    $chosen=huLiveLaunchJobInput(array_replace($input,['priorityHours'=>(string)$hours]),$account,[$category]);
    check($chosen['priorityHours']===$hours,'priority choice stored as integer');
    $timed=array_replace($row,['approvedAt'=>gmdate('c',$clock),'priorityHours'=>$hours,'nationalVisibility'=>true]);
    $before=huPublicJobProjection([$timed],$clock+$hours*3600-1,false,'qa-worker',true)[0];
    check($before['restricted']===true&&!isset($before['contact']),'contact withheld one second before chosen boundary');
    $after=huPublicJobProjection([$timed],$clock+$hours*3600,false,'qa-worker',true)[0];
    check($after['restricted']===false&&$after['contact']===['whatsapp'=>'+36301234567'],'only chosen contacts released exactly at chosen boundary');
    check(huJobMayMessage($after,['id'=>'qa-worker']),'verified non-master may message after boundary with consent');
    check(!huJobMayMessage($after,null),'anonymous visitors cannot submit messages');
    check(!huJobMayMessage($after,['id'=>'qa-owner'],true),'poster cannot message own job');
    $closedMessages=array_replace($after,['allowMessages'=>false]);
    check(!huJobMayMessage($closedMessages,['id'=>'qa-master']),'message opt-out enforced even for masters');
    $immediate=huPublicJobProjection([$timed],$clock,true,'qa-master',true)[0];
    check(!$immediate['restricted']&&isset($immediate['contact']['whatsapp'])&&huJobMayMessage($immediate,['id'=>'qa-master']),'master immediately sees contacts and can message with consent');
    check(!huPublicJobProjection([$timed],$clock,false,'qa-owner',true)[0]['restricted'],'poster can view own job during priority');
    $notPublic=array_replace($timed,['nationalVisibility'=>false]);
    check(huPublicJobProjection([$notPublic],$clock+$hours*3600+1,false,null,true)[0]['restricted'],'expiry alone does not override publication consent');
}
$fortyEight=array_replace($row,['approvedAt'=>gmdate('c',$clock),'priorityHours'=>48,'nationalVisibility'=>true]);
check(huPublicJobProjection([$fortyEight],$clock+25*3600,false,null,true)[0]['restricted'],'48h selection stays protected after 24h');
$legacy=$row;unset($legacy['priorityHours']);
check(huJobPriorityHours($legacy)===24,'existing rows keep former 24h priority');
check(huLiveLaunchJobInput(array_replace($input,['allowMessages'=>false]),$account,[$category])['allowMessages']===false,'message opt-out persisted');
check(huPublicJobProjection([array_replace($national,['approved'=>false])],time(),true,null)===[],'moderation retained');
check(huPublicJobProjection([array_replace($national,['submissionPending'=>true])],time(),true,null)===[],'pending hidden');
$other=array_replace($national,['id'=>124,'county'=>'Pest','city'=>'Érd']);
$visible=huPublicJobProjection([$national,$other],time(),false,null);
$filtered=huJobFilter($visible,['county'=>'Fejér','city'=>'Aba','category'=>(string)$category['id'],'newOnly'=>'1'],time());
check(count($filtered)===1,'combined county city category new filtering');
$map=huJobMap($filtered);
check($map['total']===1&&array_values(array_filter($map['counties'],fn($r)=>$r['county']==='Fejér'))[0]['cities'][0]['count']===1,'same filtered rows drive town map counts');
check(huJobMap($guest)['total']===0,'map never leaks restricted location');
$pages=array_map(static fn($id)=>['id'=>$id],range(1,45));
$first=huJobPage($pages,1);$second=huJobPage($pages,2);$last=huJobPage($pages,3);
check(count($first['jobs'])===20&&$first['jobs'][0]['id']===1&&$first['pagination']['hasNext'],'first twenty immediately without filters');
check(count($second['jobs'])===20&&$second['jobs'][0]['id']===21&&$second['pagination']['hasPrevious'],'next twenty without duplicates');
check(count($last['jobs'])===5&&$last['jobs'][0]['id']===41&&!$last['pagination']['hasNext'],'last partial page');
check(huJobPage([],1)['pagination']['from']===0&&!huJobPage([],1)['pagination']['hasNext'],'empty pagination has no next');
check(huJobPage($pages,999)['pagination']['page']===3,'out of range clamps after filtering');
check(huJobPage(array_slice($pages,0,20),1)['pagination']['pages']===1,'exactly twenty is one page');
check(count(huJobFilter($visible,[],time()))===count($visible),'no mandatory county or category');
echo "PASS $count HU job validation, ownership, contact privacy, 24h access, consent and map/filter/pagination checks\n";
