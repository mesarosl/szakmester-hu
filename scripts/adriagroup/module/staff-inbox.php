<?php
declare(strict_types=1);
// Included only after native authentication. Recipient identity is never supplied by the browser.
if(!function_exists('getAuthUser')||!function_exists('adr_nexus_source')) {http_response_code(404);exit;}
$u=getAuthUser();
if(!$u||empty($u['nexus_id'])) {http_response_code(403);exit;}
[$source,$country,$config]=adr_nexus_source();
header('Cache-Control: private, no-store');
header('X-Robots-Tag: noindex,nofollow,noarchive');
header('Referrer-Policy: no-referrer');
$csrf=hash_hmac('sha256','STAFF-INBOX:'.$country.':'.($_COOKIE[AUTH_COOKIE]??''),$config['key']);
$error='';
try {
    if($_SERVER['REQUEST_METHOD']==='POST') {
        if(!is_string($_POST['adr_csrf']??null)||!hash_equals($csrf,$_POST['adr_csrf'])) {
            http_response_code(403);throw new InvalidArgumentException('Lejárt vagy érvénytelen űrlap.');
        }
        if(isset($_POST['adr_password'])) {
            if(!is_string($_POST['adr_password'])||$_POST['adr_password']!==($_POST['adr_password_confirm']??null))
                throw new InvalidArgumentException('Az új jelszó és a megerősítés nem egyezik.');
            $source->changeOwnPassword($country,$u['nexus_id'],$_POST['adr_password']);
            setCookieHeader('',-86400);
            header('Location: '.SITE_URL.'/admin/');exit;
        }
        if(isset($_POST['adr_mark'])) $source->acknowledge($country,$u['nexus_id'],(string)$_POST['adr_mark']);
        header('Location: ?adr_inbox=1');exit;
    }
} catch(InvalidArgumentException $e) {$error=$e->getMessage();}
$messages=$source->messages($country,$u['nexus_id']);
$h=fn($v):string=>htmlspecialchars((string)$v,ENT_QUOTES|ENT_SUBSTITUTE,'UTF-8');
?><!doctype html><html lang="hu"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Boss message – saját adminpostaláda</title>
<style>body{margin:0;background:#101e30;color:#edf2f7;font:16px/1.6 system-ui}main{max-width:860px;margin:auto;padding:28px 20px}a{color:#ffb66a}h1{font-size:32px}article,form.password{background:#192d44;border:1px solid #34506f;padding:22px;margin:18px 0}p.message{white-space:pre-wrap;overflow-wrap:anywhere}button,input{font:inherit;padding:10px}button{background:#ffb66a;color:#101e30;border:0;cursor:pointer}label{display:block;margin-top:14px}input{width:100%;box-sizing:border-box}small{color:#bac8db}.error{background:#752936;padding:14px}.unread{border-left:4px solid #ffb66a}footer{margin-top:35px;color:#bac8db}</style></head><body><main>
<a href="<?= $h(SITE_URL) ?>/admin/">Vissza a saját adminhoz</a>
<h1>Boss message</h1><p><?= $h($u['name']) ?> · <?= $h($country) ?> · <?= $u['nexus_role']==='admin'?'Főadmin':'Moderátor' ?></p>
<?php if($error!==''):?><p class="error" role="alert"><?= $h($error) ?></p><?php endif;?>
<?php if(!empty($u['must_change_password'])):?><p>A kezdeti hozzáférés után saját jelszót kell beállítanod. Addig az országos szerkesztési műveletek nem érhetők el.</p><?php endif;?>
<?php if(str_starts_with((string)($_COOKIE[AUTH_COOKIE]??''),'adr:')):?>
<form method="post" class="password"><h2><?= !empty($u['must_change_password'])?'Kötelező első jelszócsere':'Saját jelszó cseréje' ?></h2><input type="hidden" name="adr_csrf" value="<?= $h($csrf) ?>"><label>Új jelszó (legalább 12 karakter)<input type="password" name="adr_password" minlength="12" autocomplete="new-password" required></label><label>Új jelszó megerősítése<input type="password" name="adr_password_confirm" minlength="12" autocomplete="new-password" required></label><p><button type="submit">Jelszó mentése és új belépés</button></p></form>
<?php endif;?>
<h2>Saját belső üzeneteid</h2>
<?php if(!$messages):?><p>Még nem érkezett tulajdonosi üzenet.</p><?php endif;?>
<?php foreach($messages as $m):?><article class="<?= empty($m['read_at'])?'unread':'' ?>"><small>BOSS MESSAGE · <?= $h($m['sent_at']) ?> · <?= empty($m['read_at'])?'Olvasatlan':'Olvasottnak jelölve' ?></small><h2><?= $h($m['subject']) ?></h2><p class="message"><?= $h($m['body']) ?></p><?php if(empty($m['read_at'])):?><form method="post"><input type="hidden" name="adr_csrf" value="<?= $h($csrf) ?>"><button type="submit" name="adr_mark" value="<?= $h($m['id']) ?>">Olvasottnak jelölöm</button></form><?php endif;?></article><?php endforeach;?>
<footer>ADRIAGROUP · Privát, országonként elkülönített postaláda</footer></main></body></html>
