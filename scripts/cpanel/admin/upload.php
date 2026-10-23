<?php
require_once __DIR__ . '/auth.php';
requireAuth();
require_once __DIR__ . '/image-validation.php';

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
if (!is_array($file) || ($file['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_OK
    || !is_string($file['tmp_name'] ?? null) || !is_uploaded_file($file['tmp_name'])) {
    http_response_code(400);
    echo json_encode(['error' => 'Érvénytelen fájlfeltöltés.']);
    exit;
}
try {
    $ext = cpanelValidatedImageExtension($file['tmp_name'], MAX_UPLOAD_MB * 1024 * 1024);
} catch (InvalidArgumentException $error) {
    http_response_code(400);
    echo json_encode(['error' => $error->getMessage()], JSON_UNESCAPED_UNICODE);
    exit;
} catch (Throwable $error) {
    http_response_code(503);
    echo json_encode(['error' => 'A biztonságos képfeltöltés átmenetileg nem érhető el.']);
    exit;
}

$imgDir = __DIR__ . '/../images/stores/';
if (!is_dir($imgDir)) mkdir($imgDir, 0755, true);

$filename = 'store-' . ($storeId ? (string)(int)$storeId : 'new') . '-' . bin2hex(random_bytes(16)) . '.' . $ext;
if (!move_uploaded_file($file['tmp_name'], $imgDir . $filename)) {
    http_response_code(500);
    echo json_encode(['error' => 'A kép mentése nem sikerült.']);
    exit;
}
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
