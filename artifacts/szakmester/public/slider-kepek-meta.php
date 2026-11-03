<?php
declare(strict_types=1);

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');header('X-Robots-Tag: noindex');
header('X-Content-Type-Options: nosniff');
require_once __DIR__.'/services/HuSliderSeo.php';
try{
    $host=strtolower(explode(':',$_SERVER['HTTP_HOST']??'')[0]);
    $path=$_GET['path']??null;
    if(!in_array($host,['szakmester.hu','www.szakmester.hu'],true)||!is_string($path)||strlen($path)>400||!HuSliderSeo::publicPath($path)){
        http_response_code(404);echo '{"error":"Not a public slider page"}';exit;
    }
    if(($_SERVER['REQUEST_METHOD']??'GET')!=='GET'){http_response_code(405);echo '{"error":"Read only"}';exit;}
    echo json_encode(['path'=>$path,'images'=>HuSliderSeo::images($path)],JSON_UNESCAPED_UNICODE|JSON_UNESCAPED_SLASHES|JSON_THROW_ON_ERROR);
}catch(Throwable $error){http_response_code(503);echo '{"error":"Public slider images temporarily unavailable"}';}
