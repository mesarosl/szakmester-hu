<?php
declare(strict_types=1);
require_once __DIR__ . '/CategoryPatch.php';
use Szakmester\CategoryExtension\CategoryPatch;
$source = json_decode(file_get_contents(__DIR__ . '/approved.json'), true, 512, JSON_THROW_ON_ERROR);
$nodes=[];
foreach ($source['groups'] as $group=>$names) foreach ($names as $name) $nodes[]=[
    'key'=>'category:'.CategoryPatch::slug($name),'name'=>$name,'slug'=>CategoryPatch::slug($name),'group'=>$group,'kind'=>'category'];
foreach ($source['children'] as $parent=>$names) foreach ($names as $name) $nodes[]=[
    'key'=>'child:'.$parent.':'.CategoryPatch::slug($name),'name'=>$name,'slug'=>CategoryPatch::slug($name),'parentSlug'=>$parent,'kind'=>'child'];
$dictionary=[];
foreach($nodes as $n)$dictionary[$n['key']]=['name'=>$n['name'],'slug'=>$n['slug'],'shortDescription'=>'Fixture short',
    'description'=>'Fixture long','metaTitle'=>'Fixture title','metaDescription'=>'Fixture meta','keywords'=>'Fixture'];
$payload=['nodes'=>$nodes,'translations'=>['hu'=>$dictionary,'pl'=>$dictionary,'de'=>$dictionary],'aliases'=>$source['existingAliases']];
$parents=[];$id=1;
foreach(['Asztalos','Ács','Bádogos','Kőműves','Autószerelő'] as $name)$parents[]=[
    'id'=>$id++,'name'=>$name,'slug'=>CategoryPatch::slug($name).'-admin-url','group'=>'haz','isActive'=>true,'sortOrder'=>9];
$parents[]=['id'=>20,'name'=>'Virágkötő és virágüzlet','slug'=>'viragkoto-es-viraguzlet','group'=>'egyeb','isActive'=>true,'sortOrder'=>8,'metaTitle'=>'Admin title'];
$r=CategoryPatch::build($parents,[],[],$payload);
if(count($r['mapping'])!==121 || count($r['children'])!==41)throw new RuntimeException('All exact entries required');
foreach($parents as $i=>$old)foreach($old as $k=>$v)if($r['categories'][$i][$k]!==$v)throw new RuntimeException('Existing data changed');
$again=CategoryPatch::build($r['categories'],$r['children'],$r['pages'],$payload);
if($r['categories']!==$again['categories']||$r['children']!==$again['children']||$r['pages']!==$again['pages'])throw new RuntimeException('Patch not idempotent');
if($r['children'][0]['parentSlug']!=='asztalos-admin-url'||$r['children'][0]['parent_id']!==1)throw new RuntimeException('Edited parent URL was not preserved');
$bad=$parents;$bad[0]['isActive']=false;
try{CategoryPatch::build($bad,[],[],$payload);throw new LogicException('Paused parent accepted');}catch(RuntimeException $e){}
echo "PASS: 121 exact entries, 41 children, edited parent URLs, immutable old fields, aliases and idempotency.\n";
