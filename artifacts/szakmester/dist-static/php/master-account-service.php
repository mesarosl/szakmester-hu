<?php
declare(strict_types=1);

// Older callers use the same origin/CSRF checks and confirmed reset as the new form.

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
if (!in_array($_GET['action'] ?? '', ['login', 'logout', 'reset-request', 'reset-confirm','reset'], true)) {
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store, private');
    http_response_code(404);
    echo json_encode(['error' => 'Ismeretlen szakemberi fiókművelet.'], JSON_UNESCAPED_UNICODE);
    exit;
}
require __DIR__ . '/master-onboarding.php';