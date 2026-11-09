<?php
declare(strict_types=1);
require_once __DIR__.'/hu-live-launch.php';
require_once __DIR__.'/ad-revision-core.php';
header('Content-Type: application/json; charset=utf-8');header('Cache-Control: no-store, private');
header('Vary: Cookie');header('X-Content-Type-Options: nosniff');header('X-Robots-Tag: noindex');
try{
    $account=huLiveLaunchAccount(['master','worker','megrendelo']);
    if(!$account){http_response_code(401);echo '{"ok":false,"error":"Lépjen be a saját fiókjába."}';exit;}
    $method=$_SERVER['REQUEST_METHOD']??'';
    if($method==='GET'){
        if(($_GET['action']??'')!=='load')throw new InvalidArgumentException('Ismeretlen lekérdezés.');
        $out=adRevLoad(adRevRef($_GET),$account['id'],$_SESSION['worker_csrf']);
    }elseif($method==='POST'){
        $raw=file_get_contents('php://input',false,null,0,3000001);
        if(!is_string($raw)||strlen($raw)>3000000)throw new InvalidArgumentException('Túl nagy kérés.');
        if(!workerValidCsrf((string)($_SERVER['HTTP_X_CSRF_TOKEN']??''))){http_response_code(403);echo '{"ok":false,"error":"Lejárt biztonsági azonosító. Frissítse az oldalt."}';exit;}
        $input=json_decode($raw,true,64,JSON_THROW_ON_ERROR);
        if(!is_array($input))throw new InvalidArgumentException('Hibás beküldés.');
        if(($input['action']??'')==='upload'){
            require_once __DIR__.'/ad-revision-media-core.php';
            $out=['ok'=>true,'image'=>adRevUpload(adRevRef($input),$account['id'],$input['image']??null)];
        }elseif(($input['action']??'')==='submit'){
            $r=adRevSubmit($input,$account['id']);$notice='retry';
            try{require_once __DIR__.'/ad-revision-notice.php';$notice=adRevDeliverNotice($r['id']);}catch(Throwable $e){}
            $out=['ok'=>true,'request'=>$r,'noticeState'=>$notice];
        }else throw new InvalidArgumentException('Ismeretlen művelet.');
    }else{http_response_code(405);echo '{"ok":false,"error":"Nem támogatott művelet."}';exit;}
    echo json_encode($out,JSON_UNESCAPED_UNICODE|JSON_THROW_ON_ERROR);
}catch(OutOfBoundsException $e){http_response_code(404);echo json_encode(['ok'=>false,'error'=>$e->getMessage()]);}
catch(InvalidArgumentException|JsonException $e){http_response_code(422);echo json_encode(['ok'=>false,'error'=>$e instanceof JsonException?'Hibás beküldés.':$e->getMessage()]);}
catch(LogicException $e){http_response_code(409);echo json_encode(['ok'=>false,'error'=>$e->getMessage()]);}
catch(Throwable $e){http_response_code(503);echo '{"ok":false,"error":"A mentés nem igazolható. A beírt adatokat őrizze meg és próbálja újra."}';}
