<?php
declare(strict_types=1);
require_once __DIR__ . '/native-source.php';
function adr_nexus_source(): array
{
    if (!defined('ADRIAGROUP_INTERNAL')) define('ADRIAGROUP_INTERNAL',true);
    $root=dirname(__DIR__,3);
    $config=require $root.'/admin-data/adriagroup-bridge/config.php';
    $country=defined('COUNTRY')?(string)COUNTRY:($config['countries'][0]??'');
    return [new AdriaNativeSource($root,$config),$country,$config];
}
function adr_nexus_current_user(): ?array
{
    $token=$_COOKIE[AUTH_COOKIE]??'';
    if(!is_string($token)||!str_starts_with($token,'adr:')) return null;
    try {[$source,$country]=adr_nexus_source();return $source->staffSession($country,$token);}
    catch(Throwable $e){return null;}
}
function adr_nexus_try_login(): void
{
    if(!isset($_POST['login_pw'])||!is_string($_POST['login_pw'])||!is_string($_POST['login_user']??null)||trim($_POST['login_user'])==='') return;
    try {
        [$source,$country]=adr_nexus_source();
        $token=$source->staffLogin($country,trim($_POST['login_user']),$_POST['login_pw']);
        if($token) {setCookieHeader($token,28800);header('Location: '.SITE_URL.'/admin/?adr_inbox=1');exit;}
    } catch(Throwable $e) { /* Existing native login remains available; managed auth fails closed. */ }
}
function adr_nexus_staff_gate(): void
{
    $user=getAuthUser();
    if(!$user||empty($user['nexus_id'])) return;
    if(isset($_GET['adr_inbox'])||isset($_POST['adr_mark'])||isset($_POST['adr_password'])||!empty($user['must_change_password'])) {
        require __DIR__.'/staff-inbox.php';exit;
    }
}
function adr_nexus_boss_link(): void
{
    try {
        $user=getAuthUser();if(!$user||empty($user['nexus_id']))return;
        [$source,$country]=adr_nexus_source();
        $unread=count(array_filter($source->messages($country,$user['nexus_id']),fn(array $m):bool=>empty($m['read_at'])));
        echo '<a href="?adr_inbox=1" style="position:fixed;bottom:18px;right:18px;z-index:9999;padding:12px 18px;background:#112b45;color:white;border:1px solid #ed913f;text-decoration:none;border-radius:4px">Boss message ('.(int)$unread.')</a>';
    }catch(Throwable $e){/* No private data is rendered on storage failures. */}
}
function adr_nexus_filter_auth(array $user): ?array
{
    try {
        if (!defined('ADRIAGROUP_INTERNAL')) define('ADRIAGROUP_INTERNAL',true);
        [$source,$country]=adr_nexus_source();
        return $source->filterUser($country,$user);
    } catch (Throwable $e) { return null; } // Fail closed; never revive revoked cookies.
}
