<?php
declare(strict_types=1);
require_once __DIR__ . '/file-nexus.php';
ini_set('display_errors','0');
header('Cache-Control: private, no-store');
header('X-Robots-Tag: noindex, nofollow, noarchive');
header('X-Content-Type-Options: nosniff');
header('Referrer-Policy: no-referrer');
header("Content-Security-Policy: default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; connect-src 'self'; frame-src 'self' about:; img-src 'self'; font-src 'self'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'");
function adr_reply(array $data,int $status=200): never
{
    http_response_code($status); header('Content-Type: application/json; charset=utf-8');
    echo json_encode($data,JSON_UNESCAPED_UNICODE|JSON_THROW_ON_ERROR); exit;
}
function adr_login_attempt(string $private,string $key,string $password,string $hash): bool
{
    $lock=fopen($private . '/login-limits.json','c+');
    if (!$lock || !flock($lock,LOCK_EX)) throw new RuntimeException('Belépésvédelem nem érhető el.');
    @chmod($private . '/login-limits.json',0600);
    try {
        $entries=json_decode(stream_get_contents($lock),true)?:[];
        foreach ($entries as $id=>$item) if (($item['until']??0)<=time()) unset($entries[$id]);
        $id=hash_hmac('sha256',$_SERVER['REMOTE_ADDR']??'unknown',$key);
        $n=(int)($entries[$id]['attempts']??0);
        if ($n>=10) { header('Retry-After: 900'); adr_reply(['ok'=>false,'error'=>'Túl sok belépési kísérlet. Várj 15 percet.'],429); }
        $ok=strlen($password)<=4096 && password_verify($password,$hash);
        if ($ok) unset($entries[$id]);
        else $entries[$id]=['attempts'=>$n+1,'until'=>$entries[$id]['until']??time()+900];
        rewind($lock); ftruncate($lock,0);
        if (fwrite($lock,json_encode($entries,JSON_THROW_ON_ERROR))===false || !fflush($lock)) throw new RuntimeException('Belépésvédelem nem menthető.');
        return $ok;
    } finally { flock($lock,LOCK_UN); fclose($lock); }
}
try {
    if (!defined('ADRIAGROUP_PRIVATE_DIR')) throw new RuntimeException('Hiányzó konfiguráció.');
    define('ADRIAGROUP_INTERNAL',true);
    $private=ADRIAGROUP_PRIVATE_DIR;
    $owner=require $private . '/owner.php';
    $key=base64_decode($owner['encryption_key']??'',true);
    if ($key===false || strlen($key)!==32 || empty(password_get_info($owner['password_hash']??'')['algo'])) throw new RuntimeException('Tulajdonosi konfiguráció nem érhető el.');
    session_name('adr_nexus_owner');
    ini_set('session.use_strict_mode','1'); ini_set('session.use_only_cookies','1');
    session_set_cookie_params(['lifetime'=>0,'path'=>'/admin/','secure'=>true,'httponly'=>true,'samesite'=>'Strict']);
    if (!session_start()) throw new RuntimeException('Munkamenet nem indítható.');
    $fingerprint=hash('sha256',$owner['password_hash']);
    $auth=($_SESSION['owner_fingerprint']??'')===$fingerprint && (int)($_SESSION['expires_at']??0)>time();
    if (!$auth) unset($_SESSION['owner_fingerprint'],$_SESSION['expires_at'],$_SESSION['email_previews'],$_SESSION['audience_previews']);
    $_SESSION['csrf']??=bin2hex(random_bytes(32));
    $method=$_SERVER['REQUEST_METHOD']??'GET';
    $action=is_string($_GET['action']??null)?$_GET['action']:'';
    $json=$action!=='' || str_contains($_SERVER['HTTP_ACCEPT']??'','application/json');
    if ($auth && !$json && ($_GET['view']??'')==='insurance' && in_array($method,['GET','POST'],true)) {
        require_once __DIR__.'/insurance-admin.php';
        adrInsuranceAdminPage(dirname($private,2),$_SESSION['csrf']);
    }
    if ($method==='GET' && !$json) {
        if($auth && ($_GET['view']??'')==='platform-category-ads'){
            $nexus=new AdriaFileNexus(dirname($private,2),$private,$key);
            $platformAdsAdminConfig=['endpoint'=>'adriagroup-nexus.php?view=platform-category-ads','csrf'=>$_SESSION['csrf'],'countries'=>$nexus->countries()];
            session_write_close();
            ?><!doctype html><html lang="hu"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Nexus – Platformhirdetések</title><meta name="robots" content="noindex,nofollow"></head><body><main style="max-width:1500px;margin:auto;padding:16px"><p><a href="adriagroup-nexus.php">Vissza a Nexushoz</a></p><?php require dirname(__DIR__,2).'/platform-category-ads/ui/admin.php'; ?></main></body></html><?php
            exit;
        }
        if($auth && ($_GET['view']??'')==='owner-overview'){
            $nexus=new AdriaFileNexus(dirname($private,2),$private,$key);
            $ownerOverviewEndpoint='adriagroup-nexus.php?view=owner-overview';
            $ownerOverviewCsrf=$_SESSION['csrf'];
            $ownerOverviewCountries=$nexus->countries();
            session_write_close();
            ?><!doctype html><html lang="hu"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Nexus – Országos főadmin</title><meta name="robots" content="noindex,nofollow"></head><body><main style="max-width:1500px;margin:auto;padding:16px"><p><a href="adriagroup-nexus.php">Vissza a Nexushoz</a></p><?php require dirname(__DIR__).'/overview-ui/panel.php'; ?></main></body></html><?php
            exit;
        }
        session_write_close();
        $assetPrefix='../services/adriagroup/';
        ?><!doctype html><html lang="hu"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>ADRIAGROUP · Tulajdonosi vezérlőpult</title><meta name="robots" content="noindex,nofollow"></head><body><?php require __DIR__ . '/ui.php'; ?></body></html><?php
        exit;
    }
    $input=[];
    if ($method==='POST') {
        if ((int)($_SERVER['CONTENT_LENGTH']??0)>220000) adr_reply(['ok'=>false,'error'=>'A kérés túl nagy.'],413);
        $body=file_get_contents('php://input',false,null,0,1500001);
        if (strlen($body)>(($_GET['action']??'')==='platform-save'?1500000:220000)) adr_reply(['ok'=>false,'error'=>'A kérés túl nagy.'],413);
        $input=json_decode($body,true,32,JSON_THROW_ON_ERROR);
        if (!is_array($input)) throw new InvalidArgumentException('Érvénytelen kérés.');
        if (!is_string($_SERVER['HTTP_X_CSRF_TOKEN']??null) || !hash_equals($_SESSION['csrf'],$_SERVER['HTTP_X_CSRF_TOKEN']))
            adr_reply(['ok'=>false,'error'=>'Érvénytelen vagy lejárt űrlap.'],403);
    } elseif ($method!=='GET') adr_reply(['ok'=>false,'error'=>'Nem támogatott kérés.'],405);
    if ($action==='login') {
        if ($method!=='POST') adr_reply(['ok'=>false,'error'=>'POST szükséges.'],405);
        if (!is_string($input['password']??null) || !adr_login_attempt($private,$key,$input['password'],$owner['password_hash']))
            adr_reply(['ok'=>false,'error'=>'A tulajdonosi jelszó nem megfelelő.'],401);
        session_regenerate_id(true);
        $_SESSION=['owner_fingerprint'=>$fingerprint,'expires_at'=>time()+3600,'csrf'=>bin2hex(random_bytes(32))];
        adr_reply(['ok'=>true,'csrf'=>$_SESSION['csrf']]);
    }
    if (!$auth) {
        if ($action!=='') adr_reply(['ok'=>false,'error'=>'Tulajdonosi belépés szükséges.'],401);
        adr_reply(['ok'=>true,'authenticated'=>false,'configured'=>true,'csrf'=>$_SESSION['csrf']]);
    }
    if ($action==='logout') {
        if ($method!=='POST') adr_reply(['ok'=>false,'error'=>'POST szükséges.'],405);
        $_SESSION=[]; session_destroy();
        setcookie('adr_nexus_owner','',['expires'=>time()-3600,'path'=>'/admin/','secure'=>true,'httponly'=>true,'samesite'=>'Strict']);
        adr_reply(['ok'=>true]);
    }
    $country=$_GET['country']??$input['country']??'hu';
    if (!is_string($country)) throw new InvalidArgumentException('Érvénytelen ország.');
    $nexus=new AdriaFileNexus(dirname($private,2),$private,$key);
    $nexus->settings($country); // validates the private, extensible registry
    if (isset($input['country']) && $input['country']!==$country) throw new InvalidArgumentException('Az országazonosítók nem egyeznek.');
    if ($action==='') {
        $countries=$nexus->countries();
        adr_reply(['ok'=>true,'authenticated'=>true,'configured'=>true,'storage'=>'files','csrf'=>$_SESSION['csrf'],'countries'=>$countries,'websites'=>$nexus->websites($country)]+$nexus->state($country));
    }
    if ($action==='mail-counter') {
        session_write_close(); adr_reply(['ok'=>true]+$nexus->counter($country));
    }
    if ($action==='campaigns' && $method==='GET') adr_reply(['ok'=>true,'campaigns'=>$nexus->campaignList($country)]);
    if ($action==='staff-state' && $method==='GET') adr_reply(['ok'=>true]+$nexus->source($country));
    if($action==='platform-state' && $method==='GET'){session_write_close();adr_reply($nexus->source($country,$action));}
    if($action==='owner-overview' && $method==='GET'){
        session_write_close();
        adr_reply(['ok'=>true]+$nexus->source($country,$action,['days'=>(int)($_GET['days']??30)]));
    }
    if ($action==='list-sites' && $method==='GET') adr_reply(['ok'=>true,'country'=>$country,'websites'=>$nexus->websites($country)]);
    if ($action==='invoice-list' && $method==='GET') {
        require_once dirname(__DIR__).'/billing/actions.php';
        adr_reply(adr_invoice_action(dirname($private,2),$country,$action,[]) + ['csrf'=>$_SESSION['csrf']]);
    }
    if ($method!=='POST') adr_reply(['ok'=>false,'error'=>'A módosításhoz POST szükséges.'],405);
    if($action==='platform-save'){if(($input['invoiceOperation']??'')==='send')set_time_limit(80);session_write_close();adr_reply($nexus->source($country,$action,$input));}
    if(in_array($action,['owner-verify-email','owner-review'],true)){
        session_write_close();
        adr_reply(['ok'=>true]+$nexus->source($country,$action,$input));
    }
    if ($action==='invoice-send') {
        session_write_close();
        require_once dirname(__DIR__).'/billing/actions.php';
        adr_reply(adr_invoice_action(dirname($private,2),$country,$action,$input));
    }
    if ($action==='save-country') adr_reply(['ok'=>true]+$nexus->saveCountry($input));
    if ($action==='save-site') adr_reply(['ok'=>true]+$nexus->saveWebsite($country,$input));
    if (in_array($action,['save-account','set-account-active','boss-message'],true))
        adr_reply(['ok'=>true]+$nexus->source($country,$action,$input));
    if ($action==='save-settings') {
        if (!is_array($input['settings']??null)) throw new InvalidArgumentException('Hiányzó beállítások.');
        if (array_intersect(array_keys($input['settings']),['imap_password','smtp_password','_expected_revision']))
            throw new InvalidArgumentException('Érvénytelen beállításmezők.');
        $changes=$input['settings']+['imap_password'=>$input['imap_password']??'','smtp_password'=>$input['smtp_password']??''];
        if (array_key_exists('settings_revision',$input)) $changes['_expected_revision']=$input['settings_revision'];
        $result=$nexus->saveSettings($country,$changes);
        unset($_SESSION['email_previews'][$country],$_SESSION['audience_previews'][$country]);
        adr_reply(['ok'=>true]+$result);
    }
    if (in_array($action,['save-account-email','delete-account'],true)) adr_reply(['ok'=>true]+$nexus->source($country,$action,$input));
    if ($action==='preview-email') {
        foreach (['subject','body'] as $name) if (!is_string($input[$name]??null)) throw new InvalidArgumentException('Hiányzó levélszöveg.');
        $to=$input['to']??'';
        if (!is_string($to) || ($to!=='' && !filter_var($to,FILTER_VALIDATE_EMAIL))) throw new InvalidArgumentException('Érvénytelen címzett.');
        $s=$nexus->settings($country);
        $html=adr_email_template($nexus->countryBrand($country),$input['subject'],$input['body'],$s);
        $token=bin2hex(random_bytes(32));
        $_SESSION['email_previews'][$country][$token]=['at'=>time(),'subject'=>$input['subject'],'body_hash'=>hash('sha256',$input['body']),'to'=>$to,'revision'=>$nexus->revision($country)];
        $_SESSION['email_previews'][$country]=array_slice($_SESSION['email_previews'][$country],-5,null,true);
        adr_reply(['ok'=>true,'html'=>$html,'preview_token'=>$token]);
    }
    if ($action==='send-direct') {
        $token=$input['preview_token']??'';
        if (!is_string($token)) throw new InvalidArgumentException('Hiányzó előnézet.');
        $p=$_SESSION['email_previews'][$country][$token]??null;
        if (!$p || time()-$p['at']>600 || !is_string($input['body']??null) || $p['subject']!==($input['subject']??null)
            || !hash_equals($p['body_hash'],hash('sha256',$input['body'])) || $p['to']!==($input['to']??null) || $p['to']===''
            || !hash_equals($p['revision'],$nexus->revision($country))) throw new InvalidArgumentException('Kérj új előnézetet a pontos címzettel és levélszöveggel.');
        unset($_SESSION['email_previews'][$country][$token]); // Single-use BEFORE external delivery.
        session_write_close();
        $s=$nexus->settings($country,true);
        $html=adr_email_template($nexus->countryBrand($country),$input['subject'],$input['body'],$s);
        AdriaMail::send($s,$nexus->countryBrand($country),$p['to'],$input['subject'],$html);
        adr_reply(['ok'=>true,'message'=>'A Loopia levelezőszerver átvette a levelet.']);
    }
    if ($action==='preview-campaign') {
        // No inferred consent from public profiles or a stale recipient export.
        adr_reply(['ok'=>true,'ready'=>false,'count'=>null,'error'=>'Az igazolt regisztrációs és hozzájárulási címzettforrás még nincs bekötve. Egyedi levél küldhető; tömeges küldés nem indul.']);
    }
    if (in_array($action,['create-campaign','process-campaign'],true)) throw new InvalidArgumentException('Tömeges levél nem küldhető igazolt, élő hozzájárulási címzettforrás nélkül.');
    throw new InvalidArgumentException('Ismeretlen művelet.');
} catch (InvalidArgumentException|JsonException $e) {
    adr_reply(['ok'=>false,'error'=>$e instanceof JsonException?'Érvénytelen JSON-kérés.':$e->getMessage()],400);
} catch (Throwable $e) {
    adr_reply(['ok'=>false,'error'=>'A művelet nem sikerült. A védett adatok vagy a külső kapcsolat nem érhető el.'],503);
}
