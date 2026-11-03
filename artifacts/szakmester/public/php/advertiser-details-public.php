<?php
declare(strict_types=1);

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
require_once __DIR__.'/email-registration-context.php';
require_once __DIR__.'/advertiser-details-core.php';
if (!defined('MASTER_ONBOARDING_NO_MEDIA_BOOTSTRAP')) define('MASTER_ONBOARDING_NO_MEDIA_BOOTSTRAP',true);
require_once __DIR__.'/master-registration-core.php';
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');
try {
    $context=emailRegistrationContext();
    $id=$_GET['id'] ?? '';
    $originCountry=strtoupper($context['country']);
    $market=is_string($_GET['market'] ?? null)?strtoupper($_GET['market']):$originCountry;
    $today=(new DateTimeImmutable('today',new DateTimeZone('Europe/Vienna')))->format('Y-m-d');
    if($market==='IT'||!in_array($market,ADVERTISER_CONTACT_COUNTRIES,true)){http_response_code(404);echo '{"ok":false}';exit;}
    if (!is_string($id) || !preg_match('/^[a-f0-9]{32}$/D',$id)) {http_response_code(404);echo '{"ok":false}';exit;}
    $result=registrationWithStore(static function(array &$state) use ($id,$market,$originCountry,$today): array {
        $row=$state['applications'][$originCountry.':'.$id] ?? null;
        if (!is_array($row) || ($row['status'] ?? '')!=='approved'
            || empty($row['approvedAt']) || empty($row['package']['endsAt'])
            || empty($row['package']['startsAt']) || $row['package']['startsAt']>$today
            || $row['package']['endsAt']<$today
            || !is_array($row['draft'] ?? null)) return [null,false];
        $name='';$selected=false;
        foreach($row['draft']['listings'] ?? [] as $listing) {
            if(is_array($listing) && ($listing['country'] ?? '')===$market
                && is_string($listing['displayName'] ?? null)) {$name=$listing['displayName'];$selected=true;break;}
        }
        if(!$selected)return [null,false];
        $snapshot=$row['draft']['advertiserDetails'] ?? null;
        if (is_array($snapshot) && array_key_exists('publicName',$snapshot)) $name=$snapshot['publicName'];
        return [['name'=>$name,'details'=>advertiserDetailsPublic($snapshot,$market)],false];
    });
    if(!is_array($result)){http_response_code(404);echo '{"ok":false}';exit;}
    echo json_encode(['ok'=>true]+$result,JSON_UNESCAPED_UNICODE|JSON_INVALID_UTF8_SUBSTITUTE);
} catch(Throwable) {http_response_code(503);echo '{"ok":false}';}
