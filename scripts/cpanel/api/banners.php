<?php
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(204); exit; }

$dataFile = __DIR__ . '/../data/banners.json';
$banners = file_exists($dataFile) ? json_decode(file_get_contents($dataFile), true) : [];
$now = time();
$active = array_values(array_filter($banners ?: [], function($b) use ($now) {
    if (empty($b['active'])) return false;
    if (!empty($b['expiresAt']) && strtotime($b['expiresAt']) < $now) return false;
    return true;
}));
echo json_encode($active, JSON_UNESCAPED_UNICODE);
