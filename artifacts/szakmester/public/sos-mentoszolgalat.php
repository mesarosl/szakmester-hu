<?php
declare(strict_types=1);

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
require_once __DIR__.'/php/sos-core.php';
header('Content-Type: text/html; charset=utf-8');
header('Cache-Control: no-store, private');
header('X-Content-Type-Options: nosniff');
header('Referrer-Policy: no-referrer');
header("Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; object-src 'none'; frame-ancestors 'self'; base-uri 'self'; form-action 'self'");
try { $sosContext=sosContext(); }
catch (Throwable $e) { http_response_code(404); exit('A szolgáltatás ezen az oldalon nem elérhető.'); }
$sosCategories=sosCategories();
$sosBase=isset($GLOBALS['sosPreviewBase']) ? (string)$GLOBALS['sosPreviewBase'] : '.';
require __DIR__.'/php/sos-view.php';
