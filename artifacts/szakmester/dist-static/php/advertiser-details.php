<?php
declare(strict_types=1);

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
require_once __DIR__.'/email-registration-context.php';
require_once __DIR__.'/email-account-primitives.php';
require_once __DIR__.'/advertiser-details-core.php';
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, private');
header('Vary: Cookie');
header('X-Content-Type-Options: nosniff');
header('Referrer-Policy: no-referrer');

function advertiserDetailsReply(int $status,array $data): never {
    http_response_code($status);
    echo json_encode($data,JSON_UNESCAPED_UNICODE|JSON_INVALID_UTF8_SUBSTITUTE);exit;
}
try {
    $context=emailRegistrationContext();$role=$_GET['role'] ?? '';
    if (!is_string($role) || !in_array($role,['master','worker'],true)) advertiserDetailsReply(422,['ok'=>false,'code'=>'ROLE']);
    if (!workerAccountIsHttps() || !workerAccountStartSession()) advertiserDetailsReply(503,['ok'=>false,'code'=>'STORAGE']);
    $id=$_SESSION['worker_account_id'] ?? null;$version=$_SESSION['worker_session_version'] ?? null;
    if (!is_string($id) || !is_int($version)) advertiserDetailsReply(401,['ok'=>false,'code'=>'AUTH']);
    $action=$_GET['action'] ?? 'status';$write=$action==='save';
    if ((!$write && $action!=='status') || ($_SERVER['REQUEST_METHOD'] ?? '')!==($write?'POST':'GET')) advertiserDetailsReply(405,['ok'=>false,'code'=>'METHOD']);
    $input=[];
    if ($write) {
        $origin=parse_url((string)($_SERVER['HTTP_ORIGIN'] ?? ''));
        if (!is_array($origin) || ($origin['scheme'] ?? '')!=='https'
            || ($origin['host'] ?? '')!==$context['host'] || isset($origin['user']) || isset($origin['pass'])
            || isset($origin['path']) || isset($origin['query']) || isset($origin['fragment'])
            || (isset($origin['port']) && $origin['port']!==443)
            || !in_array($_SERVER['HTTP_SEC_FETCH_SITE'] ?? '',['','same-origin'],true)
            || !is_string($_SERVER['HTTP_X_CSRF_TOKEN'] ?? null)
            || !workerValidCsrf($_SERVER['HTTP_X_CSRF_TOKEN'])) advertiserDetailsReply(403,['ok'=>false,'code'=>'CSRF']);
        if (!str_starts_with(strtolower((string)($_SERVER['CONTENT_TYPE'] ?? '')),'application/json')) advertiserDetailsReply(415,['ok'=>false,'code'=>'CONTENT']);
        $raw=file_get_contents('php://input',false,null,0,40001);
        if (!is_string($raw) || strlen($raw)>40000) advertiserDetailsReply(413,['ok'=>false,'code'=>'SIZE']);
        $input=json_decode($raw,true);
        if (!is_array($input) || !is_int($input['revision'] ?? null) || $input['revision']<0) advertiserDetailsReply(422,['ok'=>false,'code'=>'REVISION']);
        $details=advertiserDetailsValidate($input['details'] ?? null);
    }
    $result=workerAccountWithStore(static function(array &$state) use ($context,$role,$id,$version,$write,$input): array {
        foreach ($state['accounts'] as &$row) {
            if (!advertiserDetailsAccountMatches($row,$context,$role,$id,$version)) continue;
            $revision=(int)($row['advertiserDetailsRevision'] ?? 0);
            if ($write) {
                if ($revision!==$input['revision']) return [['code'=>'CONFLICT'],false];
                if (!workerAccountConsumeLimit($state,'advertiser-details-write',$id,120,3600)) return [['code'=>'LIMIT'],true];
                $clean=advertiserDetailsValidate($input['details']);
                try {advertiserDetailsReady($clean);}
                catch(InvalidArgumentException $error){return [['code'=>$error->getMessage()],false];}
                $row['birthDate']=$clean['birthDate'];
                $row['advertiserDetailsDraft']=$clean;
                $row['advertiserDetailsRevision']=++$revision;
                $row['updatedAt']=gmdate('c');
            }
            $saved=advertiserDetailsValidate($row['advertiserDetailsDraft'] ?? advertiserDetailsEmpty());
            if ($saved['birthDate']==='' && is_string($row['birthDate'] ?? null)) $saved['birthDate']=$row['birthDate'];
            return [['details'=>$saved,'revision'=>$revision],$write];
        }
        return [['code'=>'AUTH'],false];
    });
    if (!is_array($result) || !is_array($result[0] ?? null)) advertiserDetailsReply(503,['ok'=>false,'code'=>'STORAGE']);
    $out=$result[0];
    if (isset($out['code'])) advertiserDetailsReply(match($out['code']){'CONFLICT'=>409,'LIMIT'=>429,'BIRTH','AVAILABILITY','SOCIAL','NAME'=>422,default=>401},['ok'=>false,'code'=>$out['code']]);
    advertiserDetailsReply(200,['ok'=>true,'csrfToken'=>$_SESSION['worker_csrf']]+$out);
} catch (InvalidArgumentException $e) {
    advertiserDetailsReply(422,['ok'=>false,'code'=>$e->getMessage()]);
} catch (Throwable) {
    error_log('Advertiser details request failed; no personal data logged.');
    advertiserDetailsReply(503,['ok'=>false,'code'=>'SERVICE']);
}
