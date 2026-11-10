<?php
declare(strict_types=1);
require_once __DIR__.'/hu-live-launch.php';
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, private');
header('Vary: Cookie');
header('X-Content-Type-Options: nosniff');
header('X-Robots-Tag: noindex, nofollow');
try {
    if(($_SERVER['REQUEST_METHOD']??'')!=='GET'){http_response_code(405);echo '{"ok":false}';exit;}
    $account=huLiveLaunchAccount(['master','worker','megrendelo']);
    if(!$account){http_response_code(401);echo '{"ok":false,"code":"LOGIN"}';exit;}
    require_once __DIR__.'/account-package-access.php';
    echo json_encode(['ok'=>true,'accountId'=>$account['id'],'access'=>huAccountPackageAccess($account)],JSON_UNESCAPED_UNICODE|JSON_THROW_ON_ERROR);
} catch(Throwable $e) {
    http_response_code(503);echo '{"ok":false,"code":"STORAGE"}';
}
