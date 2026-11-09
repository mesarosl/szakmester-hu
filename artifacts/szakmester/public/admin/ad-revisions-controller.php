<?php
declare(strict_types=1);
if(!function_exists('isAdmin')||!isAdmin()){
    if(($tab??'')==='ad-changes'){http_response_code(403);exit('Csak a főadmin bírálhatja el a hirdetésjavításokat.');}
    return;
}
require_once __DIR__.'/../php/ad-revision-core.php';
$adRevCsrf=hash_hmac('sha256','hu-ad-revisions-v1',(string)($_COOKIE[AUTH_COOKIE]??''));
$adRevPendingCount=null;
if(($tab??'')!=='ad-changes'){
    try{$adRevPendingCount=adRevStore(static fn(array &$s)=>[count(array_filter($s['requests'],static fn($r)=>$r['status']==='pending')),false]);}catch(Throwable $e){}
    return;
}
if(!isset($_GET['ar_api']))return;
header('Content-Type: application/json; charset=utf-8');header('Cache-Control: no-store, private');
header('Vary: Cookie');header('X-Robots-Tag: noindex');header('X-Content-Type-Options: nosniff');
try{
    $action=(string)$_GET['ar_api'];$method=$_SERVER['REQUEST_METHOD']??'';
    if($method==='GET'){
        if($action==='list'){
            $rows=adRevStore(static function(array &$s):array{
                $out=[];foreach(array_reverse($s['requests']) as $r){
                    $summary=adRevSummary($r);$summary['changedFields']=[];
                    foreach($r['fields'] as $f)if(($r['before'][$f['key']]??'')!==($r['values'][$f['key']]??''))$summary['changedFields'][]=$f['label'];
                    if($r['images']!==$r['beforeImages'])$summary['changedFields'][]='Képek';
                    $summary['noticeState']=$r['notice']['state']??'pending';$out[]=$summary;
                }return [$out,false];
            });
            $out=['ok'=>true,'csrfToken'=>$adRevCsrf,'requests'=>$rows];
        }elseif($action==='detail'){
            $out=adRevStore(static fn(array &$s)=>[adRevDetail($s,(string)($_GET['request']??''),$adRevCsrf),false]);
        }elseif($action==='media'){
            require_once __DIR__.'/../php/ad-revision-media-core.php';
            adRevStreamImage((string)($_GET['media']??''),null,true);
        }else throw new InvalidArgumentException('Ismeretlen lekérdezés.');
    }elseif($method==='POST'){
        $raw=file_get_contents('php://input',false,null,0,3000001);
        if(!is_string($raw)||strlen($raw)>3000000)throw new InvalidArgumentException('Túl nagy kérés.');
        $input=json_decode($raw,true,64,JSON_THROW_ON_ERROR);
        if(!is_array($input)||!is_string($input['csrfToken']??null)||!hash_equals($adRevCsrf,$input['csrfToken'])){
            http_response_code(403);echo '{"ok":false,"error":"Lejárt biztonsági azonosító. Frissítse az oldalt."}';exit;
        }
        if($action==='upload'){
            $r=adRevStore(static fn(array &$s)=>[$s['requests'][(string)($input['requestId']??'')]??null,false]);
            if(!$r)throw new OutOfBoundsException('A kérelem nem található.');
            if($r['status']!=='pending'||(int)($input['version']??-1)!==$r['version'])throw new LogicException('A kérelem megváltozott.');
            require_once __DIR__.'/../php/ad-revision-media-core.php';
            $media=adRevUpload($r['ref'],$r['ownerId'],$input['image']??null);
            $out=['ok'=>true,'image'=>adRevImages([$media['url']],true)[0]];
        }elseif($action==='retry-notice'){
            require_once __DIR__.'/../php/ad-revision-notice.php';
            $out=['ok'=>true,'noticeState'=>adRevDeliverNotice((string)($input['requestId']??''))];
        }else $out=adRevReview($action,$input,(string)(getAuthUser()['name']??'Főadmin'));
    }else{http_response_code(405);echo '{"ok":false,"error":"Nem támogatott művelet."}';exit;}
    echo json_encode($out,JSON_UNESCAPED_UNICODE|JSON_THROW_ON_ERROR);
}catch(OutOfBoundsException $e){http_response_code(404);echo json_encode(['ok'=>false,'error'=>$e->getMessage()]);}
catch(InvalidArgumentException|JsonException $e){http_response_code(422);echo json_encode(['ok'=>false,'error'=>$e instanceof JsonException?'Hibás beküldés.':$e->getMessage()]);}
catch(LogicException $e){http_response_code(409);echo json_encode(['ok'=>false,'error'=>$e->getMessage()]);}
catch(Throwable $e){http_response_code(503);echo '{"ok":false,"error":"A művelet nem igazolható. Frissítés után ellenőrizze az állapotot."}';}
exit;
