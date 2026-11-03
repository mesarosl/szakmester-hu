<?php
declare(strict_types=1);

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
require_once __DIR__.'/hu-live-launch.php';
require_once __DIR__.'/master-registration-core.php';
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, private');
header('X-Content-Type-Options: nosniff');
header('X-Robots-Tag: noindex');
function huLifecycleReply(int $status,array $data): never {
    http_response_code($status);echo json_encode($data,JSON_UNESCAPED_UNICODE|JSON_THROW_ON_ERROR);exit;
}
try {
    if (!huLiveLaunchEnabled()) huLifecycleReply(404,['error'=>'Nem található.']);
    $account=huLiveLaunchAccount(['master','megrendelo','worker']);
    if (!$account) huLifecycleReply(401,['error'=>'Lépjen be az igazolt saját fiókjába.']);
    $method=$_SERVER['REQUEST_METHOD']??'GET';
    if(!in_array($method,['GET','POST'],true))huLifecycleReply(405,['error'=>'Nem támogatott művelet.']);
    $jobs=json_decode((string)file_get_contents(dirname(__DIR__).'/data/jobs-munkaborze.json'),true,512,JSON_THROW_ON_ERROR);
    if(!is_array($jobs))throw new RuntimeException('Invalid job store');
    if($method==='POST'){
        if(!workerAccountSameOriginRequest()||!workerValidCsrf((string)($_SERVER['HTTP_X_CSRF_TOKEN']??'')))huLifecycleReply(403,['error'=>'A munkamenet lejárt. Töltse újra az oldalt.']);
        if(!str_starts_with(strtolower((string)($_SERVER['CONTENT_TYPE']??'')),'application/json'))huLifecycleReply(415,['error'=>'JSON kérés szükséges.']);
        $raw=file_get_contents('php://input',false,null,0,4097);
        if(!is_string($raw)||strlen($raw)>4096)huLifecycleReply(413,['error'=>'Túl nagy kérés.']);
        $input=json_decode($raw,true,16,JSON_THROW_ON_ERROR);
        if(!is_array($input)||!is_string($input['action']??null)||!is_string($input['id']??null)||strlen($input['id'])>160||!is_int($input['revision']??null))huLifecycleReply(422,['error'=>'Hibás művelet.']);
        huOwnerLifecycleChange($account,$input['action'],$input['id'],$input['revision'],$jobs);
    }
    $state=registrationWithStore(static fn(array &$state):array=>[[
        'lifecycle'=>$state['adLifecycle']??[],
        'invitation'=>huOwnerInvitation($state,$account['email'],$account['role'])
    ],false]);
    $items=[];
    foreach($jobs as $job)if(is_array($job)&&($job['ownerAccountId']??null)===$account['id']){
        $l=$state['lifecycle']['job:'.(string)$job['id']]??[];
        $items[]=['id'=>(string)$job['id'],'title'=>(string)($job['title']??'Munka'),
            'completed'=>($l['completed']??false)===true,'revision'=>(int)($l['revision']??0),
            'moderation'=>!empty($job['rejected'])?'rejected':(($job['approved']??false)===true?'approved':'pending')];
    }
    $worker=$state['lifecycle']['worker:'.$account['id']]??[];
    huLifecycleReply(200,['ok'=>true,'csrfToken'=>$_SESSION['worker_csrf'],'accountId'=>$account['id'],'role'=>$account['role'],
        'worker'=>['hidden'=>($worker['hidden']??false)===true,'revision'=>(int)($worker['revision']??0)],
        'jobs'=>$items,'ownerTrialEligible'=>$state['invitation']!==null&&$account['role']==='master']);
}catch(DomainException $e){huLifecycleReply(409,['error'=>$e->getMessage()]);}
catch(InvalidArgumentException $e){huLifecycleReply(422,['error'=>$e->getMessage()]);}
catch(Throwable $e){huLifecycleReply(503,['error'=>'A hirdetéskezelés most nem érhető el. Nem jeleztünk sikeres módosítást.']);}
