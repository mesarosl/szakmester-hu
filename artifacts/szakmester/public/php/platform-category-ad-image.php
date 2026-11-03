<?php
declare(strict_types=1);

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
require_once __DIR__.'/platform-category-ads-core.php';
header('X-Content-Type-Options: nosniff');
try{
    $id=$_GET['id']??'';if(!is_string($id)||!preg_match('/^PADS-[A-Z]{2}-[CS]-[0-9]+(?:-CYR)?$/D',$id))throw new InvalidArgumentException('ID');
    $data=platformAdRead(dirname(__DIR__));$selected=null;
    foreach($data['records']as$row)if(($row['id']??'')===$id&&($row['source']??'')==='platform'){$selected=$row;break;}
    if(!$selected)throw new InvalidArgumentException('NOT_FOUND');
    platformAdCountry($selected['country']);$path=platformAdMakeImage(dirname(__DIR__),$selected);
    header('Content-Type: image/webp');header('Cache-Control: public, max-age=86400');readfile($path);
}catch(InvalidArgumentException $e){http_response_code(404);}
catch(Throwable $e){http_response_code(503);header('Content-Type: application/json');header('Cache-Control: no-store');echo json_encode(['ok'=>false,'error'=>$e->getMessage()]);}
