<?php
declare(strict_types=1);
require __DIR__.'/../../artifacts/szakmester/public/php/platform-category-ads-core.php';
$root=sys_get_temp_dir().'/platform-ad-test-'.bin2hex(random_bytes(6));mkdir($root,0700);mkdir($root.'/admin-data',0700);mkdir($root.'/images',0700);mkdir($root.'/images/platform-category-ads',0700);
$_SERVER['HTTP_HOST']='www.szakmester.hu';
$row=['id'=>'PADS-HU-C-116','source'=>'platform','country'=>'hu','status'=>'approved','imageFile'=>'platform_szakmester_hu_test_category_europa_ab123456.webp','title'=>'Original title','body'=>'Original safe platform description.','steps'=>[]];
file_put_contents($root.'/admin-data/platform-category-ads.json',json_encode(['version'=>1,'records'=>[$row],'audit'=>[]]));
function assertAd(bool $value,string $why):void{if(!$value)throw new RuntimeException($why);}
$state=platformAdState($root,'hu');assertAd($state['progress']['ready']===0&&$state['progress']['published']===0,'Missing image falsely published');
file_put_contents(platformAdImagePath($root,$row),'synthetic-test-only');
$state=platformAdState($root,'hu');assertAd($state['progress']['published']===1,'Ready record invisible');
try{platformAdState($root,'ro');throw new RuntimeException('Foreign country accepted');}catch(InvalidArgumentException $e){}
$input=['id'=>$row['id'],'country'=>'hu','title'=>'Edited safe platform title','body'=>'Updated safe platform description, still a platform advertisement.','status'=>'paused','revision'=>$state['revision']];
$saved=platformAdSave($root,'hu',$input,'QA');assertAd($saved['progress']['published']===0&&$saved['records'][0]['body']===$input['body'],'Save/pause not persisted');
assertAd(count($saved['audit'])===1,'No save audit');
try{platformAdSave($root,'hu',$input,'QA');throw new RuntimeException('Stale revision accepted');}catch(InvalidArgumentException $e){}
$input['revision']=$saved['revision'];$input['title']='<script>bad</script>';
try{platformAdSave($root,'hu',$input,'QA');throw new RuntimeException('Unsafe content accepted');}catch(InvalidArgumentException $e){}
echo "Platform ads: country boundaries, truthful media/publication counts, save/pause, audit, stale revision and safe text checks passed.\n";
$metadata=['revision'=>$saved['revision'],'metadataUpdates'=>[['id'=>$row['id'],'categoryName'=>'Autóbontó','city'=>'Budapest','latitude'=>47.4979,'longitude'=>19.0402,'categoryBrowser'=>'Kategóriák és alkategóriák']]];
$new=platformAdSave($root,'hu',$metadata,'QA');
assertAd($new['records'][0]['city']==='Budapest'&&$new['records'][0]['status']==='paused'&&$new['records'][0]['body']===$saved['records'][0]['body'],'Metadata clobbered owner edits/status');
try{platformAdSave($root,'hu',$metadata,'QA');throw new RuntimeException('Stale bulk revision accepted');}catch(InvalidArgumentException $e){}
$metadata['revision']=$new['revision'];$metadata['metadataUpdates'][0]['id']='PADS-RO-C-116';
try{platformAdSave($root,'hu',$metadata,'QA');throw new RuntimeException('Foreign bulk record accepted');}catch(InvalidArgumentException $e){}
assertAd(platformAdRead($root)['revision']===$new['revision'],'Rejected batch modified store');
echo "Atomic native-name/capital metadata: preserves owner edits, pause state, stale guard and foreign-record rejection.\n";
