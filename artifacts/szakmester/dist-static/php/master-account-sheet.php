<?php
declare(strict_types=1);
// Called only after HTTPS, same-origin, session and CSRF validation in master-onboarding.php.


/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
if ($action==='logout') {
    if (!$account) masterOnboardingJson(401,['error'=>'Nincs aktív mesterfiók.']);
    workerAccountEndSession();
    masterOnboardingJson(200,['ok'=>true]);
}
if ($action==='login') {
    $identifier=trim((string)($request['email']??$request['username']??''));
    $password=$request['password']??'';
    if ($identifier===''||mb_strlen($identifier)>254||!is_string($password)||$password===''||strlen($password)>4096)
        masterOnboardingJson(422,['error'=>'Adja meg felhasználónevét vagy e-mail-címét és jelszavát.']);
    $result=workerAccountWithStore(static function (&$state)use($identifier,$ip) {
        if (!workerAccountConsumeLimit($state,'master-sheet-login-ip',$ip,12,900)
            ||!workerAccountConsumeLimit($state,'master-sheet-login-id',mb_strtolower($identifier),6,900))
            return [['limited'=>true],true];
        $matches=[];
        foreach ($state['accounts'] as $row) {
            if (workerAccountRole($row)!=='master') continue;
            if (mb_strtolower((string)($row['email']??''))===mb_strtolower($identifier)
                ||(isset($row['username'])&&mb_strtolower($row['username'])===mb_strtolower($identifier))) $matches[]=$row;
        }
        return [count($matches)===1?$matches[0]:null,true];
    });
    $found=$result[0]??null;
    if (!empty($found['limited'])) masterOnboardingJson(429,['error'=>'Túl sok belépési kísérlet. Próbálja később.']);
    $hash=$found['passwordHash']??'$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2uheWG/igi.';
    if (!password_verify($password,$hash)||($found['verified']??false)!==true)
        masterOnboardingJson(401,['error'=>'A belépési adatok nem megfelelőek. Jelszó-visszaállítást külön kérhet; a hibás belépés nem változtatja meg a jelszavát.']);
    if (!workerAccountRotateSession($found['id'],(int)($found['sessionVersion']??1)))
        masterOnboardingJson(503,['error'=>'A biztonságos munkamenet nem indult el.']);
    masterOnboardingJson(200,['account'=>workerCurrentAccount('master'),'csrfToken'=>$_SESSION['worker_csrf']]);
}
if ($action==='reset-request') {
    $email=workerAccountNormalizeEmail($request['email']??null);
    if (!$email) masterOnboardingJson(422,['error'=>'Adja meg a regisztrációs e-mail-címét.']);
    $token=workerAccountNewOpaqueToken();
    $result=workerAccountWithStore(static function (&$state)use($email,$token,$ip) {
        if (!workerAccountConsumeLimit($state,'master-reset-ip',$ip,8,3600)
            ||!workerAccountConsumeLimit($state,'master-reset-email',$email,3,3600)) return [null,true];
        foreach ($state['accounts'] as &$row)
            if (workerAccountRole($row)==='master'&&($row['verified']??false)===true&&$row['email']===$email) {
                $row['resetConfirmHash']=workerAccountTokenHash($token);
                $row['resetConfirmExpires']=time()+3600;
                return [$email,true];
            }
        return [null,true];
    });
    if (is_string($result[0]??null)) {
        $url='https://www.szakmester.hu/#/regisztracio/mester?master_reset_confirm='.$token;
        // Never expose existence or mail delivery to an unauthenticated requester.
        workerAccountMail($email,'Szakmester.hu – Ön kérte a jelszó megváltoztatását?',
            "Ön szeretné megváltoztatni a mesterfiókja jelszavát?\n\nHa igen, nyissa meg a linket és erősítse meg a kérést:\n".$url.
            "\n\nA megerősítés után 35 perc várakozási idő következik. Ha nem Ön kérte, ne erősítse meg; a jelszava nem változik. Probléma esetén keressen minket a szakmester.hu Kapcsolat oldalán. A megerősítő link egy óráig és egyszer használható.");
    }
    masterOnboardingJson(200,['message'=>'Ha a címhez ellenőrzött mesterfiók tartozik, elküldtük a megerősítési tájékoztatót.']);
}
if ($action==='reset-confirm') {
    $token=$request['token']??'';
    if (!is_string($token)||!preg_match('/^[a-f0-9]{64}$/D',$token)) masterOnboardingJson(422,['error'=>'Hibás megerősítő hivatkozás.']);
    $next=workerAccountNewOpaqueToken();$notBefore=time()+35*60;
    $result=workerAccountWithStore(static function (&$state)use($token,$next,$notBefore,$ip) {
        if (!workerAccountConsumeLimit($state,'master-reset-confirm',$ip,10,3600)) return [null,true];
        foreach ($state['accounts'] as &$row) {
            if (workerAccountRole($row)!=='master'||!is_string($row['resetConfirmHash']??null)
                ||!hash_equals($row['resetConfirmHash'],workerAccountTokenHash($token))||($row['resetConfirmExpires']??0)<time()) continue;
            unset($row['resetConfirmHash'],$row['resetConfirmExpires']);
            $row['resetTokenHash']=workerAccountTokenHash($next);
            $row['resetNotBefore']=$notBefore;
            $row['resetExpiresAt']=$notBefore+3600;
            return [$row['email'],true];
        }
        return [null,false];
    });
    if (!is_string($result[0]??null)) masterOnboardingJson(422,['error'=>'A megerősítő hivatkozás lejárt vagy már felhasználták.']);
    $url='https://www.szakmester.hu/#/regisztracio/mester?master_reset='.$next;
    $when=(new DateTimeImmutable('@'.$notBefore))->setTimezone(new DateTimeZone('Europe/Budapest'))->format('Y-m-d H:i');
    if (!workerAccountMail($result[0],'Szakmester.hu – megerősített jelszó-visszaállítás',
        "Megerősítette a jelszó-visszaállítás kérését. Ez a hivatkozás a 35 perces várakozás után, ".$when." időponttól egy óráig használható, egyszer:\n\n".$url.
        "\n\nHa nem Ön erősítette meg, kérjen segítséget a szakmester.hu Kapcsolat oldalán. Nyilvános cégadatokat nem kérünk jelszóként."))
        masterOnboardingJson(503,['error'=>'A visszaállítási levelet nem sikerült elküldeni. Kérjen új visszaállítást.']);
    masterOnboardingJson(200,['notBefore'=>gmdate('c',$notBefore),'message'=>'A visszaállító linket elküldtük. A megerősítéstől számított 35 perc után használható.']);
}
if ($action==='reset') {
    $token=$request['token']??'';
    $password=workerAccountValidatePassword($request['password']??null);
    if (!is_string($token)||!preg_match('/^[a-f0-9]{64}$/D',$token)||!$password||($request['passwordConfirm']??null)!==$password)
        masterOnboardingJson(422,['error'=>'Érvényes linket és két egyező, legalább 12 karakteres jelszót adjon meg.']);
    $hash=password_hash($password,PASSWORD_DEFAULT);
    $result=workerAccountWithStore(static function (&$state)use($token,$hash,$ip) {
        if (!workerAccountConsumeLimit($state,'master-sheet-reset',$ip,10,3600)) return [['limited'=>true],true];
        foreach ($state['accounts'] as &$row) {
            if (workerAccountRole($row)!=='master'||!is_string($row['resetTokenHash']??null)
                ||!hash_equals($row['resetTokenHash'],workerAccountTokenHash($token))||($row['resetExpiresAt']??0)<time()) continue;
            if (($row['resetNotBefore']??0)>time()) return [['early'=>true,'notBefore'=>$row['resetNotBefore']],false];
            $row['passwordHash']=$hash;
            $row['sessionVersion']=(int)($row['sessionVersion']??1)+1;
            $row['resetTokenHash']=null;$row['resetExpiresAt']=null;
            unset($row['resetNotBefore'],$row['resetConfirmHash'],$row['resetConfirmExpires']);
            return [['changed'=>true],true];
        }
        return [null,false];
    });
    if (!empty($result[0]['early'])) masterOnboardingJson(409,['error'=>'A megerősítést követő 35 perces várakozás még nem telt le.','notBefore'=>gmdate('c',$result[0]['notBefore'])]);
    if (empty($result[0]['changed'])) masterOnboardingJson(422,['error'=>'A visszaállító link érvénytelen, lejárt vagy már felhasználták.']);
    workerAccountEndSession();
    masterOnboardingJson(200,['message'=>'A jelszó megváltozott. A korábbi munkamenetek érvényüket vesztették.']);
}
