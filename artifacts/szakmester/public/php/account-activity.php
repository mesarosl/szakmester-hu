<?php
declare(strict_types=1);
require_once __DIR__.'/hu-live-launch.php';
require_once __DIR__.'/account-activity-core.php';
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, private');
header('Vary: Cookie');
header('X-Content-Type-Options: nosniff');
header('X-Robots-Tag: noindex, nofollow');
try{
    if(($_SERVER['REQUEST_METHOD']??'')!=='GET'){http_response_code(405);echo '{"error":"METHOD"}';exit;}
    $account=huLiveLaunchAccount(['master','worker','megrendelo']);
    if(!$account){http_response_code(401);echo '{"error":"LOGIN"}';exit;}
    echo json_encode(['ok'=>true,'account'=>$account,'csrfToken'=>$_SESSION['worker_csrf'],
        'contactOwner'=>'account_owner','groups'=>huActivityForAccount($account)],JSON_UNESCAPED_UNICODE|JSON_THROW_ON_ERROR);
}catch(Throwable $error){http_response_code(503);echo '{"error":"STORAGE"}';}
