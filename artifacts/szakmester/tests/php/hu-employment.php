<?php
declare(strict_types=1);
require_once __DIR__.'/../../public/php/hu-employment-core.php';
function verify(bool $ok,string $why): void {if(!$ok)throw new RuntimeException($why);}
function rejects(callable $fn,string $why): void {try{$fn();}catch(InvalidArgumentException|DomainException $e){return;}throw new RuntimeException($why);}
$now=strtotime('2026-10-22T12:00:00Z');
$catalog=['categories'=>[['slug'=>'asztalos','name'=>'Asztalos']],
    'subcategories'=>[['parentSlug'=>'asztalos','slug'=>'butor','name'=>'Bútorasztalos']]];
$draft=['title'=>'Asztalost keresünk','company'=>'Teszt munkáltató','description'=>str_repeat('Műhelyben végezhető szakmai munka. ',3),
    'county'=>'Pest','city'=>'Érd','category'=>'asztalos','subcategory'=>'asztalos/butor','workType'=>'full',
    'phone'=>'','email'=>'fixture@example.invalid','consent'=>true,'expiresAt'=>'2026-11-10'];
$clean=employmentValidateOffer($draft,$now,$catalog);
verify($clean['categorySlugs']===['asztalos']&&$clean['subcategories'][0]['name']==='Bútorasztalos','Approved vocabulary normalized');
foreach (['title'=>'','description'=>'rövid','county'=>'Nem-megye','subcategory'=>'idegen/butor','category'=>'nem-engedelyezett',
    'workType'=>'salary','email'=>'bad-email','consent'=>false,'expiresAt'=>'2026-02-30'] as $key=>$bad) {
    rejects(fn()=>employmentValidateOffer(array_replace($draft,[$key=>$bad]),$now,$catalog),'Invalid '.$key.' rejected');
}
rejects(fn()=>employmentValidateOffer(array_replace($draft,['phone'=>'','email'=>'']),$now,$catalog),'At least one public contact required');
$state=['version'=>1,'offers'=>[],'untouched'=>['keep'=>true]];
$pending=employmentSubmit($state,$clean,'owner-a',$now);
verify(employmentOfferPublic($pending,$now)===null,'Pending not public');
$approved=$pending+['approvedAt'=>gmdate('c',$now)];$approved['status']='approved';
verify(employmentOfferPublic($approved,$now)!==null,'Approved consented unexpired offer public');
foreach (['status'=>'withdrawn','consent'=>false,'expiresAt'=>'2020-01-01','approvedAt'=>gmdate('c',$now+100)] as $key=>$bad) {
    verify(employmentOfferPublic(array_replace($approved,[$key=>$bad]),$now)===null,'Private, expired and future records excluded');
}
$public=employmentOfferPublic($approved,$now);
verify(!isset($public['ownerId'])&&!isset($public['reviewedBy']),'Private ownership never projected');
rejects(fn()=>employmentWithdraw($state,$pending['id'],'owner-b',$now),'Cannot withdraw someone else offer');
employmentWithdraw($state,$pending['id'],'owner-a',$now);
verify($state['offers'][$pending['id']]['status']==='withdrawn'&&$state['untouched']===['keep'=>true],'Withdrawal preserves unrelated data');
rejects(fn()=>employmentModerate($state,$pending['id'],'approve','old-version','admin',$now),'Stale moderation rejected');
$records=[];
for($i=0;$i<47;$i++)$records[]=array_replace($public,['id'=>'record-'.$i,'county'=>$i<30?'Pest':'Baranya',
    'city'=>$i<25?'Érd':($i<30?'Vác':'Pécs'),'workTypes'=>[$i%2?'part':'full'],'publishedAt'=>gmdate('c',$now-$i)]);
foreach(['seekers','offers'] as $mode){
    $filters=employmentFilters(['mode'=>$mode]);
    $first=employmentSearch($records,$filters,$catalog,$now);
    verify(count($first['items'])===20&&$first['total']===47&&$first['hasMore'],'First20, full total and next page in '.$mode);
    verify($first['stats']['total']===47&&$first['stats']['topCity']===['name'=>'Érd','count'=>25],'Stats use all47, not first20');
    verify($first['stats']['countyCounts']['Pest']===30&&$first['stats']['workTypes']['full']===24,'Map and work-type counts use full set');
    $second=employmentSearch($records,employmentFilters(['mode'=>$mode,'offset'=>'20']),$catalog,$now);
    verify(count($second['items'])===20&&!array_intersect(array_column($first['items'],'id'),array_column($second['items'],'id')),'No duplicate pagination');
    $last=employmentSearch($records,employmentFilters(['mode'=>$mode,'offset'=>'40']),$catalog,$now);
    verify(count($last['items'])===7&&!$last['hasMore'],'Final7 stops pagination');
    $filtered=employmentSearch($records,employmentFilters(['mode'=>$mode,'county'=>'Pest','city'=>'Érd','category'=>'asztalos',
        'subcategory'=>'asztalos/butor','workType'=>'full']),$catalog,$now);
    verify($filtered['total']===13&&$filtered['stats']['total']===13&&$filtered['stats']['countyCounts']['Pest']===13
        &&$filtered['stats']['workTypes']['part']===0,'All five filters combine and refresh summaries/map in '.$mode);
    $empty=employmentSearch($records,employmentFilters(['mode'=>$mode,'city'=>'Nem létező város']),$catalog,$now);
    verify($empty['total']===0&&$empty['stats']['topCity']===null&&!$empty['hasMore'],'Truthful empty state');
}
$demo=$public+['isTest'=>true];
$mixed=employmentSearch([$public,$demo],employmentFilters([]),$catalog,$now);
verify($mixed['total']===2&&$mixed['stats']['total']===1&&$mixed['stats']['demoCount']===1,'Demo is visible but never real activity');
foreach([['mode'=>'bad'],['county'=>['array']],['workType'=>'bad'],['limit'=>['20']],['offset'=>'-1']] as $bad) {
    rejects(fn()=>employmentFilters($bad),'Malformed query rejected');
}
verify(employmentFilters(['county'=>'Csongrád'])['county']==='Csongrád-Csanád','County aliases preserved');
$hiring=employmentSearch([array_replace($public,['city'=>'Vác','positions'=>1]),
    array_replace($public,['id'=>'other-offer','city'=>'Érd','positions'=>20])],employmentFilters(['mode'=>'offers']),$catalog,$now);
verify($hiring['total']===2&&$hiring['stats']['total']===21&&$hiring['stats']['topCity']===['name'=>'Érd','count'=>20]
    &&$hiring['stats']['workTypes']['full']===21,'Hiring counts use requested people, not merely advertisement count');
foreach([0,1001,[],1.5] as $bad)rejects(fn()=>employmentValidateOffer(array_replace($draft,['positions'=>$bad]),$now,$catalog),'Bad headcount rejected');
$pending2=employmentSubmit($state,$clean,'owner-a',$now);
employmentModerate($state,$pending2['id'],'approve',employmentVersion($pending2),'admin',$now,$catalog);
verify(employmentOfferPublic($state['offers'][$pending2['id']],$now)!==null,'Actual moderation function publishes a valid pending offer');
employmentModerate($state,$pending2['id'],'hide',employmentVersion($state['offers'][$pending2['id']]),'admin',$now,$catalog);
verify(employmentOfferPublic($state['offers'][$pending2['id']],$now)===null,'Admin hide removes an approved offer immediately');
$experienced=array_replace($public,['description'=>'Szakmai tapasztalattal keres munkát.','experienceCategorySlugs'=>['villanyszerelo'],
    'workerStatus'=>'retired','workCountries'=>['HU','DE'],'workCounties'=>['Baranya'],'workTypes'=>['side']]);
$extraFilters=employmentFilters(['mode'=>'seekers','professionMode'=>'experience','category'=>'villanyszerelo',
    'workerStatus'=>'retired','country'=>'DE','workCounty'=>'Baranya','workType'=>'side,part','search'=>'szakmai tapasztalat']);
verify(employmentSearch([$experienced],$extraFilters,$catalog,$now)['total']===1,
    'Existing experience profession, retired status, work country, side jobs, multiple work types and text search stay functional');
verify(employmentSearch([$experienced],array_replace($extraFilters,['workCounty'=>'Somogy']),$catalog,$now)['total']===0,
    'Existing willingness-to-work county remains distinct from the new public-residence county/city filters');
echo "PASS employment modes, full-result counts, all five combined filters, 20 pagination, privacy, consent, ownership and stale moderation.\n";
