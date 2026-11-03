<?php
declare(strict_types=1);

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');
header('X-Robots-Tag: noindex, nofollow');
if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'GET') {
    http_response_code(405); header('Allow: GET'); echo '{"error":"METHOD_NOT_ALLOWED"}'; exit;
}
try {
    require_once __DIR__.'/platform-heart/core.php';
    echo PlatformHeart::canonical((new PlatformHeart(dirname(__DIR__)))->publicState());
} catch (Throwable) {
    http_response_code(503);
    echo '{"schemaVersion":1,"mode":"owner-approval","state":"check-error","error":"Az ellenőrzés nem elérhető; a nyilvános oldal működése nem változik."}';
}
