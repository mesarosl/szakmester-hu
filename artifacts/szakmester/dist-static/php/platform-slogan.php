<?php
declare(strict_types=1);

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
require_once dirname(__DIR__) . '/services/SloganEngine.php';
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('Vary: Host');
header('X-Content-Type-Options: nosniff');
try {
    // Route is presentation context only, and can select Austria only under
    // the explicitly configured German/Austrian shared hosts.
    $route = is_string($_GET['route'] ?? null) ? $_GET['route'] : '';
    echo json_encode(SloganEngine::forHost((string)($_SERVER['HTTP_HOST'] ?? ''), $route),
        JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR);
} catch (InvalidArgumentException $error) {
    http_response_code(421);
    echo '{"error":"UNKNOWN_SLOGAN_HOST"}';
}
