<?php
declare(strict_types=1);
// ADR_NEXUS_TEAM_V2: native entry for countries without an older PHP admin shell.
$hosts=['dobrymistrz.pl'=>'pl','werkbijons.eu'=>'nl'];
$host=preg_replace('/^www\./','',strtolower(explode(':',(string)($_SERVER['HTTP_HOST']??''))[0]));
if(!isset($hosts[$host])) {http_response_code(404);exit;}
define('COUNTRY',$hosts[$host]);
define('AUTH_COOKIE','adr_team_'.COUNTRY);
define('SITE_URL','https://www.'.$host);
if(strtolower((string)$_SERVER['HTTP_HOST'])!=='www.'.$host) {
    $q=$_SERVER['QUERY_STRING']??'';
    header('Location: '.SITE_URL.'/admin/'.($q!==''&&!preg_match('/[\r\n]/',$q)?'?'.$q:''),true,($_SERVER['REQUEST_METHOD']??'GET')==='POST'?307:302);exit;
}
header('Cache-Control: private, no-store');
header('X-Robots-Tag: noindex,nofollow,noarchive');
header('X-Content-Type-Options: nosniff');
header('Referrer-Policy: no-referrer');
require_once dirname(__DIR__).'/services/adriagroup/module/native-guard.php';
session_name('adr_tools_'.COUNTRY);
session_set_cookie_params(['path'=>'/admin/','secure'=>true,'httponly'=>true,'samesite'=>'Strict']);
if(!session_start()){http_response_code(503);exit;}
function getAuthUser():?array {return adr_nexus_current_user();}
function loggedIn():bool {return getAuthUser()!==null;}
function isAdmin():bool {$u=getAuthUser();return $u&&$u['nexus_role']==='admin'&&in_array('all',$u['perms'],true)&&empty($u['must_change_password']);}
function canDo(string $p):bool {
    $u=getAuthUser();return $u&&empty($u['must_change_password'])&&(in_array('all',$u['perms'],true)||in_array($p,$u['perms'],true));
}
function setCookieHeader(string $value,int $maxAge=28800):void {
    setcookie(AUTH_COOKIE,$value,['expires'=>time()+$maxAge,'path'=>'/','secure'=>true,'httponly'=>true,'samesite'=>'Strict']);
}
function portal_h(mixed $v):string {return htmlspecialchars((string)$v,ENT_QUOTES|ENT_SUBSTITUTE,'UTF-8');}
$labels=COUNTRY==='pl'
    ? ['title'=>'Panel administracyjny','username'=>'Nazwa użytkownika','password'=>'Hasło','login'=>'Zaloguj się','error'=>'Nieprawidłowe dane logowania.','logout'=>'Wyloguj się','banners'=>'Reklamy','articles'=>'Porady i artykuły','pending'=>'Zgłoszenia','unavailable'=>'Brak uprawnień do tego narzędzia. Uprawnienia ustala właściciel w Nexus.']
    : ['title'=>'Beheerpaneel','username'=>'Gebruikersnaam','password'=>'Wachtwoord','login'=>'Inloggen','error'=>'Ongeldige inloggegevens.','logout'=>'Uitloggen','banners'=>'Advertenties','articles'=>'Tips en artikelen','pending'=>'Suggesties','unavailable'=>'Geen toegang tot deze functie. De eigenaar beheert uw rechten in Nexus.'];
adr_nexus_try_login();
$user=getAuthUser();
[$source,$country,$config]=adr_nexus_source();
$logoutCsrf=hash_hmac('sha256','STAFF-LOGOUT:'.$country.':'.($_COOKIE[AUTH_COOKIE]??''),$config['key']);
if(isset($_POST['logout'])&&$user) {
    if(!is_string($_POST['csrf']??null)||!hash_equals($logoutCsrf,$_POST['csrf'])) {http_response_code(403);exit;}
    setCookieHeader('',-86400);header('Location: '.SITE_URL.'/admin/');exit;
}
if($user) adr_nexus_staff_gate();
$tab=is_string($_GET['tab']??null)?$_GET['tab']:'inbox';
ob_start();
if($user) {
    if($tab==='banners'&&canDo('banners')) {
        require __DIR__.'/ad-slider-admin.php';require __DIR__.'/ad-surface-admin.php';
    } elseif($tab==='articles'&&canDo('articles')) {
        require __DIR__.'/daily-tips-admin.php';
    } elseif($tab==='pending'&&canDo('pending')) {
        require __DIR__.'/community-admin.php';
    } else echo '<p>'.portal_h($labels['unavailable']).'</p>';
}
$content=ob_get_clean();
?><!doctype html><html lang="<?= portal_h(COUNTRY) ?>"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title><?= portal_h($labels['title']) ?> · <?= portal_h($host) ?></title>
<style>body{margin:0;background:#101e30;color:#eaf0f7;font:16px/1.6 system-ui}main{max-width:1120px;padding:24px;margin:auto;min-height:90vh}a{color:#ffc083}nav{display:flex;gap:20px;flex-wrap:wrap}form.login,.tool{background:white;color:#19293c;padding:24px;margin:24px 0}label{display:block;margin:12px 0}input,select,textarea,button{font:inherit;padding:9px;box-sizing:border-box;max-width:100%}input,textarea{width:100%}input[type=radio],input[type=checkbox]{width:auto}button,.btn{background:#ffb66a;color:#18293b;border:0;cursor:pointer;padding:10px 16px}form.logout{margin-left:auto}article,.tbl-card{padding:14px}table{border-collapse:collapse;width:100%}td,th{padding:8px;border:1px solid #ccc}.table-responsive{overflow:auto}.form-control{width:100%}.text-muted,small{color:#63788d}.alert{padding:12px;background:#f0e5d8}.d-flex,.row{display:flex;gap:12px;flex-wrap:wrap}.mb-3,.mb-4{margin-bottom:18px}footer{margin:32px 0;color:#bac8db}@media(max-width:650px){main{padding:16px}.tool,form.login{padding:14px}table{font-size:13px}}</style></head><body><main><h1><?= portal_h($host) ?></h1><p><?= portal_h($labels['title']) ?></p>
<?php if(!$user):?><form method="post" class="login">
<?php if(isset($_POST['login_pw'])):?><p role="alert"><?= portal_h($labels['error']) ?></p><?php endif;?>
<label><?= portal_h($labels['username']) ?><input name="login_user" autocomplete="username" required></label><label><?= portal_h($labels['password']) ?><input name="login_pw" type="password" autocomplete="current-password" required></label><button><?= portal_h($labels['login']) ?></button></form>
<?php else:?><nav><a href="?adr_inbox=1">Boss message</a>
<?php foreach(['banners','articles','pending'] as $p) if(canDo($p)):?><a href="?tab=<?= portal_h($p) ?>"><?= portal_h($labels[$p]) ?></a><?php endif;?>
<form method="post" class="logout"><input type="hidden" name="csrf" value="<?= portal_h($logoutCsrf) ?>"><button name="logout" value="1"><?= portal_h($labels['logout']) ?></button></form></nav><section class="tool"><?= $content ?></section><?php endif;?>
<footer>ADRIAGROUP · <?= portal_h($host) ?></footer></main></body></html>
