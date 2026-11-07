<?php
// Visszaadja az admin által kézzel szerkesztett mester override-okat
// Dump script hívja deploy előtt — a social linkek így kerülnek bele a masters.json-ba

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
header('Content-Type: application/json; charset=utf-8');

$key = $_GET['key'] ?? '';
if ($key !== 'szak2024') {
    http_response_code(403);
    die('{}');
}

$file = __DIR__ . '/../admin-data/masters-overrides.json';
if (!file_exists($file)) {
    die('{}');
}

$data = file_get_contents($file);
echo $data ?: '{}';
