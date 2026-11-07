<?php
declare(strict_types=1);

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
require_once __DIR__.'/worker-account-core.php';
require_once __DIR__.'/sos-core.php';
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, private');
header('X-Content-Type-Options: nosniff');
header('X-Robots-Tag: noindex, nofollow');
function sosReply(int $code,array $data): never {
    http_response_code($code); echo json_encode($data,JSON_UNESCAPED_UNICODE|JSON_INVALID_UTF8_SUBSTITUTE); exit;
}
try {
    sosContext();
    if (in_array($_GET['action'] ?? '', ['login','logout'],true)) {
        // Reuse existing role-aware authentication, throttling and session rotation.
        require __DIR__.'/master-account-service.php';
        exit;
    }
    if (!workerAccountStartSession()) throw new RuntimeException('Biztonságos HTTPS-munkamenet szükséges.');
    $action=$_GET['action'] ?? 'context';
    $account=workerCurrentAccount('master');
    $profiles=sosLoadProfiles();
    $can=$account!==null && sosApproved($account,$profiles);
    if ($_SERVER['REQUEST_METHOD']==='GET') {
        if ($action==='context') {
            $standby=$account ? sosStore(static fn(array &$s): mixed=>$s['standby'][$account['id']] ?? null) : null;
            sosReply(200,['ok'=>true,'csrf'=>$_SESSION['worker_csrf'],'authenticated'=>$account!==null,
                'account'=>$account ? ['id'=>$account['id'],'name'=>trim(($account['firstName'] ?? '').' '.($account['lastName'] ?? ''))] : null,
                'canStandby'=>$can,'standby'=>$standby,'categories'=>sosCategories(),'radiusKm'=>60,'delivery'=>'inbox']);
        }
        if ($action==='inbox') {
            if (!$can) sosReply(403,['ok'=>false,'error'=>'Csak jóváhagyott, aktív mester nyithatja meg a SOS-fiókját.']);
            $alerts=sosStore(static function(array &$s) use($account): array {
                $out=[];
                foreach ($s['alerts'] as $a) {
                    if ($a['expiresAt']<=time() || !isset($a['recipients'][$account['id']])) continue;
                    $recipient=$a['recipients'][$account['id']];
                    unset($a['recipients'],$a['sender'],$a['signature']);
                    $out[]=array_merge($a,$recipient);
                }
                return array_reverse($out);
            });
            sosReply(200,['ok'=>true,'alerts'=>$alerts]);
        }
        sosReply(404,['ok'=>false,'error'=>'Ismeretlen művelet.']);
    }
    if ($_SERVER['REQUEST_METHOD']!=='POST') sosReply(405,['ok'=>false,'error'=>'POST kérés szükséges.']);
    if (!workerAccountSameOriginRequest()) sosReply(403,['ok'=>false,'error'=>'Csak azonos oldalról indított kérés engedélyezett.']);
    if (!str_starts_with(strtolower($_SERVER['CONTENT_TYPE'] ?? ''),'application/json')) sosReply(415,['ok'=>false,'error'=>'JSON kérés szükséges.']);
    $raw=file_get_contents('php://input',false,null,0,16001);
    $in=is_string($raw) && strlen($raw)<=16000 ? json_decode($raw,true) : null;
    if (!is_array($in)) sosReply(422,['ok'=>false,'error'=>'Hibás vagy túl nagy kérés.']);
    $csrf=$_SERVER['HTTP_X_CSRF_TOKEN'] ?? $in['csrfToken'] ?? '';
    if (!is_string($csrf) || !workerValidCsrf($csrf)) sosReply(403,['ok'=>false,'error'=>'A munkamenet lejárt. Frissítse az oldalt.']);
    if ($action==='standby') {
        if (!$can) sosReply(403,['ok'=>false,'error'=>'Készenlétet csak saját, jóváhagyott és aktív profilhoz tartozó mesterfiók vállalhat.']);
        if (!is_bool($in['enabled'] ?? null)) throw new InvalidArgumentException('Hibás készenléti állapot.');
        $standby=null;
        if ($in['enabled']) {
            $coords=sosCoordinates($in);
            $cats=$in['categories'] ?? null;
            if (!is_array($cats) || !array_is_list($cats) || !$cats || count($cats)>8) throw new InvalidArgumentException('Válasszon legalább egy SOS-szolgáltatást.');
            foreach ($cats as $cat) if (!is_string($cat) || !isset(sosCategories()[$cat])) throw new InvalidArgumentException('Ismeretlen SOS-szolgáltatás.');
            $standby=array_merge($coords,['enabled'=>true,'categories'=>array_values(array_unique($cats)),'expiresAt'=>time()+43200]);
        }
        sosStore(static function(array &$s) use($standby,$account): void {
            if ($standby) $s['standby'][$account['id']]=$standby; else unset($s['standby'][$account['id']]);
        });
        sosReply(200,['ok'=>true,'standby'=>$standby]);
    }
    if ($action==='respond') {
        if (!$can) sosReply(403,['ok'=>false,'error'=>'Jóváhagyott mesterfiók szükséges.']);
        $id=sosText($in,'id',32,32); $decision=$in['decision'] ?? '';
        if (!in_array($decision,['accepted','declined'],true)) throw new InvalidArgumentException('Hibás válasz.');
        $result=sosStore(static function(array &$s) use($id,$decision,$account): bool {
            if (!isset($s['alerts'][$id]['recipients'][$account['id']]) || $s['alerts'][$id]['expiresAt']<=time()) return false;
            // The first response is final, so retries cannot reverse another action.
            $old=$s['alerts'][$id]['recipients'][$account['id']]['status'];
            if ($old!==$decision && $old!=='pending') return false;
            $s['alerts'][$id]['recipients'][$account['id']]['status']=$decision;
            return true;
        });
        if (!$result) sosReply(404,['ok'=>false,'error'=>'A riasztás nem elérhető vagy már megválaszolták.']);
        sosReply(200,['ok'=>true,'status'=>$decision]);
    }
    if ($action==='dispatch') {
        if (($in['consent'] ?? false)!==true) throw new InvalidArgumentException('Hozzájárulás szükséges az elérhetőség megosztásához.');
        $coords=sosCoordinates($in);
        $category=$in['category'] ?? '';
        if (!is_string($category) || !isset(sosCategories()[$category])) throw new InvalidArgumentException('Válasszon SOS-szolgáltatást.');
        $phone=workerAccountNormalizePhone($in['contactPhone'] ?? null);
        if (!$phone) throw new InvalidArgumentException('Adjon meg érvényes visszahívási telefonszámot.');
        $request=array_merge($coords,['category'=>$category,'province'=>sosText($in,'province',100),
            'city'=>sosText($in,'city',100),'description'=>sosText($in,'description',2000,5),
            'contactName'=>sosText($in,'contactName',100),'contactPhone'=>$phone]);
        $accounts=sosAccounts(); $sender=hash('sha256',session_id());
        $ip=workerAccountRequestIp();
        if (!$ip) sosReply(403,['ok'=>false,'error'=>'A kérés nem azonosítható.']);
        $result=sosStore(static function(array &$s) use($request,$accounts,$profiles,$sender,$ip): array {
            $now=time();
            // Session retries return the already persisted request, rather than notifying twice.
            $signature=hash('sha256',json_encode($request));
            foreach ($s['alerts'] as $old) if ($old['sender']===$sender && $old['expiresAt']>$now
                && $old['signature']===$signature) return ['id'=>$old['id'],'recipientCount'=>count($old['recipients']),'expiresAt'=>$old['expiresAt'],'delivery'=>'inbox'];
            foreach (['ip:'.hash('sha256',$ip),'session:'.$sender] as $key) {
                $limit=$s['limits'][$key] ?? ['count'=>0,'reset'=>$now+3600];
                if ($limit['count']>=6) return ['rateLimited'=>true];
            }
            foreach (['ip:'.hash('sha256',$ip),'session:'.$sender] as $key) {
                $s['limits'][$key] ??= ['count'=>0,'reset'=>$now+3600];
                $s['limits'][$key]['count']++;
            }
            $recipients=sosMatch($s,$request,$accounts,$profiles,$now);
            $id=bin2hex(random_bytes(16)); $expiry=$now+3600;
            // No recipients means no stored contact data and no false notification.
            if ($recipients) $s['alerts'][$id]=array_merge($request,[
                'id'=>$id,'sender'=>$sender,'signature'=>$signature,'createdAt'=>$now,'expiresAt'=>$expiry,'recipients'=>$recipients]);
            return ['id'=>$recipients ? $id : null,'recipientCount'=>count($recipients),'expiresAt'=>$expiry,'delivery'=>'inbox'];
        });
        if (isset($result['rateLimited'])) sosReply(429,['ok'=>false,'error'=>'Túl sok riasztás. Később próbálja újra vagy használja a kézi megosztást.']);
        sosReply(200,array_merge(['ok'=>true],$result));
    }
    sosReply(404,['ok'=>false,'error'=>'Ismeretlen művelet.']);
} catch (InvalidArgumentException $e) { sosReply(422,['ok'=>false,'error'=>$e->getMessage()]); }
catch (Throwable $e) { sosReply(503,['ok'=>false,'error'=>'A SOS-szolgáltatás most nem elérhető. A kézi megosztást továbbra is használhatja.']); }
