<?php
declare(strict_types=1);
define('HU_PUBLIC_MASTERS_LIBRARY_ONLY',true);
require __DIR__.'/../../artifacts/szakmester/public/php/hu-master-trial-listings.php';
require __DIR__.'/../../artifacts/szakmester/public/php/hu-public-masters.php';
function checkTrial(bool $ok,string $message): void {
    if (!$ok) throw new RuntimeException($message);
    echo 'PASS '.$message."\n";
}
$root=__DIR__.'/../../artifacts/szakmester/public';
$catalog=json_decode((string)file_get_contents($root.'/data/hu-master-trial-settlements.json'),true,32,JSON_THROW_ON_ERROR);
$rows=huMasterTrialRows($root);$public=huPublicMasterRows($rows,[]);
$local=array_values(array_filter($public,static fn($row)=>$row['originCountry']==='HU'));
$foreign=array_values(array_filter($public,static fn($row)=>$row['originCountry']!=='HU'));
checkTrial(count($local)===$catalog['settlementCount']&&count($local)>=3155,'one domestic public trial per municipality');
checkTrial(count(array_unique(array_column($local,'city')))===count($local),'no duplicate or missing municipality');
checkTrial(count(array_unique(array_column($local,'county')))===20,'all 19 counties and Budapest covered');
checkTrial(count($foreign)===11&&count(array_unique(array_column($foreign,'originCountry')))===11,'11 foreign advertiser countries have separate HU-publication trial profiles');
checkTrial(count(array_unique(array_column($public,'id')))===count($public),'stable unique profile identifiers');
$byCity=array_column($local,null,'city');
foreach ($catalog['settlements'] as $town) {
    checkTrial(isset($byCity[$town['city']])&&$byCity[$town['city']]['county']===$town['county']
        &&$byCity[$town['city']]['zipCodes']===$town['zips'],'coverage: '.$town['city']);
}
foreach ($public as $row) {
    if ($row['isTest']!==true||$row['isRealMember']!==false||$row['countInRealStatistics']!==false
        ||$row['inquiryAvailable']!==false||$row['canSendMessages']!==false
        ||$row['canOrder']!==false||$row['canRent']!==false||$row['email']!==''||$row['phones']!==[])
        throw new RuntimeException('Trial could be treated as real or contacted');
}
checkTrial(true,'all test profiles stay fictional, uncontactable and separate from real registrations');
checkTrial(count($byCity['Budapest']['zipCodes'])>=23,'Budapest district postcodes remain searchable');
if (in_array('--json',$argv,true)) file_put_contents('php://stderr',json_encode(['records'=>$public],JSON_UNESCAPED_UNICODE|JSON_THROW_ON_ERROR));
