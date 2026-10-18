<?php
declare(strict_types=1);
require __DIR__.'/../../artifacts/szakmester/public/php/map-activity-core.php';
require __DIR__.'/../../artifacts/szakmester/public/php/hu-public-jobs.php';
function check(bool $value, string $message): void { if (!$value) throw new RuntimeException($message); }
$counties=['Budapest','Pest','Baranya','Csongrád-Csanád'];
$result=huMapActivitySummary(
    [['id'=>'m1','county'=>'Pest vármegye'],['id'=>'m1','county'=>'Pest'],['id'=>'m2','county'=>'Budapest'],['id'=>'m3','county'=>'Csongrád']],
    [['id'=>'w1','workCountries'=>['HU'],'workCounties'=>['Pest','Pest']],
     ['id'=>'w2','workCountries'=>['HU'],'workCounties'=>[]],
     ['id'=>'w3','workCountries'=>['AT'],'workCounties'=>[]]],
    [['id'=>'j1','county'=>'Baranya']],$counties
);
check($result['totals']===['masters'=>3,'workers'=>3,'jobs'=>1],'Country totals / duplicates');
$rows=array_column($result['counties'],null,'county');
check($rows['Pest']['masters']===1 && $rows['Pest']['workers']===2,'Pest territorial totals');
check($rows['Csongrád-Csanád']['masters']===1,'Legacy county alias');
check($rows['Budapest']['workers']===1 && $rows['Baranya']['workers']===1,'Countrywide worker availability');
$now=time();
$job=['id'=>'safe','approved'=>true,'approvedAt'=>date('c',$now-90000),'expiresAt'=>date('c',$now+90000),
    'deadline'=>date('Y-m-d',$now+90000),'county'=>'Pest','ownerAccountId'=>'private-owner','nationalVisibility'=>true];
$hidden=$job;$hidden['id']='local';$hidden['nationalVisibility']=false;
$pending=$job;$pending['id']='pending';$pending['approved']=false;
$early=$job;$early['id']='early';$early['approvedAt']=date('c',$now-60);
$expired=$job;$expired['id']='expired';$expired['expiresAt']=date('c',$now-1);
$public=huPublicJobProjection([$job,$hidden,$pending,$early,$expired],$now,false,null);
check(count($public)===1 && $public[0]['id']==='safe','Only approved currently public jobs');
check(!isset($public[0]['ownerAccountId']),'No owner data in projection');
check(array_keys($result)===['totals','counties'],'No records/contact data in counts response');
echo "PASS: real-projection county totals, deduplication, nationwide workers, job privacy/expiry/first-day guards.\n";
