<?php
declare(strict_types=1);

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
require_once __DIR__.'/hu-employment-core.php';
header('Content-Type: application/json; charset=utf-8');header('Cache-Control: no-store, private');
header('X-Robots-Tag: noindex, nofollow');header('X-Content-Type-Options: nosniff');
try {
    employmentHost();
    if (!workerAccountStartSession()) throw new RuntimeException('A biztonságos munkamenet nem indítható.');
    $account=workerCurrentAccount('megrendelo')??workerCurrentAccount('master');
    $method=$_SERVER['REQUEST_METHOD']??'GET';
    if ($method==='GET') {
        $offers=$account?employmentStore(static function(&$s)use($account) {
            $rows=array_values(array_filter($s['offers'],static fn($r)=>($r['ownerId']??'')===$account['id']));
            foreach ($rows as &$r) unset($r['ownerId'],$r['reviewedBy']);
            return $rows;
        }):[];
        echo json_encode(['ok'=>true,'authenticated'=>$account!==null,'csrf'=>$account?$_SESSION['worker_csrf']:'',
            'offers'=>$offers,'loginUrl'=>'belepés'],JSON_UNESCAPED_UNICODE|JSON_UNESCAPED_SLASHES|JSON_THROW_ON_ERROR);
    } elseif ($method==='POST') {
        if (!$account) {http_response_code(401);throw new DomainException('Az állásfeladáshoz jelentkezzen be megrendelői vagy mesterfiókjába.');}
        if (!workerAccountSameOriginRequest()||!workerValidCsrf((string)($_SERVER['HTTP_X_CSRF_TOKEN']??''))) {
            http_response_code(403);throw new DomainException('A munkamenet lejárt. Nyissa meg újra az űrlapot.');
        }
        if (!str_starts_with(strtolower((string)($_SERVER['CONTENT_TYPE']??'')),'application/json')) {
            http_response_code(415);throw new DomainException('JSON-adat szükséges.');
        }
        $raw=file_get_contents('php://input',false,null,0,24577);
        if (!is_string($raw)||strlen($raw)>24576) throw new InvalidArgumentException('A beküldés túl nagy.');
        try {$input=json_decode($raw,true,32,JSON_THROW_ON_ERROR);}catch(JsonException $e){throw new InvalidArgumentException('Hibás kérés.');}
        if (!is_array($input)||array_is_list($input)) throw new InvalidArgumentException('Hibás kérés.');
        $action=$input['action']??'';
        if ($action==='submit') {
            $draft=employmentValidateOffer($input);
            $row=employmentStore(static fn(&$s)=>employmentSubmit($s,$draft,$account['id'],time()),true);
            http_response_code(201);
        } elseif ($action==='withdraw') {
            $id=employmentText($input,'id',34,34);
            $row=employmentStore(static fn(&$s)=>employmentWithdraw($s,$id,$account['id'],time()),true);
        } else throw new InvalidArgumentException('Ismeretlen művelet.');
        unset($row['ownerId'],$row['reviewedBy']);
        echo json_encode(['ok'=>true,'status'=>$row['status'],'offer'=>$row],JSON_UNESCAPED_UNICODE|JSON_THROW_ON_ERROR);
    } else {http_response_code(405);header('Allow: GET, POST');throw new DomainException('Nem támogatott művelet.');}
} catch (InvalidArgumentException $e) {http_response_code(422);echo json_encode(['ok'=>false,'error'=>$e->getMessage()],JSON_UNESCAPED_UNICODE);}
catch (DomainException $e) {if(http_response_code()<400)http_response_code(403);echo json_encode(['ok'=>false,'error'=>$e->getMessage()],JSON_UNESCAPED_UNICODE);}
catch (Throwable $e) {error_log('HU employment account service unavailable: '.get_class($e));http_response_code(503);echo '{"ok":false,"error":"Az álláshirdetés most nem menthető. Az adatok nem vesztek el; próbálja újra."}';}
