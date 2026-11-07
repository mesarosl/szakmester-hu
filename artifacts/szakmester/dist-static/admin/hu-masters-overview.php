<?php
declare(strict_types=1);

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
if (!function_exists('isAdmin') || !isAdmin()) return;
$huOverviewHost = strtolower(explode(':', $_SERVER['HTTP_HOST'] ?? '', 2)[0]);
if (!in_array($huOverviewHost, ['szakmester.hu','www.szakmester.hu'], true)) return;
$huOverviewCookie = (string)($_COOKIE[defined('AUTH_COOKIE') ? AUTH_COOKIE : '__unused'] ?? '');
$huOverviewConfig = [
    'endpoint'=>'?tab=platform-category-ads', 'country'=>'hu',
    'csrf'=>hash_hmac('sha256', 'platform-category-ads-v1', $huOverviewCookie),
];
?>
<link rel="stylesheet" href="/css/hu-masters-admin.css?v=hu-repair-4">
<section id="hu-masters-admin-overview" aria-label="Saját céges mesterhirdetések kezelése"></section>
<script>window.HuMastersAdminConfig=<?= json_encode($huOverviewConfig, JSON_HEX_TAG|JSON_HEX_AMP|JSON_HEX_APOS|JSON_HEX_QUOT|JSON_THROW_ON_ERROR) ?>;</script>
<script defer src="/js/hu-masters-admin.js?v=hu-repair-4"></script>
