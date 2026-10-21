<?php
declare(strict_types=1);
require_once __DIR__.'/php/hu-live-launch.php';
header('Content-Type: text/html; charset=utf-8');
header('Cache-Control: no-store, private');
header('X-Robots-Tag: noindex, follow');
header('X-Content-Type-Options: nosniff');
header('X-Frame-Options: DENY');
if(!huLiveLaunchEnabled()){http_response_code(404);exit;}
try{$account=huLiveLaunchAccount(['master']);}
catch(Throwable $e){http_response_code(503);echo 'A biztonságos adatlap átmenetileg nem érhető el.';exit;}
if(!$account){header('Location: /registration.php?country=hu&role=master',true,302);exit;}
?>
<!doctype html><html lang="hu"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Mesteradatlap kitöltése és beküldése | Szakmester.hu</title><meta name="robots" content="noindex, follow">
<link rel="stylesheet" href="/css/email-registration.css">
<link rel="stylesheet" href="/css/master-onboarding-form-v1.css">
<script defer src="/js/master-onboarding-form-v1.js"></script>
<style>body{min-height:100vh;display:flex;flex-direction:column}main{flex:1;width:calc(100% - 32px);max-width:none;margin:24px auto}footer{text-align:center;padding:24px}</style>
<script defer data-master-new-advertisers src="/js/master-new-advertisers.js?v=master-stats-20261021"></script>
</head><body><header><a href="/">Szakmester.hu</a><a href="/registration.php?country=hu&amp;role=master">Saját fiók</a></header>
<main><h1>Mesteradatlap kitöltése és beküldése</h1>
<p>Ez a teljes, meglévő mesteradatlap-űrlap. A privát mentés nem közzététel; a hirdetés csak külön ellenőrzés és jóváhagyás után jelenhet meg.</p>
<szakmester-registration-form base="/"></szakmester-registration-form>
<noscript>Az adatlap kitöltéséhez JavaScript szükséges.</noscript></main>
<footer><a href="/kontakt">Kapcsolat</a> · <a href="/">Főoldal</a> · Szakmester.hu</footer></body></html>
