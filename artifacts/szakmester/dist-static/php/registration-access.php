<?php
declare(strict_types=1);

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
require_once __DIR__ . '/registration-access-gate.php';
if (in_array(strtolower((string)($_SERVER['HTTP_HOST'] ?? '')), ['szakmester.hu', 'www.szakmester.hu'], true)) {
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store, private');
    echo json_encode(['ok'=>true,'registrationOpen'=>true,'requiresCode'=>false]);
    exit;
}
registrationAccessDeny();
