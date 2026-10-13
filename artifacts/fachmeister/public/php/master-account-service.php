<?php
declare(strict_types=1);

// Reuse the existing, tested account actions, restricted to professional accounts.
// The narrow publisher flattens this include for hosting that lacks worker-account.php.
if (!in_array($_GET['action'] ?? '', ['login', 'logout', 'reset-request', 'reset'], true)) {
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store, private');
    http_response_code(404);
    echo json_encode(['error' => 'Unbekannter Konto-Vorgang für Fachkräfte.'], JSON_UNESCAPED_UNICODE);
    exit;
}
$_GET['role'] = 'master';
require __DIR__ . '/worker-account.php';