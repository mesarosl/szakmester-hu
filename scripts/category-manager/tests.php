<?php
declare(strict_types=1);
require __DIR__ . '/CategoryUpdateController.php';
$root=sys_get_temp_dir().'/category-manager-tests-'.bin2hex(random_bytes(5));
mkdir($root); mkdir($root.'/data'); mkdir($root.'/admin-data');
function put(string $file, array $data): void { global $root; file_put_contents($root.'/'.$file,json_encode($data,JSON_UNESCAPED_UNICODE)); }
function check(bool $condition,string $name): void { if(!$condition) throw new RuntimeException($name); echo "PASS: $name\n"; }
function blocked(callable $fn,string $name): void { try{$fn();}catch(InvalidArgumentException|DomainException $e){check(true,$name);return;}throw new RuntimeException('Accepted invalid mutation: '.$name); }
put('data/categories.json',[
 ['id'=>1,'name'=>'Építő','slug'=>'epito','group'=>'haz','sortOrder'=>1,'isActive'=>true,'icon'=>'keep.svg'],
 ['id'=>2,'name'=>'Szerelő','slug'=>'szerelo','group'=>'auto','sortOrder'=>2,'isActive'=>true],
]);
put('admin-data/subcategories.json',[['id'=>5,'slug'=>'szigeteles','parentSlug'=>'epito','name'=>'Szigetelés','sortOrder'=>1,'isActive'=>true]]);
put('data/category-pages.json',[['id'=>1,'slug'=>'epito','name'=>'Építő','metaTitle'=>'Régi cím','servicesOffered'=>'Megőrzött szolgáltatások']]);
put('data/worker-professions.json',[['id'=>50,'name'=>'Építő','slug'=>'epito-munkas','group'=>'haz','sortOrder'=>1,'isActive'=>true,'professionCode'=>'approved-code']]);
put('data/worker-profession-specialties.json',[]);
put('data/map-finder-config.json',[]); // Realistic object config is a special file, not a list.
file_put_contents($root.'/data/map-finder-config.json',json_encode(['site'=>'szakmester','codes'=>['hu'],'variants'=>['hu'=>['categories'=>[
 ['id'=>'epito','name'=>'Építő','aliases'=>['1','epito']],['id'=>'szerelo','name'=>'Szerelő','aliases'=>['2','szerelo']]
]]]]));
file_put_contents($root.'/sitemap.xml','<?xml version="1.0"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>https://www.szakmester.hu/eredeti-oldal</loc></url><url><loc>https://www.szakmester.hu/kategoria/epito</loc></url></urlset>');
file_put_contents($root.'/admin-data/profiles.json','DO NOT MODIFY');
$c=new CategoryUpdateController($root,'www.szakmester.hu');
$first=$c->snapshot('master','hu');
$node=current(array_filter($first['nodes'],fn($n)=>$n['key']==='category:1'));
$fields=array_intersect_key($node,array_flip(['name','slug','group','parentSlug','sortOrder','isActive','metaTitle','metaDescription','shortDescription','longDescription']));
$fields['name']='Új Építő';$fields['slug']='Új / Építő!!!';$fields['metaTitle']='Új egyedi meta';$fields['longDescription']='Részletes valódi leírás';
$request=['catalogue'=>'master','locale'=>'hu','revision'=>$first['revision'],'operation'=>'save','key'=>'category:1','fields'=>$fields];
$after=$c->mutate($request);
$saved=current(array_filter($after['nodes'],fn($n)=>$n['key']==='category:1'));
check($saved['slug']==='uj-epito' && $saved['metaTitle']==='Új egyedi meta','name, slug normalization and SEO persist');
check($c->snapshot('master','hu')['revision']===$after['revision'],'POST and later GET revisions agree');
check(file_get_contents($root.'/admin-data/profiles.json')==='DO NOT MODIFY','profiles are never modified');
$rows=json_decode(file_get_contents($root.'/data/categories.json'),true);
check($rows[0]['icon']==='keep.svg' && $rows[0]['referenceSlug']==='epito','unknown fields and immutable reference preserved');
$child=current(array_filter($after['nodes'],fn($n)=>$n['kind']==='subcategory'));
check($child['parentSlug']==='uj-epito','children follow parent slug edits');
$cfg=json_decode(file_get_contents($root.'/data/map-finder-config.json'),true);
check($cfg['variants']['hu']['categories'][0]['id']==='epito' && in_array('uj-epito',$cfg['variants']['hu']['categories'][0]['aliases'],true),'home search retains old IDs and gains new URL aliases');
check(count($cfg['variants']['hu']['categories'])===2,'untouched home search choices remain present');
$xml=file_get_contents($root.'/sitemap.xml');
check(str_contains($xml,'/eredeti-oldal') && str_contains($xml,'/kategoria/uj-epito') && !str_contains($xml,'<loc>https://www.szakmester.hu/kategoria/epito</loc>'),'sitemap preserves unrelated URLs and updates changed paths');
blocked(fn()=>$c->mutate($request),'stale revisions rejected');
$duplicate=$request;$duplicate['revision']=$after['revision'];$duplicate['fields']['name']='Szerelő';
blocked(fn()=>$c->mutate($duplicate),'normalized duplicate name rejected');
$collision=$request;$collision['revision']=$after['revision'];$collision['fields']['slug']='szerelo';
blocked(fn()=>$c->mutate($collision),'duplicate slug rejected');
$delete=['catalogue'=>'master','locale'=>'hu','revision'=>$after['revision'],'operation'=>'delete','key'=>'category:1','confirmation'=>'DELETE'];
blocked(fn()=>$c->mutate($delete),'parent with active children cannot be deleted');
$self=$request;$self['revision']=$after['revision'];$self['fields']['parentSlug']='uj-epito';
blocked(fn()=>$c->mutate($self),'self-parenting rejected');
blocked(fn()=>$c->snapshot('worker','de'),'cross-country language rejected');
$worker=$c->snapshot('worker','hu');
$wf=$fields;$wf['name']='Építő';$wf['slug']='masik-epito';
$add=['catalogue'=>'worker','locale'=>'hu','revision'=>$worker['revision'],'operation'=>'save','fields'=>$wf];
blocked(fn()=>$c->mutate($add),'worker duplicates checked independently');
$wf['name']='Eperszedő';$wf['slug']='eper szedő';$add['fields']=$wf;
$wa=$c->mutate($add);$new=current(array_filter($wa['nodes'],fn($n)=>$n['slug']==='eper-szedo'));
check($new!==false && count($wa['nodes'])===2,'worker append keeps existing professions');
check(!str_contains((string)file_get_contents($root.'/sitemap-category-manager.xml'),'/munkas-szakma/'),'HU worker catalogue creates no public sitemap pages');
check(str_contains((string)file_get_contents($root.'/sitemap.xml'),'/eredeti-oldal'),'internal worker edits preserve existing public pages');
$moved=$request;$moved['revision']=$after['revision'];$moved['fields']['group']='egyeb';$moved['fields']['parentSlug']='szerelo';
$moved['fields']['slug']='uj-epito';
$ma=$c->mutate($moved);
$m=current(array_filter($ma['nodes'],fn($n)=>$n['key']==='category:1'));
check($m['group']==='auto' && $m['parentSlug']==='szerelo','parent dropdown derives correct group');
$latest=$c->snapshot('worker','hu');
$delete=['catalogue'=>'worker','locale'=>'hu','revision'=>$latest['revision'],'operation'=>'delete','key'=>$new['key'],'confirmation'=>'DELETE'];
$deleted=$c->mutate($delete);
check(!current(array_filter($deleted['nodes'],fn($n)=>$n['key']===$new['key']))['isActive'],'deletion is an archived tombstone');
check(is_file($root.'/admin-data/category-manager-history.json'),'protected audit history written');
check(!is_file($root.'/admin-data/category-manager-journal.json'),'successful transaction removes pending journal');
$all=$c->snapshot('master','hu');
$keys=array_reverse(array_column($all['nodes'],'key'));
$ordered=$c->mutate(['catalogue'=>'master','locale'=>'hu','revision'=>$all['revision'],'operation'=>'reorder','keys'=>$keys]);
check(count($ordered['nodes'])===3 && $ordered['revision']===$c->snapshot('master','hu')['revision'],'category and subcategory ordering accepts full UI keys');
mkdir($root.'/data-de');mkdir($root.'/admin-data-de');mkdir($root.'/data-at');mkdir($root.'/admin-data-at');
put('data-de/categories.json',[['id'=>1,'name'=>'Bauer','slug'=>'bauer','group'=>'haz','sortOrder'=>1,'isActive'=>true]]);
put('data-at/categories.json',[['id'=>1,'name'=>'Baumeister AT','slug'=>'bauer','group'=>'haz','sortOrder'=>1,'isActive'=>true]]);
put('data/map-finder-config.json',['variants'=>[
 'de'=>['categories'=>[['id'=>'bauer','name'=>'Bauer','aliases'=>['1','bauer']]]],
 'at'=>['categories'=>[['id'=>'bauer','name'=>'Baumeister AT','aliases'=>['1','bauer']]]]
]]);
$de=new CategoryUpdateController($root,'fachmeister.eu');
$ds=$de->snapshot('master','de');$df=$ds['nodes'][0];$df['name']='Neuer Baumeister';$df['slug']='neuer-baumeister';
$de->mutate(['catalogue'=>'master','locale'=>'de','revision'=>$ds['revision'],'operation'=>'save','key'=>$df['key'],'fields'=>$df]);
$dc=json_decode(file_get_contents($root.'/data/map-finder-config.json'),true);
check($dc['variants']['de']['categories'][0]['name']==='Neuer Baumeister' && $dc['variants']['at']['categories'][0]['name']==='Baumeister AT','country search updates only its own variant');
check(json_decode(file_get_contents($root.'/data-at/categories.json'),true)[0]['name']==='Baumeister AT','default admin targets its primary native catalogue without touching other countries');
mkdir($root.'/data-rs');mkdir($root.'/admin-data-rs');
put('data-rs/categories.json',[['id'=>1,'name'=>'Stolar','slug'=>'stolar','group'=>'haz','sortOrder'=>1,'isActive'=>true,'names'=>['rs-lat'=>'Stolar','rs-cyr'=>'Столар']]]);
put('data-rs/category-pages.json',[['id'=>1,'slug'=>'stolar','metaTitle'=>'Latinski naslov','shortDescription'=>'Latinski opis']]);
$rs=new CategoryUpdateController($root,'mojmajstor.eu','rs-cyr');
$rc=$rs->snapshot('master','rs-cyr');$rf=$rc['nodes'][0];$rf['metaTitle']='Ћирилични наслов';
$rs->mutate(['catalogue'=>'master','locale'=>'rs-cyr','revision'=>$rc['revision'],'operation'=>'save','key'=>$rf['key'],'fields'=>$rf]);
check($rs->snapshot('master','rs-lat')['nodes'][0]['metaTitle']==='Latinski naslov','first Cyrillic SEO edit preserves pre-existing Latin SEO');
echo "All category manager tests passed.\n";
