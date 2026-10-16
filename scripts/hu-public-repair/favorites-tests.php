<?php
declare(strict_types=1);
require __DIR__.'/../../artifacts/szakmester/public/php/master-favorites-core.php';
function check(bool $condition,string $message): void { if(!$condition)throw new RuntimeException($message);echo "PASS $message\n"; }
$directory=sys_get_temp_dir().'/master-favorites-test-'.bin2hex(random_bytes(8));
mkdir($directory,0700);
try {
    $add=static function(array &$ids):array {$ids['master:approved-one']='2026-10-17T00:00:00Z';return [array_keys($ids),true];};
    $read=static fn(array &$ids):array=>[array_keys($ids),false];
    check(smFavoritesStore($directory,'account-a',$add)===['master:approved-one'],'actual favorite write');
    check(smFavoritesStore($directory,'account-a',$read)===['master:approved-one'],'saved favorite survives fresh read');
    check(smFavoritesStore($directory,'account-b',$read)===[],'another account cannot see saved IDs');
    check(smFavoritesStore($directory,'account-a',$add)===['master:approved-one'],'repeated add is idempotent');
    smFavoritesStore($directory,'account-a',static function(array &$ids):array {unset($ids['master:approved-one']);return [[],true];});
    check(smFavoritesStore($directory,'account-a',$read)===[],'explicit removal persists');
    check(smFavoriteId('platform:PADS-HU-S-166')&&!smFavoriteId('../private')&&!smFavoriteId(['master:99']),'strict identifier validation');
    $path=$directory.'/master-favorites-'.hash('sha256','account-a').'.json';
    check((fileperms($path)&0777)===0600,'private owner-only file permissions');
    file_put_contents($path,'corrupt original');
    $refused=false;
    try {smFavoritesStore($directory,'account-a',$add);}catch(Throwable $error){$refused=true;}
    check($refused&&file_get_contents($path)==='corrupt original','corrupt storage is never silently reset or overwritten');
    $endpoint=file_get_contents(__DIR__.'/../../artifacts/szakmester/public/php/szakmester_favorit_motor.php');
    check(str_contains($endpoint,'workerValidCsrf(')&&str_contains($endpoint,'workerAccountSameOriginRequest('),'existing CSRF and same-origin guards are required');
    check(str_contains($endpoint,"workerCurrentAccount('master')")&&str_contains($endpoint,"workerCurrentAccount('worker')"),'existing verified account sessions reused, no caller-owned identity');
    check(str_contains($endpoint,'huPublicPublishedRecords()'),'add and list use current approved public projections');
} finally {foreach(glob($directory.'/*')as$file)unlink($file);rmdir($directory);}
