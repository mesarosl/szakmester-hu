<?php
declare(strict_types=1);
$_SERVER['HTTP_HOST']='www.szakmester.hu';
require $argv[1].'/php/daily-tips-store.php';
function check(bool $condition,string $message): void { if(!$condition)throw new RuntimeException($message); }
$date=(new DateTimeImmutable('now',new DateTimeZone('Europe/Budapest')))->format('Y-m-d');
$id=$date.'-1';$owner='12345678-1234-1234-1234-123456789abc';
check(dt_apply(['action'=>'claim','country'=>'hu','id'=>$id,'owner'=>$owner])['claimed'],'claim');
check(!dt_apply(['action'=>'claim','country'=>'hu','id'=>$id,'owner'=>$owner])['claimed'],'double claim');
$article=['title'=>'Ellenőrzött tesztcikk','excerpt'=>'Csak elkülönített, helyi tesztadat.','body'=>str_repeat('Biztonságos helyi tesztszöveg. ',50),
 'image'=>'media/daily-tips/11111111111111111111111111111111.webp','imageAlt'=>'Helyi tesztábra','sources'=>['https://www.epa.gov/mold'],'published'=>true];
$created=dt_apply(['action'=>'create','country'=>'hu','id'=>$id,'owner'=>$owner,'article'=>$article]);
check($created['saved']&&count(dt_all('hu',true))===1,'create and public feed');
$version=$created['article']['version'];
$replacement=dt_apply(['action'=>'replace','country'=>'hu','id'=>$id,'version'=>$version,'article'=>['title'=>'Adminból javított cím']]);
check(dt_read('hu',$id)['title']==='Adminból javított cím','editable');
$conflict=false;
try{dt_apply(['action'=>'replace','country'=>'hu','id'=>$id,'version'=>$version,'article'=>['title'=>'Elavult mentés']]);}
catch(Throwable $e){$conflict=$e->getMessage()==='EDIT_CONFLICT';}
check($conflict,'stale save rejected');
check(dt_apply(['action'=>'create','country'=>'hu','id'=>$id,'owner'=>$owner,'article'=>$article])['exists'],'worker does not overwrite admin edits');
check(dt_read('hu',$id)['title']==='Adminból javított cím','admin edit preserved');
$unpublished=dt_apply(['action'=>'replace','country'=>'hu','id'=>$id,'version'=>$replacement['article']['version'],'article'=>['published'=>false]]);
check(count(dt_all('hu',true))===0,'unpublished excluded');
dt_apply(['action'=>'delete','country'=>'hu','id'=>$id,'version'=>$unpublished['article']['version']]);
check(dt_read('hu',$id)['deleted'],'deletion tombstone');
check(dt_apply(['action'=>'create','country'=>'hu','id'=>$id,'owner'=>$owner,'article'=>$article])['exists'],'deleted slot is not regenerated');
$denied=false;try{dt_market('de');}catch(Throwable $e){$denied=true;}check($denied,'country isolation');
echo "PASS: create, edit, conflict, unpublish, tombstone, repeat-run and country isolation.\n";
