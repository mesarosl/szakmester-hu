<?php
declare(strict_types=1);

/* OWNER_SECTION_REVIEW */

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
ob_start(static function(string $html):string {
 if(stripos($html,"</body>")===false||str_contains($html,"data-section-review-loader"))return $html;
 $tag='<script defer data-section-review-loader src="/js/section-review.js?v=hu-labels-off-20261102"></script>';
 return str_ireplace("</body>",$tag."</body>",$html);
});
require_once __DIR__.'/php/email-registration-context.php';
try{$context=emailRegistrationContext();}
catch(Throwable){http_response_code(404);exit;}
$locale=$context['country']==='me'?'cnr':$context['locale'];
$all=json_decode((string)file_get_contents(__DIR__.'/data/advertiser-details-locales.json'),true);
$copy=$all[$locale] ?? null;
if(!is_array($copy)){http_response_code(503);exit;}
$esc=static fn($v)=>htmlspecialchars((string)$v,ENT_QUOTES|ENT_SUBSTITUTE,'UTF-8');
header('Cache-Control: no-store');header('X-Content-Type-Options: nosniff');
header("Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self'; base-uri 'none'; frame-ancestors 'none'");
?><!doctype html><html lang="<?= $esc($context['locale']) ?>"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title><?= $esc($copy['publicTitle'].' | '.$context['brand']) ?></title><link rel="stylesheet" href="/css/email-registration.css?v=1"><link rel="stylesheet" href="/css/advertiser-details-v1.css?v=2"><script defer src="/js/advertiser-details-v1.js?v=owner-private-schedule-20261102"></script><script defer src="/js/advertiser-details-public-v1.js?v=2"></script></head>
<body><header><a href="<?= $esc($context['prefix'].'/') ?>" class="brand"><?= $esc($context['brand']) ?></a></header>
<main data-advertiser-details-public data-locale="<?= $esc($locale) ?>" data-unavailable="<?= $esc($copy['requestError']) ?>"><h1><?= $esc($copy['publicTitle']) ?></h1><p role="status"><?= $esc($copy['loading']) ?></p></main>
<footer><a href="<?= $esc($context['prefix'].'/') ?>"><?= $esc($context['brand']) ?></a></footer></body></html>
