<?php
declare(strict_types=1);

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
require_once __DIR__.'/platform-category-ads-core.php';
header('Content-Type: application/json; charset=utf-8');header('Cache-Control: no-store');header('X-Content-Type-Options: nosniff');
try{
    if(($_SERVER['REQUEST_METHOD']??'GET')!=='GET'){http_response_code(405);echo '{"ok":false,"error":"METHOD"}';exit;}
    $country=is_string($_GET['country']??null)?$_GET['country']:(platformAdCountries()[0]??'');
    $state=platformAdState(dirname(__DIR__),$country);$category=is_string($_GET['category']??null)?$_GET['category']:'';
    $script=($_GET['script']??'')==='cyr'?'cyr':'lat';
    $result=[];
    foreach($state['records']as$row){
        if($row['publicStatus']!=='published'||($country==='rs'&&($row['script']??'lat')!==$script))continue;
        if($category!==''&&$category!==$row['categorySlug']&&$category!==$row['categoryKey']&&!in_array($category,$row['aliases']??[],true))continue;
        $result[]=array_intersect_key($row,array_flip(['id','country','categoryId','categoryKey','categorySlug','categoryName','parentSlug','aliases','title','body','imageUrl','brand','domain','email','phone','signupUrl','status','labels','source','city','latitude','longitude','locationType','approvedAt']));
    }
    echo json_encode(['ok'=>true,'records'=>$result],JSON_UNESCAPED_UNICODE|JSON_THROW_ON_ERROR);
}catch(InvalidArgumentException $e){http_response_code(422);echo '{"ok":false,"error":"COUNTRY_SCOPE"}';}
catch(Throwable $e){http_response_code(503);echo '{"ok":false,"error":"PLATFORM_AD_SOURCE_UNAVAILABLE"}';}
