<?php
declare(strict_types=1);

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
require_once __DIR__.'/hu-live-launch.php';
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, private');
header('X-Content-Type-Options: nosniff');
function huWorkerIdentityReply(int $status,array $body): never {
    http_response_code($status);echo json_encode($body,JSON_UNESCAPED_UNICODE|JSON_INVALID_UTF8_SUBSTITUTE);exit;
}
try{
    $account=huLiveLaunchAccount(['worker']);
    if(!$account)huWorkerIdentityReply(401,['error'=>'Lépjen be az igazolt magyar munkakeresői fiókjába.']);
    if($_SERVER['REQUEST_METHOD']==='GET')huWorkerIdentityReply(200,['csrfToken'=>$_SESSION['worker_csrf'],
        'firstName'=>($account['lastName']??'')!==''?$account['firstName']:'',
        'lastName'=>$account['lastName']??'']);
    if($_SERVER['REQUEST_METHOD']!=='POST')huWorkerIdentityReply(405,['error'=>'POST kérés szükséges.']);
    if(!workerAccountSameOriginRequest()||!workerValidCsrf((string)($_SERVER['HTTP_X_CSRF_TOKEN']??'')))huWorkerIdentityReply(403,['error'=>'Érvénytelen munkamenet.']);
    if(!str_starts_with(strtolower((string)($_SERVER['CONTENT_TYPE']??'')),'application/json'))huWorkerIdentityReply(415,['error'=>'JSON kérés szükséges.']);
    $data=json_decode((string)file_get_contents('php://input',false,null,0,4097),true);
    if(!is_array($data))huWorkerIdentityReply(422,['error'=>'Érvénytelen névadatok.']);
    $first=workerAccountNormalizeName($data['firstName']??null);
    $last=workerAccountNormalizeName($data['lastName']??null);
    if(!$first||!$last)huWorkerIdentityReply(422,['error'=>'Adja meg a valódi keresztnevét és vezetéknevét.']);
    $result=workerAccountWithStore(static function(array &$state) use($account,$first,$last):array {
        foreach($state['accounts'] as &$row){
            if(($row['id']??null)!==$account['id'])continue;
            if(($row['verified']??false)!==true||workerAccountRole($row)!=='worker'
                ||($row['sessionVersion']??null)!==($_SESSION['worker_session_version']??null)
                ||strtolower((string)($row['country']??''))!=='hu'||($row['originDomain']??'')!=='szakmester.hu')return [['status'=>401],false];
            if(!workerAccountConsumeLimit($state,'hu-worker-identity',$account['id'],8,900))return [['status'=>429],true];
            $row['firstName']=$first;$row['lastName']=$last;$row['updatedAt']=gmdate('c');
            return [['status'=>200],true];
        }
        return [['status'=>401],false];
    });
    if(!is_array($result))throw new RuntimeException('Storage unavailable');
    $status=$result[0]['status']??503;
    if($status!==200)huWorkerIdentityReply($status,['error'=>$status===429?'Túl sok névmódosítás. Próbálja később.':'A munkamenet megváltozott. Lépjen be újra.']);
    huWorkerIdentityReply(200,['ok'=>true,'firstName'=>$first,'lastName'=>$last]);
}catch(Throwable $error){huWorkerIdentityReply(503,['error'=>'A privát névadatok nem menthetők; nem jeleztünk sikeres mentést.']);}
