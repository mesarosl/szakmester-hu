<?php
declare(strict_types=1);

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
if (!isset($cm) || !function_exists('isAdmin') || !isAdmin()) { http_response_code(403); exit; }
$cmEndpoint = parse_url((string)($_SERVER['REQUEST_URI'] ?? '/admin/categories-manager.php'), PHP_URL_PATH) . '?tab=category-manager&cm_api=1';
$cmBoot = ['endpoint'=>$cmEndpoint, 'csrf'=>$cmCsrf, 'locale'=>$cm->locales[0], 'locales'=>$cm->locales,
    'site'=>$cm->host, 'mark'=>['szakmester.hu'=>'Sz','fachmeister.eu'=>'FM','mojmajstor.eu'=>'MM'][$cm->host] ?? 'K'];
?>
<link rel="stylesheet" href="/css/category-manager.css?v=1">
<div id="category-manager"></div>
<script>window.CategoryManagerBoot=<?= json_encode($cmBoot, JSON_HEX_TAG|JSON_HEX_AMP|JSON_HEX_APOS|JSON_HEX_QUOT|JSON_UNESCAPED_UNICODE) ?>;</script>
<script defer src="/js/category-manager.js?v=worker-selection-policy"></script>
