<?php
require_once __DIR__ . '/auth.php';
requireAuth();

header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] !== 'POST' || empty($_FILES['image'])) {
    http_response_code(400);
    echo json_encode(['error' => 'Nincs fájl.']);
    exit;
}

// Extract store ID from URL: /api/admin/upload/store/123
$path = $_SERVER['REQUEST_URI'] ?? '';
preg_match('#/upload/store/(\d+)#', $path, $m);
$storeId = $m[1] ?? null;

$file = $_FILES['image'];
if (!in_array($file['type'], ALLOWED_TYPES)) {
    http_response_code(400);
    echo json_encode(['error' => 'Nem engedélyezett fájlformátum.']);
    exit;
}
if ($file['size'] > MAX_UPLOAD_MB * 1024 * 1024) {
    http_response_code(400);
    echo json_encode(['error' => 'A fájl túl nagy (max ' . MAX_UPLOAD_MB . ' MB).']);
    exit;
}

$imgDir = __DIR__ . '/../images/stores/';
if (!is_dir($imgDir)) mkdir($imgDir, 0755, true);

$ext      = pathinfo($file['name'], PATHINFO_EXTENSION) ?: 'jpg';
$filename = 'store-' . ($storeId ?? time()) . '-' . time() . '.' . $ext;
move_uploaded_file($file['tmp_name'], $imgDir . $filename);
$url = '/images/stores/' . $filename;

// Update store image in stores.json
if ($storeId) {
    $dataFile = __DIR__ . '/../data/stores.json';
    $stores   = file_exists($dataFile) ? (json_decode(file_get_contents($dataFile), true) ?: []) : [];
    foreach ($stores as &$s) {
        if ((int)$s['id'] === (int)$storeId) { $s['image'] = $url; break; }
    }
    unset($s);
    file_put_contents($dataFile, json_encode(array_values($stores), JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT));
}

echo json_encode(['url' => $url]);
