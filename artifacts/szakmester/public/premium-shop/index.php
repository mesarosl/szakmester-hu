<?php
declare(strict_types=1);

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
require_once __DIR__.'/../php/hu-document-contract.php';
header('Content-Type: text/html; charset=utf-8');
header('Cache-Control: no-store, private');
header('X-Content-Type-Options: nosniff');
header('Referrer-Policy: no-referrer');
require_once __DIR__.'/../php/sos-core.php';
try {sosContext();} catch(Throwable $e) {http_response_code(404);exit;}
$suiteBase=$GLOBALS['sosPreviewBase'] ?? '..';
require __DIR__.'/../php/master-suite-market-view.php';
