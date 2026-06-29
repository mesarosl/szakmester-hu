<?php
/**
 * szakmester.hu — PHP-admin jóváhagyott adatok lekérése
 * Ezeket a deploy script olvassa FTP deploy előtt és merge-eli a DB adatokkal.
 *
 * GET /php/approved-data.php?key=szak2024&type=masters
 * GET /php/approved-data.php?key=szak2024&type=workers
 * GET /php/approved-data.php?key=szak2024&type=jobs
 */

header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');

$SECRET_KEY = 'szak2024';
if (($_GET['key'] ?? '') !== $SECRET_KEY) {
    http_response_code(403);
    echo json_encode(['error' => 'Forbidden']);
    exit;
}

$type   = $_GET['type'] ?? 'masters';
$admDir = __DIR__ . '/../admin-data/';

$fileMap = [
    'masters' => $admDir . 'approved-masters.json',
    'workers' => $admDir . 'approved-workers.json',
    'jobs'    => $admDir . 'approved-jobs.json',
];

if (!isset($fileMap[$type])) {
    http_response_code(400);
    echo json_encode(['error' => 'Unknown type']);
    exit;
}

$file = $fileMap[$type];
if (!file_exists($file)) {
    echo json_encode([]);
    exit;
}

$data = json_decode(file_get_contents($file), true);
echo json_encode(is_array($data) ? $data : []);
