<?php
declare(strict_types=1);

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
require_once __DIR__ . '/daily-tips-store.php';
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, max-age=0');
header('X-Content-Type-Options: nosniff');
try {
    if (($_SERVER['REQUEST_METHOD'] ?? '') === 'GET') {
        header('Access-Control-Allow-Origin: *'); // Published, public projections only; no cookies or private state.
        $country = (string)($_GET['country'] ?? '');
        $articles = dt_all($country, true);
        foreach ($articles as &$a) { unset($a['version']); }
        unset($a);
        echo json_encode(['articles' => $articles], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_THROW_ON_ERROR);
    } elseif (($_SERVER['REQUEST_METHOD'] ?? '') === 'POST') {
        $raw = (string)file_get_contents('php://input', false, null, 0, 524289);
        if (strlen($raw) > 524288) throw new RuntimeException('REQUEST_TOO_LARGE');
        $timestamp = (string)($_SERVER['HTTP_X_TIPS_TIMESTAMP'] ?? '');
        $signature = (string)($_SERVER['HTTP_X_TIPS_SIGNATURE'] ?? '');
        if (!ctype_digit($timestamp) || abs(time() - (int)$timestamp) > 300
            || !hash_equals(hash_hmac('sha256', $timestamp . "\n" . $raw, dt_key()), $signature)) {
            http_response_code(401); echo '{"error":"UNAUTHORIZED"}'; exit;
        }
        $request = json_decode($raw, true, 512, JSON_THROW_ON_ERROR);
        if (!is_array($request)) throw new RuntimeException('INVALID_REQUEST');
        echo json_encode(dt_apply($request), JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_THROW_ON_ERROR);
    } else { http_response_code(405); echo '{"error":"METHOD_NOT_ALLOWED"}'; }
} catch (Throwable $e) {
    $known = ['INVALID_COUNTRY','INVALID_SLOT','INVALID_IMAGE','UNOPTIMIZED_IMAGE','DAILY_QUOTA','NOT_TODAY','INVALID_SOURCE',
        'MISSING_SOURCES','EDIT_CONFLICT','LEASE_REQUIRED','INVALID_ACTION','REQUEST_TOO_LARGE'];
    $message = in_array($e->getMessage(), $known, true) ? $e->getMessage() : 'TIPS_OPERATION_FAILED';
    http_response_code($message === 'EDIT_CONFLICT' ? 409 : ($message === 'INVALID_COUNTRY' ? 403 : 422));
    echo json_encode(['error' => $message]);
}
