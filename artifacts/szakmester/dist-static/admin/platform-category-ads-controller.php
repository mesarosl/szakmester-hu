<?php
declare(strict_types=1);

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
if(!function_exists('isAdmin')||!isAdmin()){http_response_code(403);exit('Főadmin-hozzáférés szükséges.');}
require_once __DIR__.'/../php/platform-category-ads-core.php';
$platformAction=(string)($_GET['action']??'');
$platformAdsEndpoint='?tab=platform-category-ads';
$platformAdsCsrf=hash_hmac('sha256','platform-category-ads-v1',(string)($_COOKIE[defined('AUTH_COOKIE')?AUTH_COOKIE:'__unused']??''));
$platformAdsCountries=array_map(static fn($c)=>['code'=>$c,'label'=>strtoupper($c)],platformAdCountries());
$platformAdsAdminConfig=['endpoint'=>$platformAdsEndpoint,'csrf'=>$platformAdsCsrf,'countries'=>$platformAdsCountries];
if(str_starts_with($platformAction,'platform-')){
    header('Content-Type: application/json; charset=utf-8');header('Cache-Control: private, no-store');
    try{
        $country=(string)($_GET['country']??platformAdCountries()[0]);platformAdCountry($country);
        if($platformAction==='platform-state'&&($_SERVER['REQUEST_METHOD']??'')==='GET')$result=platformAdState(dirname(__DIR__),$country);
        elseif($platformAction==='platform-save'&&($_SERVER['REQUEST_METHOD']??'')==='POST'){
            if(!hash_equals($platformAdsCsrf,(string)($_SERVER['HTTP_X_CSRF_TOKEN']??'')))throw new InvalidArgumentException('CSRF');
            $raw=(string)file_get_contents('php://input',false,null,0,1500001);if(strlen($raw)>1500000)throw new InvalidArgumentException('BODY_SIZE');
            $input=json_decode($raw,true,32,JSON_THROW_ON_ERROR);if(!is_array($input)||($input['country']??'')!==$country)throw new InvalidArgumentException('COUNTRY_SCOPE');
            $result=platformAdSave(dirname(__DIR__),$country,$input,(string)(getAuthUser()['username']??'country-admin'));
        }else throw new InvalidArgumentException('ACTION_METHOD');
        echo json_encode($result,JSON_UNESCAPED_UNICODE|JSON_THROW_ON_ERROR);
    }catch(InvalidArgumentException $e){http_response_code(400);echo json_encode(['ok'=>false,'error'=>$e->getMessage()]);}
    catch(Throwable $e){http_response_code(503);echo '{"ok":false,"error":"PROTECTED_STORE_UNAVAILABLE"}';}
    exit;
}
