<?php
declare(strict_types=1);
require_once __DIR__.'/CategorySeeder.php';
require_once __DIR__.'/CategoryHostLookup.php';
use Szakmester\CategoryExtension\CategorySeeder;
use Szakmester\CategoryExtension\CategoryHostLookup;
function checkCentral(bool $condition, string $label): void {
    if (!$condition) throw new RuntimeException($label);
    echo "PASS: $label\n";
}
$payload=json_decode((string)file_get_contents(__DIR__.'/payload.json'),true,512,JSON_THROW_ON_ERROR);
$base=[];
foreach (['asztalos'=>'Asztalos','acs'=>'Ács','badogos'=>'Bádogos','komuves'=>'Kőműves','autoszerelo'=>'Autószerelő'] as $slug=>$name) {
    $base[]=['id'=>count($base)+1,'name'=>$name,'slug'=>$slug,'group'=>$slug==='autoszerelo' ? 'auto' : 'haz','isActive'=>true,'sortOrder'=>count($base),'icon'=>'existing.svg'];
}
$first=CategorySeeder::plan($base,[],$payload);
checkCentral(count($first['categories'])===80 && count($first['children'])===41,'approved 121-entry central plan');
$categories=[...$base,...$first['categories']];
$again=CategorySeeder::plan($categories,$first['children'],$payload);
checkCentral(count($again['categories'])===80 && count($again['children'])===41,'rerun does not duplicate the pack');
$categories[5]['name']='Admin-owned name';$categories[5]['slug']='admin-owned-url';$categories[5]['isActive']=false;
$children=$first['children'];$children[0]['slug']='admin-child-url';$children[0]['parentSlug']='komuves';$children[0]['name']='Admin-owned child';
$changed=CategorySeeder::plan($categories,$children,$payload);
$match=current(array_filter($changed['categories'],fn($r)=>$r['expansionKey']===$categories[5]['expansionKey']));
checkCentral($match['slug']==='admin-owned-url' && $match['name']==='Admin-owned name' && !$match['isActive'],'admin URL, name and archival survive reseeding');
$match=current(array_filter($changed['children'],fn($r)=>$r['expansionKey']===$children[0]['expansionKey']));
checkCentral($match['slug']==='admin-child-url' && $match['parentSlug']==='komuves' && $match['name']==='Admin-owned child','admin child URL, parent and name survive reseeding');
foreach (['www.fachmeister.eu'=>'de','dobrymistrz.pl'=>'pl','masterbun.ro'=>'ro','werkbijons.eu'=>'nl','mesterek-szakemberek.hu'=>'hu'] as $host=>$market) {
    checkCentral(CategoryHostLookup::resolve(['HTTP_HOST'=>$host])===$market,'host selects only translation: '.$host);
}
checkCentral(CategoryHostLookup::resolve(['HTTP_HOST'=>'mojmajstor.eu'],'rs-cyr')==='rsCyr','Serbian script remains explicit');
$invalid=$payload;unset($invalid['translations']['pl'][$payload['nodes'][0]['key']]);
try {CategorySeeder::plan($base,[],$invalid);throw new RuntimeException('Incomplete pack accepted');}
catch (InvalidArgumentException $error) {checkCentral(true,'incomplete translations rejected before writes');}
echo "Central category tests passed.\n";
