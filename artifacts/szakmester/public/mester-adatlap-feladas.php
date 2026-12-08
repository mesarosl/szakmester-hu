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
require_once __DIR__.'/php/hu-live-launch.php';
header('Content-Type: text/html; charset=utf-8');
header('Cache-Control: no-store, private');
header('X-Robots-Tag: noindex, follow');
header('X-Content-Type-Options: nosniff');
header('X-Frame-Options: DENY');
if(!huLiveLaunchEnabled()){http_response_code(404);exit;}
try{$account=huLiveLaunchAccount(['master','worker','megrendelo']);}
catch(Throwable $e){http_response_code(503);echo 'A biztonságos adatlap átmenetileg nem érhető el.';exit;}
if(!$account){header('Location: /registration.php?country=hu&role=master',true,302);exit;}
?>
<!doctype html><html lang="hu"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Mesteradatlap kitöltése és beküldése | Szakmester.hu</title><meta name="robots" content="noindex, follow">
<link rel="stylesheet" href="/css/email-registration.css?v=fluid-layout-a474f2f8c53c">
<link rel="stylesheet" href="/css/master-onboarding-form-v1.css?v=company-private-public-20261109">
<script defer src="/registration-assets/country-picker-loader.js?v=1" data-registration-version="optional-contact-20261117"></script>
<style>body{min-height:100vh;display:flex;flex-direction:column}main{flex:1;width:calc(100% - 32px);max-width:none;margin:24px auto}footer{text-align:center;padding:24px}</style>
<script defer data-master-new-advertisers src="/js/master-new-advertisers.js?v=b7c24f540718"></script>
<link rel="stylesheet" href="/css/muse-form-helper.css?v=20261208-1">
</head><body><header><a href="/">Szakmester.hu</a><a href="/registration.php?country=hu&amp;role=<?= htmlspecialchars($account['role'],ENT_QUOTES,'UTF-8') ?>">Saját fiók</a></header>
<main><h1>Mesteradatlap kitöltése és beküldése</h1>
<p>Ez a teljes, meglévő mesteradatlap-űrlap. A privát mentés nem közzététel; a hirdetés csak külön ellenőrzés és jóváhagyás után jelenhet meg.</p>
<szakmester-registration-form base="/"></szakmester-registration-form>
<noscript>Az adatlap kitöltéséhez JavaScript szükséges.</noscript></main>
<footer><a href="/kontakt">Kapcsolat</a> · <a href="/">Főoldal</a> · Szakmester.hu</footer><script defer data-hu-ad-controls src=/js/hu-ad-controls.js?owner-f28eff2c3dda></script>

<script defer data-muse-context="master-profile" src="/js/muse-form-helper.js?v=20261208-1"></script>
</body></html>
