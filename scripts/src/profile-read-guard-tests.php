<?php
declare(strict_types=1);
require __DIR__.'/../../artifacts/szakmester/public/php/profile-read-guard.php';
$root=sys_get_temp_dir().'/profile-guard-'.bin2hex(random_bytes(5));mkdir($root);
function check(bool $ok,string $name):void{if(!$ok)throw new RuntimeException($name);echo "PASS: $name\n";}
function busy(callable $f,string $name):void{try{$f();}catch(RuntimeException $e){check(true,$name);return;}throw new RuntimeException($name);}
$source=$root.'/source.json';file_put_contents($source,'[{"visible":true}]');
$calls=0;$build=function()use(&$calls):array{$calls++;return [['percent'=>80]];};
$get=fn()=>ProfileReadGuard::projection($root,'one-owner',[$source],$root.'/source.lock',$build);
check($get()===[['percent'=>80]]&&$calls===1,'cold public projection');
for($i=0;$i<1000;$i++)checkQuiet($get()===[['percent'=>80]]);
check($calls===1,'1000 warm reads do not decode or build source');
function checkQuiet(bool $ok):void{if(!$ok)throw new RuntimeException('Incorrect warm value');}
$temp=$root.'/next';file_put_contents($temp,'[{"visible":false}]');rename($temp,$source);
$get();check($calls===2,'privacy mutation invalidates cache in same second');
$writer=fopen($root.'/source.lock','c');flock($writer,LOCK_EX);
busy($get,'writer contention never serves earlier public projection');flock($writer,LOCK_UN);fclose($writer);
$slots=[];for($i=0;$i<4;$i++)$slots[]=ProfileReadGuard::admit($root);
$start=microtime(true);busy(fn()=>ProfileReadGuard::admit($root),'fifth heavy read fails without waiting');
check(microtime(true)-$start<0.1,'admission is nonblocking');
foreach($slots as$s){flock($s,LOCK_UN);fclose($s);}
$s=ProfileReadGuard::admit($root);flock($s,LOCK_UN);fclose($s);check(true,'capacity restored');
busy(fn()=>ProfileReadGuard::json($source,2),'oversized file rejected before decoding');
$old=ini_get('memory_limit');ini_set('memory_limit','32M');
busy(fn()=>ProfileReadGuard::budget(4*1024*1024),'memory budget rejects risky allocation before OOM');
ini_set('memory_limit',$old);
check(ProfileReadGuard::busy('DE')['error']!==ProfileReadGuard::busy('HU')['error'],'localized busy response');
foreach(glob($root.'/*')as$p)unlink($p);rmdir($root);
