<?php
require_once __DIR__ . '/auth.php';
requireAuth();

header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(204); exit; }

$dataFile = __DIR__ . '/../data/stores.json';

function loadStores($file) {
    return file_exists($file) ? (json_decode(file_get_contents($file), true) ?: []) : [];
}
function saveStores($file, $stores) {
    file_put_contents($file, json_encode(array_values($stores), JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT));
}

$method = $_SERVER['REQUEST_METHOD'];
$path   = $_SERVER['REQUEST_URI'] ?? '';
// Extract ID from path: /api/admin/stores/123
preg_match('#/stores/(\d+)#', $path, $m);
$id = isset($m[1]) ? (int)$m[1] : null;

if ($method === 'GET') {
    echo json_encode(loadStores($dataFile), JSON_UNESCAPED_UNICODE);

} elseif ($method === 'POST') {
    $stores = loadStores($dataFile);
    $body   = json_decode(file_get_contents('php://input'), true);
    $name   = trim($body['name'] ?? '');
    if (!$name) { http_response_code(400); echo json_encode(['error' => 'Üzlet neve kötelező.']); exit; }
    $maxId  = count($stores) ? max(array_column($stores, 'id')) : 0;
    $store  = array_merge(['id' => $maxId + 1, 'name' => '', 'county' => '', 'city' => '', 'address' => '',
        'phone' => null, 'email' => null, 'website' => null, 'facebook' => null,
        'instagram' => null, 'tiktok' => null, 'whatsapp' => null, 'viber' => null,
        'description' => '', 'rating' => null, 'hours' => null, 'image' => null], $body, ['id' => $maxId + 1]);
    $stores[] = $store;
    saveStores($dataFile, $stores);
    http_response_code(201);
    echo json_encode($store, JSON_UNESCAPED_UNICODE);

} elseif ($method === 'PUT' && $id !== null) {
    $stores = loadStores($dataFile);
    $body   = json_decode(file_get_contents('php://input'), true);
    foreach ($stores as &$s) {
        if ($s['id'] === $id) { $s = array_merge($s, $body, ['id' => $id]); break; }
    }
    unset($s);
    saveStores($dataFile, $stores);
    echo json_encode(['ok' => true], JSON_UNESCAPED_UNICODE);

} elseif ($method === 'DELETE' && $id !== null) {
    $stores = loadStores($dataFile);
    $stores = array_filter($stores, fn($s) => $s['id'] !== $id);
    saveStores($dataFile, $stores);
    echo json_encode(['ok' => true]);

} else {
    http_response_code(405);
    echo json_encode(['error' => 'Method not allowed']);
}
