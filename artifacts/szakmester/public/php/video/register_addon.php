<?php
declare(strict_types=1);

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
require_once __DIR__.'/autoload.php';
try {
    $country=is_string($_GET['country']??null)?$_GET['country']:null;
    $context=\Szakmester\Video\DomainContext::request($country);
    $preferences=['videoConsent'=>false,'commentConsent'=>false,'musicStyle'=>'modern_pop'];
    $e=static fn($value)=>htmlspecialchars((string)$value,ENT_QUOTES|ENT_SUBSTITUTE,'UTF-8');
    header('Content-Type: text/html; charset=utf-8');
    header('Cache-Control: no-store');
    require __DIR__.'/Views/register_addon.php';
} catch (\Throwable) {
    http_response_code(422);
    echo 'VIDEO_DOMAIN_OR_COUNTRY_REQUIRED';
}