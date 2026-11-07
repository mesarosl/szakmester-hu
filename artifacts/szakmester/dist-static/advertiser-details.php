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
try {$context=emailRegistrationContext();}
catch (Throwable) {http_response_code(404);exit;}
$role=$_GET['role'] ?? '';
if(!is_string($role) || !in_array($role,['master','worker'],true)){http_response_code(404);exit;}
$locale=$context['locale'];
if($context['country']==='me')$locale='cnr';
$all=json_decode((string)file_get_contents(__DIR__.'/data/advertiser-details-locales.json'),true);
$copy=$all[$locale] ?? null;
if(!is_array($copy)){http_response_code(503);exit;}
$esc=static fn(string $v):string=>htmlspecialchars($v,ENT_QUOTES|ENT_SUBSTITUTE,'UTF-8');
$auth='/registration.php?'.http_build_query(['country'=>$context['country'],'role'=>$role,'script'=>$_GET['script'] ?? '','mode'=>'login']);
header('Cache-Control: no-store, private');header('Referrer-Policy: no-referrer');
header('X-Frame-Options: DENY');
header("Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'");
?><!doctype html><html lang="<?= $esc($context['locale']) ?>"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title><?= $esc($copy['title'].' | '.$context['brand']) ?></title><link rel="stylesheet" href="/css/email-registration.css?v=1"><link rel="stylesheet" href="/css/advertiser-details-v1.css?v=2"><script defer src="/js/advertiser-details-v1.js?v=owner-private-schedule-20261102"></script></head>
<body><header><a href="<?= $esc($context['prefix'].'/') ?>" class="brand"><?= $esc($context['brand']) ?></a></header><main>
<p><a href="<?= $esc($auth) ?>"><?= $esc(emailRegistrationCopy($context['locale'])[7]) ?></a></p>
<div data-advertiser-details data-locale="<?= $esc($locale) ?>" data-country="<?= $esc($context['country']) ?>" data-role="<?= $esc($role) ?>"></div>
</main><footer><a href="<?= $esc($context['prefix'].'/') ?>"><?= $esc($context['brand']) ?></a></footer></body></html>
