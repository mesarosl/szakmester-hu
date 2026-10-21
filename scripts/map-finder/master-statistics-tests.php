<?php
require __DIR__.'/../../artifacts/szakmester/public/php/master-map-statistics.php';
$population=json_decode(file_get_contents(__DIR__.'/../../artifacts/szakmester/public/data/hu-largest-settlements.json'),true);
$now=strtotime('2026-10-21T12:00:00Z');$checks=0;
function check($condition,$message){global $checks;if(!$condition)throw new RuntimeException($message);$checks++;}
$ads=[
 ['id'=>'master:recent','county'=>'Csongrád','city'=>'Szeged','approvedAt'=>gmdate('c',$now-60)],
 ['id'=>'master:recent','county'=>'Csongrád','city'=>'Szeged','approvedAt'=>gmdate('c',$now-60)],
 ['id'=>'master:old','county'=>'Csongrád-Csanád','city'=>'Szeged','approvedAt'=>gmdate('c',$now-86401)],
 ['id'=>'master:boundary','county'=>'Baranya','city'=>'Pécs','approvedAt'=>gmdate('c',$now-86400)],
 ['id'=>'master:future','county'=>'Baranya','city'=>'Pécs','approvedAt'=>gmdate('c',$now+60)],
 ['id'=>'platform:company','county'=>'Budapest','city'=>'Budapest','approvedAt'=>gmdate('c',$now-60)],
 ['id'=>'master:trial','county'=>'Baranya','city'=>'Pécs','isTest'=>true,'approvedAt'=>gmdate('c',$now-60)],
 ['id'=>'master:another-category','advertiserId'=>'shared-account','county'=>'Pest','city'=>'Érd','approvedAt'=>gmdate('c',$now-1)],
 ['id'=>'master:first-category','advertiserId'=>'shared-account','county'=>'Pest','city'=>'Érd','approvedAt'=>gmdate('c',$now-100000)],
 ['id'=>'master:unknown-time','county'=>'Pest','city'=>'Vác'],
 ['id'=>'master:republished','county'=>'Vas','city'=>'Szombathely','firstPublishedAt'=>gmdate('c',$now-100000),'approvedAt'=>gmdate('c',$now-10)],
];
$stats=huMasterMapStatistics($ads,array_keys($population['counties']),$population,$now);
check($stats['total']===10,'Duplicate listing must count once');
check($stats['new24h']===2,'24h excludes demos/platform/future/republication and deduplicates advertisers');
check($stats['demoTotal']===1,'Demo disclosure');
check(count($stats['counties'])===20,'All regions returned');
$indexed=array_column($stats['counties'],null,'county');
check($indexed['Csongrád-Csanád']['total']===2,'Canonical county alias');
check($indexed['Csongrád-Csanád']['leadingCity']===['city'=>'Szeged','count'=>2],'Leading city aggregates trades');
check(count($indexed['Budapest']['largestCities'])===1,'Budapest is one settlement');
check($indexed['Budapest']['largestCities'][0]['count']===1,'Platform listings remain in ad totals');
foreach($stats['counties'] as $row){
 check(count($row['largestCities'])===($row['county']==='Budapest'?1:5),'Five most populous towns');
 $previous=PHP_INT_MAX;
 foreach($row['largestCities'] as $city){check($city['population']<=$previous,'Population ordering');$previous=$city['population'];check(is_int($city['count'])&&$city['count']>=0,'Public ad counts including zero');}
}
$empty=huMasterMapStatistics([],array_keys($population['counties']),$population,$now);
check($empty['new24h']===0&&$empty['total']===0,'Empty store');
check($indexed['Pest']['largestCities'][0]['city']==='Érd','Official population rank, not advertising rank');
try{huMasterMapStatistics([],array_keys($population['counties']),[],$now);check(false,'Missing population must fail');}catch(RuntimeException $e){check(true,'Missing population explicit failure');}
echo "PASS $checks master statistics checks\n";
