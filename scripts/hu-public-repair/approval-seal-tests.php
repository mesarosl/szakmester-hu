<?php
declare(strict_types=1);
require __DIR__.'/../../artifacts/szakmester/public/php/hu-ad-profile-core.php';
$base=['kind'=>'master','category'=>'','categorySlug'=>'','aliases'=>[],'subcategories'=>[],'description'=>''];
$cases=[
    ['master',['approved'=>true],true],
    ['master',['approved'=>false,'approvedAt'=>'2026-10-01'],false],
    ['master',[],false],
    ['master',['approved'=>true,'isTest'=>true],false],
    ['master',['approved'=>true,'isFictional'=>true],false],
    ['master',['approved'=>true,'isDemo'=>true],false],
    ['platform',['publicStatus'=>'published','approvedAt'=>'2026-10-01'],true],
    ['platform',['publicStatus'=>'draft','approvedAt'=>'2026-10-01'],false],
    ['platform',['publicStatus'=>'published'],false],
    ['platform',['publicStatus'=>'published','approvedAt'=>'2026-10-01','isDemo'=>true],false],
];
foreach($cases as [$kind,$row,$expected]){
    $result=huAdEnrich(array_replace($base,['kind'=>$kind]),$row);
    if($result['verification']['approved']!==$expected)throw new RuntimeException('Incorrect approval state');
}
echo "PASS server-owned approval, unpublished/missing approval and fictional/demo exclusions\n";
$own=huAdEnrich(array_replace($base,['kind'=>'platform']),[]);
if(!str_ends_with($own['websiteScreenshotUrl'],'szakmester-magyarorszag-weboldal-fooldal-20261117.webp'))
    throw new RuntimeException('Own website visual missing');
$member=huAdEnrich($base,[]);
if($member['websiteScreenshotUrl']!=='')throw new RuntimeException('Own website image leaked into member ad');
echo "PASS own homepage preview and member isolation\n";
if(($own['phoneContacts'][0]['name']??'')!=='Szakmester')throw new RuntimeException('Own contact name missing');
require_once __DIR__.'/../../artifacts/szakmester/public/php/master-public-profile-fields.php';
$public=masterPublicProfileContacts(['phoneContacts'=>[['number'=>'+3612345678','name'=>'Public company','whatsapp'=>true]],
    'visibility'=>['phone'=>true,'whatsapp'=>true]]);
if(($public[0]['name']??'')!=='Public company')throw new RuntimeException('Public contact name lost');
$private=masterPublicProfileContacts(['phoneContacts'=>[['number'=>'+3612345678','name'=>'PRIVATE']],
    'visibility'=>['phone'=>false,'whatsapp'=>false,'viber'=>false]]);
if($private!==[])throw new RuntimeException('Private contact name leaked');
echo "PASS public contact names and visibility boundaries\n";
foreach (['','   ','Public company'] as $name) {
    $listing=['phoneContacts'=>[['number'=>'+3612345678','name'=>$name]],'visibility'=>['phone'=>true]];
    masterPublicProfileNormalize($listing);
    $roundtrip=json_decode(json_encode($listing),true);
    $projected=masterPublicProfileContacts($roundtrip);
    if(($projected[0]['name']??null)!==trim($name))throw new RuntimeException('Optional name changed during normalization or publication');
}
echo "PASS blank, whitespace-only and named optional contacts survive normalization and publication\n";
