<?php
declare(strict_types=1);

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
require_once __DIR__.'/advertiser-details-core.php';
require_once __DIR__.'/email-registration-context.php';
require_once __DIR__.'/email-account-primitives.php';
require_once __DIR__.'/email-registration-mailer.php';
require_once __DIR__.'/registration-owner-notice.php';
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, private');
header('Referrer-Policy: no-referrer');
header('X-Content-Type-Options: nosniff');

function emailRegistrationReply(int $status,array $data): never {
    http_response_code($status); echo json_encode($data,JSON_UNESCAPED_UNICODE); exit;
}
function emailRegistrationMatches(array $row,array $context,string $role): bool {
    return workerAccountRole($row)===$role
        && ($row['country'] ?? ($context['country']==='hu'?'hu':''))===$context['country']
        && ($row['originDomain'] ?? preg_replace('/^www\./','',$context['host']))===preg_replace('/^www\./','',$context['host']);
}
function emailRegistrationSameOrigin(array $context): bool {
    $origin=parse_url((string)($_SERVER['HTTP_ORIGIN'] ?? ''));
    $site=strtolower((string)($_SERVER['HTTP_SEC_FETCH_SITE'] ?? ''));
    return is_array($origin) && ($origin['scheme'] ?? '')==='https'
        && strtolower((string)($origin['host'] ?? ''))===$context['host']
        && (!isset($origin['port']) || (int)$origin['port']===443)
        && !isset($origin['user']) && !isset($origin['pass'])
        && !isset($origin['path']) && !isset($origin['query']) && !isset($origin['fragment'])
        && ($site==='' || $site==='same-origin');
}
function emailRegistrationEnabled(): bool {
    $configuration=emailRegistrationConfiguration();
    if(($configuration['enabled'] ?? false)===true)return true;
    // A temporary audit capability allows only controlled synthetic addresses
    // while ordinary registration stays closed during live verification.
    $audit=$_SERVER['HTTP_X_REGISTRATION_AUDIT'] ?? '';
    return is_string($audit)&&preg_match('/^[a-f0-9]{64}$/D',$audit)
        && is_string($configuration['auditHash'] ?? null)
        && hash_equals($configuration['auditHash'],hash('sha256',$audit));
}
function emailRegistrationCurrentAccount(array $context,string $role): ?array {
    $id=$_SESSION['worker_account_id'] ?? null;
    $version=$_SESSION['worker_session_version'] ?? null;
    if(!is_string($id)||!is_int($version))return null;
    // Scope the stored record before projecting its public identity: the legacy
    // projection intentionally omits country and originDomain.
    $result=workerAccountWithStore(static function(array &$state)use($id,$version,$context,$role):array {
        foreach($state['accounts'] as $row) {
            if(is_array($row)&&is_string($row['id'] ?? null)
                && hash_equals($row['id'],$id)
                && ($row['sessionVersion'] ?? null)===$version
                && ($row['verified'] ?? false)===true
                && emailRegistrationMatches($row,$context,$role)) {
                return [workerAccountPublicIdentity($row),false];
            }
        }
        return [null,false];
    });
    return is_array($result)&&is_array($result[0] ?? null)?$result[0]:null;
}
try {
    $context=emailRegistrationContext();
    if(!workerAccountIsHttps() || !workerAccountStartSession()) emailRegistrationReply(503,['ok'=>false,'code'=>'STORAGE']);
    $role=$_GET['role'] ?? 'master';
    if(!is_string($role)||!in_array($role,['master','worker','megrendelo','advertiser'],true)) emailRegistrationReply(422,['ok'=>false,'code'=>'ROLE']);
    $action=$_GET['action'] ?? 'status';
    if ($context['country']==='hu') {
        require_once __DIR__.'/common-registration-core.php';
        huBasicDispatch($context,$role,is_string($action)?$action:'');
    }
    // No new advertiser signup. Preserve existing accounts and login/verification.
    if($role==='advertiser' && $action==='start') emailRegistrationReply(422,['ok'=>false,'code'=>'ROLE']);
    if($action==='status' && $_SERVER['REQUEST_METHOD']==='GET') {
        $account=emailRegistrationCurrentAccount($context,$role);
        if ($context['country']==='hu') registrationOwnerNoticeDeliver();
        emailRegistrationReply(200,['ok'=>true,'csrfToken'=>$_SESSION['worker_csrf'],'account'=>$account,'country'=>$context['country'],'registrationEnabled'=>emailRegistrationEnabled()]);
    }
    if($_SERVER['REQUEST_METHOD']!=='POST') emailRegistrationReply(405,['ok'=>false,'code'=>'METHOD']);
    if(!emailRegistrationSameOrigin($context) || !workerValidCsrf((string)($_SERVER['HTTP_X_CSRF_TOKEN'] ?? ''))) emailRegistrationReply(403,['ok'=>false,'code'=>'CSRF']);
    if(!str_starts_with(strtolower($_SERVER['CONTENT_TYPE'] ?? ''),'application/json')) emailRegistrationReply(415,['ok'=>false,'code'=>'CONTENT']);
    $input=json_decode(file_get_contents('php://input',false,null,0,16384),true);
    if(!is_array($input)) emailRegistrationReply(400,['ok'=>false,'code'=>'INPUT']);
    $ip=workerAccountRequestIp();
    if(!$ip) emailRegistrationReply(400,['ok'=>false,'code'=>'INPUT']);
    if($action==='logout') {
        workerAccountEndSession(); emailRegistrationReply(200,['ok'=>true]);
    }
    if($action==='start') {
        if(!emailRegistrationEnabled())emailRegistrationReply(503,['ok'=>false,'code'=>'MAIL_NOT_VERIFIED']);
        $email=workerAccountNormalizeEmail($input['email'] ?? null);
        if(!$email || ($input['consent'] ?? false)!==true) emailRegistrationReply(422,['ok'=>false,'code'=>'INPUT']);
        $configuration=emailRegistrationConfiguration();
        if(($configuration['enabled'] ?? false)!==true
            && (!preg_match('/^szaktest[a-f0-9]{16}[01]@([a-z0-9.-]+)$/D',$email,$testAddress)
                || !in_array($testAddress[1],$configuration['auditRecipientDomains'] ?? [],true))) {
            emailRegistrationReply(503,['ok'=>false,'code'=>'MAIL_NOT_VERIFIED']);
        }
        $token=workerAccountNewOpaqueToken();
        $audited=($configuration['enabled'] ?? false)!==true;
        $out=workerAccountWithStore(static function(array &$state)use($email,$context,$role,$ip,$token,$audited):array {
            if(!workerAccountConsumeLimit($state,$audited?'email-start-audit-ip':'email-start-ip',$ip,12,3600)
                || !workerAccountConsumeLimit($state,$audited?'email-start-audit-address':'email-start-address',$email,$audited?30:4,3600)) return [['code'=>'LIMIT'],true];
            $id=null;
            foreach($state['accounts'] as $key=>$row) if(($row['email'] ?? '')===$email && emailRegistrationMatches($row,$context,$role)) {
                if(($row['verified'] ?? false)===true) return [['existing'=>true],true];
                $id=$key; break;
            }
            $id=$id ?? bin2hex(random_bytes(16));
            $row=$state['accounts'][$id] ?? ['id'=>$id,'role'=>$role,'verified'=>false,'sessionVersion'=>1,
                'email'=>$email,'firstName'=>'','lastName'=>'','phone'=>'','county'=>'','city'=>'','passwordHash'=>'',
                'createdAt'=>gmdate('c'),'originDomain'=>preg_replace('/^www\./','',$context['host']),'country'=>$context['country']];
            $row['emailRegistrationTokenHash']=workerAccountTokenHash($token);
            $row['emailRegistrationExpiresAt']=time()+WORKER_ACCOUNT_VERIFY_TTL;
            $row['emailRegistrationConsentAt']=gmdate('c');
            $row['updatedAt']=gmdate('c');
            $state['accounts'][$id]=$row;
            return [['id'=>$id],true];
        });
        if(!$out) emailRegistrationReply(503,['ok'=>false,'code'=>'STORAGE']);
        $out=$out[0];
        if(isset($out['code'])) emailRegistrationReply(429,['ok'=>false,'code'=>$out['code']]);
        if(!isset($out['existing'])) {
            $copy=emailRegistrationCopy($context['locale']);
            $query=http_build_query(['country'=>$context['country'],'role'=>$role,'script'=>$_GET['script'] ?? '','email_start'=>$token]);
            $url='https://'.$context['host'].'/registration.php?'.$query;
            $body=$copy[0]." — ".$context['brand']."\n\n".$url."\n\n".$copy[13];
            $subject=$context['brand'].' — '.$copy[0];
            if(!emailRegistrationSend($context,$email,$subject,$body))emailRegistrationReply(503,['ok'=>false,'code'=>'MAIL']);
        }
        emailRegistrationReply(200,['ok'=>true]);
    }
    if($action==='complete') {
        $token=$input['token'] ?? '';
        $username=is_string($input['username'] ?? null)?trim($input['username']):'';
        if(!preg_match('/^[\p{L}\p{M}\p{N}_. -]{2,60}$/uD',$username))$username=null;
        $password=workerAccountValidatePassword($input['password'] ?? null);
        $birthDate=$input['birthDate'] ?? '';
        if (in_array($role,['master','worker'],true) && (!is_string($birthDate) || advertiserDetailsAge($birthDate)===null)) {
            emailRegistrationReply(422,['ok'=>false,'code'=>'BIRTH']);
        }
        if(!is_string($token)||!preg_match('/^[a-f0-9]{64}$/D',$token)||!$username||!$password) emailRegistrationReply(422,['ok'=>false,'code'=>'INPUT']);
        $hash=password_hash($password,PASSWORD_DEFAULT);
        if(!is_string($hash)) emailRegistrationReply(503,['ok'=>false,'code'=>'STORAGE']);
        $out=workerAccountWithStore(static function(array &$state)use($context,$role,$ip,$token,$username,$hash,$birthDate):array {
            if(!workerAccountConsumeLimit($state,'email-complete-ip',$ip,25,3600)) return [['code'=>'LIMIT'],true];
            $id=null;
            foreach($state['accounts'] as $key=>$row) if(emailRegistrationMatches($row,$context,$role)
                && empty($row['verified']) && (int)($row['emailRegistrationExpiresAt'] ?? 0)>=time()
                && is_string($row['emailRegistrationTokenHash'] ?? null)
                && hash_equals($row['emailRegistrationTokenHash'],workerAccountTokenHash($token))) {$id=$key;break;}
            if($id===null) return [['code'=>'TOKEN'],true];
            foreach($state['accounts'] as $key=>$row) if($key!==$id && isset($row['username'])
                && mb_strtolower($row['username'])===mb_strtolower($username)) return [['code'=>'INPUT'],true];
            $row=&$state['accounts'][$id];
            $row['username']=$username; $row['passwordHash']=$hash;
            if (in_array($role,['master','worker'],true)) $row['birthDate']=$birthDate;
            $row['verified']=true; $row['onboardingPending']=false;
            $row['emailRegistrationTokenHash']=null; $row['emailRegistrationExpiresAt']=null;
            $row['updatedAt']=gmdate('c');
            registrationOwnerNoticeQueue($row);
            return [['id'=>$id,'version'=>(int)$row['sessionVersion']],true];
        });
    } elseif($action==='login') {
        $email=workerAccountNormalizeEmail($input['email'] ?? null);
        $password=$input['password'] ?? '';
        if(!$email||!is_string($password)||strlen($password)>1024) emailRegistrationReply(422,['ok'=>false,'code'=>'INPUT']);
        $out=workerAccountWithStore(static function(array &$state)use($context,$role,$ip,$email,$password):array {
            if(!workerAccountConsumeLimit($state,'email-login-ip',$ip,30,900)
                || !workerAccountConsumeLimit($state,'email-login-address',$email,15,900)) return [['code'=>'LIMIT'],true];
            foreach($state['accounts'] as $row) if(($row['email'] ?? '')===$email && emailRegistrationMatches($row,$context,$role)
                && ($row['verified'] ?? false)===true && is_string($row['passwordHash'] ?? null)
                && password_verify($password,$row['passwordHash'])) return [['id'=>$row['id'],'version'=>(int)($row['sessionVersion'] ?? 1)],true];
            return [['code'=>'LOGIN'],true];
        });
    } else emailRegistrationReply(404,['ok'=>false,'code'=>'ACTION']);
    if(!$out) emailRegistrationReply(503,['ok'=>false,'code'=>'STORAGE']);
    $out=$out[0];
    if(isset($out['code'])) emailRegistrationReply($out['code']==='LIMIT'?429:422,['ok'=>false,'code'=>$out['code']]);
    if(!workerAccountRotateSession($out['id'],$out['version'])) emailRegistrationReply(503,['ok'=>false,'code'=>'SESSION']);
    if ($context['country']==='hu') registrationOwnerNoticeDeliver();
    emailRegistrationReply(200,['ok'=>true]);
} catch(Throwable $error) {
    error_log('Email registration request failed without exposing account data.');
    emailRegistrationReply(503,['ok'=>false,'code'=>'SERVICE']);
}
