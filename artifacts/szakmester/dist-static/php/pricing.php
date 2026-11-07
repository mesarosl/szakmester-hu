<?php

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, max-age=0');
if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    http_response_code(405);
    echo json_encode(['error' => 'Method not allowed']);
    exit;
}
$file = __DIR__ . '/../admin-data/pricing.json';
if (!is_file($file)) $file = __DIR__ . '/../data/pricing-default.json';
$json = @file_get_contents($file);
$data = $json === false ? null : json_decode($json, true);
if (!is_array($data) || !isset($data['plans']) || !is_array($data['plans']) || count($data['plans']) !== 3 || !isset($data['lucky']) || !is_array($data['lucky'])) {
    http_response_code(503);
    echo json_encode(['error' => 'Az árlista jelenleg nem érhető el.'], JSON_UNESCAPED_UNICODE);
    exit;
}
// The owner approved publishing the Hungarian monthly fees.
$publicPlan = static function ($plan) {
    return [
        'name' => $plan['name'] ?? '',
        'slug' => $plan['slug'] ?? '',
        'description' => $plan['description'] ?? '',
        'price' => is_string($plan['price'] ?? null) ? $plan['price'] : '',
        'features' => $plan['features'] ?? [],
        'metaTitle' => $plan['metaTitle'] ?? '',
        'metaDescription' => $plan['metaDescription'] ?? '',
    ];
};
echo json_encode(['plans' => array_map($publicPlan, $data['plans']), 'lucky' => $publicPlan($data['lucky'])], JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE);