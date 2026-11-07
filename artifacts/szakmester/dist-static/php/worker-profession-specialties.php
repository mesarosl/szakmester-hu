<?php
declare(strict_types=1);

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
require_once __DIR__ . '/worker-professions-core.php';
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'GET') {
    http_response_code(405); header('Allow: GET'); echo '{"error":"Method not allowed"}'; exit;
}
try {
    $parent = (string)($_GET['parent'] ?? '');
    if (!isset(workerProfessionActiveNames()[$parent])) {
        http_response_code(422); echo '{"error":"Unknown worker profession"}'; exit;
    }
    $rows = workerProfessionChildren($parent);
    $locale = (string)($_GET['lang'] ?? '');
    foreach ($rows as &$row) if (isset($row['names'][$locale])) $row['name'] = $row['names'][$locale];
    unset($row);
    echo json_encode($rows, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_THROW_ON_ERROR);
} catch (Throwable $e) {
    http_response_code(503); echo '{"error":"Worker specialties unavailable"}';
}
