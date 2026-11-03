<?php
declare(strict_types=1);

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
if(!function_exists('isAdmin') || !isAdmin() || !canDo('masters') || !canDo('workers')){
    http_response_code(403);exit('Főadmin-hozzáférés szükséges.');
}
require_once __DIR__.'/../php/owner-country-overview.php';
$ownerOverviewCountries=array_map(static fn($code)=>['code'=>$code,'label'=>strtoupper($code),'live'=>$code!=='it'],ownerOverviewDomainCountries());
$ownerOverviewEndpoint='?tab=owner-overview';
$ownerOverviewCsrf=hash_hmac('sha256','owner-country-overview-v1',(string)($_COOKIE[AUTH_COOKIE]??''));
$ownerAction=(string)($_GET['action']??'');
if(str_starts_with($ownerAction,'owner-')){
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: private, no-store');header('X-Robots-Tag: noindex,nofollow');
    try{
        $method=$_SERVER['REQUEST_METHOD']??'GET';$input=[];
        $country=strtolower((string)($_GET['country']??ownerOverviewDomainCountries()[0]));
        if(!in_array($country,ownerOverviewDomainCountries(),true))throw new InvalidArgumentException('Másik ország adataihoz Nexus tulajdonosi belépés szükséges.');
        if($ownerAction==='owner-overview'&&$method==='GET'){
            $result=ownerCountryOverview(dirname(__DIR__),$country,(int)($_GET['days']??30));
        }else{
            if($method!=='POST')throw new InvalidArgumentException('POST szükséges.');
            if(!hash_equals($ownerOverviewCsrf,(string)($_SERVER['HTTP_X_CSRF_TOKEN']??'')))throw new InvalidArgumentException('A biztonsági azonosító lejárt.');
            $body=file_get_contents('php://input',false,null,0,20001);
            if(strlen($body)>20000)throw new InvalidArgumentException('A kérés túl nagy.');
            $input=json_decode($body,true,32,JSON_THROW_ON_ERROR);
            if(!is_array($input)||($input['country']??'')!==$country)throw new InvalidArgumentException('Az országazonosítók nem egyeznek.');
            $actor=(string)(getAuthUser()['username']??'országos-főadmin');
            $result=match($ownerAction){
                'owner-verify-email'=>ownerVerifyEmail($country,$input,$actor),
                'owner-review'=>ownerCountryReview(dirname(__DIR__),$country,$input,$actor),
                default=>throw new InvalidArgumentException('Ismeretlen művelet.')
            };
        }
        echo json_encode(['ok'=>true]+$result,JSON_UNESCAPED_UNICODE|JSON_THROW_ON_ERROR);
    }catch(InvalidArgumentException $e){http_response_code(400);echo json_encode(['ok'=>false,'error'=>$e->getMessage()],JSON_UNESCAPED_UNICODE);}
    catch(Throwable $e){http_response_code(503);echo json_encode(['ok'=>false,'error'=>'A védett adatforrás nem olvasható vagy a módosítás nem menthető.'],JSON_UNESCAPED_UNICODE);}
    exit;
}
