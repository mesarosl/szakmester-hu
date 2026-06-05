<?php
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(204); exit; }

$dataFile = __DIR__ . '/../data/stores.json';
$stores = file_exists($dataFile) ? json_decode(file_get_contents($dataFile), true) : [];
echo json_encode($stores ?: [], JSON_UNESCAPED_UNICODE);
