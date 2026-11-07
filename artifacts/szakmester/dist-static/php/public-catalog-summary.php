<?php
declare(strict_types=1);

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
require_once __DIR__.'/catalog-counts-core.php';
header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
header('X-Robots-Tag: noindex');
try {
    header('Cache-Control: no-store, max-age=0');
    echo json_encode(catalogCountSnapshot(dirname(__DIR__)), JSON_THROW_ON_ERROR);
} catch (Throwable $error) {
    http_response_code(503);
    header('Cache-Control: no-store');
    echo '{"ok":false,"error":"A katalógus összesítése átmenetileg nem érhető el."}';
}
