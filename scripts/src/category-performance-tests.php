<?php
declare(strict_types=1);
require __DIR__.'/../../artifacts/szakmester/public/admin/category-manager/CategoryStore.php';
$root=sys_get_temp_dir().'/category-performance-'.bin2hex(random_bytes(5));
mkdir($root);mkdir($root.'/data');mkdir($root.'/admin-data');
$file=$root.'/data/categories.json';
file_put_contents($file,'[{"name":"First"}]');
$store=new CategoryStore($root);
$calls=0;
$build=function()use(&$calls,$file):array{$calls++;return json_decode((string)file_get_contents($file),true);};
$read=fn()=> $store->cached('master:hu',['data/categories.json'],$build);
function check(bool $ok,string $message):void{if(!$ok)throw new RuntimeException($message);echo "PASS: $message\n";}
check($read()[0]['name']==='First','cold cache builds');
check($read()[0]['name']==='First'&&$calls===1,'warm cache does not invoke source builder');
$store->lock(fn()=> $store->commit(['data/categories.json'=>[['name'=>'Other']]]));
check($read()[0]['name']==='Other'&&$calls===2,'same-size same-second mutation invalidates atomically');
check($read()[0]['name']==='Other'&&$calls===2,'new revision remains warm');
$store->cached('master:de',['data/categories.json'],$build);
check($calls===3,'locale-specific keys isolated');
$cache=$root.'/admin-data/category-cache-'.hash('sha256','master:hu').'.json';
file_put_contents($cache,'{corrupt');
$read();
check($calls===4,'corrupt cache rebuilds exactly once');
$cacheCount=count(glob($root.'/admin-data/category-cache-*.json'));
check($cacheCount===2,'bounded cache files per catalogue and locale');
$start=microtime(true);for($i=0;$i<500;$i++)$read();
echo '500 warm reads: '.round((microtime(true)-$start)*1000,2)." ms\n";
foreach(glob($root.'/admin-data/*')as$p)unlink($p);
unlink($file);rmdir($root.'/data');rmdir($root.'/admin-data');rmdir($root);
