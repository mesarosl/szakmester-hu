<?php
// Isolated loopback-only test router. Never included in the public release.
declare(strict_types=1);
if(PHP_SAPI!=='cli-server' || ($_SERVER['REMOTE_ADDR'] ?? '')!=='127.0.0.1') {http_response_code(404);exit;}
require __DIR__.'/PremiumShopMedia.php';
$dir=sys_get_temp_dir().'/shop-upload-test-'.bin2hex(random_bytes(10));
mkdir($dir,0700);
try {
    $images=PremiumShopMedia::uploads($_FILES['images'] ?? [],$dir,$_POST['type'] ?? 'SALE','MUNKAVÉDELEM','Acélbetétes cipő');
    $verified=true;
    foreach($images as $image) {
        $path=$dir.'/'.$image['mediaKey'].'/'.$image['name'];
        $verified=$verified && is_file($path) && (new finfo(FILEINFO_MIME_TYPE))->file($path)==='image/webp'
            && (fileperms($path)&0777)===0600;
    }
    header('Content-Type: application/json');
    echo json_encode(['ok'=>true,'verified'=>$verified,'images'=>$images],JSON_UNESCAPED_UNICODE);
} catch(InvalidArgumentException $error) {
    http_response_code(422);header('Content-Type: application/json');echo '{"ok":false}';
} finally {
    foreach(glob($dir.'/*',GLOB_ONLYDIR) ?: [] as $path)PremiumShopMedia::remove($dir,[['mediaKey'=>basename($path)]]);
    rmdir($dir);
}
