<?php
require_once __DIR__ . '/auth.php';
requireAuth();

header('Content-Type: application/json; charset=utf-8');

$stores    = file_exists(__DIR__ . '/../data/stores.json')   ? json_decode(file_get_contents(__DIR__ . '/../data/stores.json'),   true) : [];
$banners   = file_exists(__DIR__ . '/../data/banners.json')  ? json_decode(file_get_contents(__DIR__ . '/../data/banners.json'),  true) : [];
$csvFile   = __DIR__ . '/../data/newsletter.csv';
$newsletter = file_exists($csvFile) ? count(file($csvFile, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES)) : 0;

echo json_encode([
    'stores'     => count($stores ?: []),
    'banners'    => count($banners ?: []),
    'recipes'    => 0,
    'newsletter' => $newsletter,
], JSON_UNESCAPED_UNICODE);
