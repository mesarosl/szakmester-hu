<?php
declare(strict_types=1);
require_once __DIR__.'/hu-live-launch.php';
require_once __DIR__.'/ad-revision-media-core.php';
try{
    if(($_SERVER['REQUEST_METHOD']??'')!=='GET'){http_response_code(405);exit;}
    $account=huLiveLaunchAccount(['master','worker','megrendelo']);
    adRevStreamImage((string)($_GET['id']??''),$account['id']??null);
}catch(Throwable $e){header('Cache-Control: no-store');header('X-Robots-Tag: noindex');http_response_code(404);exit;}
