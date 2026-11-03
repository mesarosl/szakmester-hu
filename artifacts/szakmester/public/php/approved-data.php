<?php
/**
 * szakmester.hu — PHP-admin jóváhagyott adatok lekérése
 * Ezeket a deploy script olvassa FTP deploy előtt és merge-eli a DB adatokkal.
 *
 * GET /php/approved-data.php?key=szak2024&type=masters
 * GET /php/approved-data.php?key=szak2024&type=workers
 * GET /php/approved-data.php?key=szak2024&type=jobs
 */


/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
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

if ($type === 'workers') {
    header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');
    define('PUBLIC_WORKERS_TEST_MODE', true);
    require_once __DIR__ . '/public-workers.php';
    $allowedCountries = publicWorkerAllowedCountries();
    $contents = @file_get_contents($file);
    $data = is_string($contents) ? json_decode($contents, true) : null;
    if ($allowedCountries === null || !is_array($data)) {
        http_response_code(503);
        echo json_encode(['error' => 'Worker export is temporarily unavailable.']);
        exit;
    }
    $publicWorkers = projectApprovedWorkerExport($data, $allowedCountries);
    if ($publicWorkers === null) {
        http_response_code(503);
        echo json_encode(['error' => 'Worker export is temporarily unavailable.']);
        exit;
    }
    echo json_encode($publicWorkers, JSON_UNESCAPED_UNICODE);
    exit;
}

$data = json_decode((string)@file_get_contents($file), true);
echo json_encode(is_array($data) ? $data : []);
