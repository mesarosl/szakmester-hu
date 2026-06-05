<?php
require_once __DIR__ . '/auth.php';
requireAuth();

header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(204); exit; }

$dataFile   = __DIR__ . '/../data/banners.json';
$imgBaseDir = __DIR__ . '/../images/banners/';
$imgBaseUrl = '/images/banners/';

function loadBanners($file) {
    return file_exists($file) ? (json_decode(file_get_contents($file), true) ?: []) : [];
}
function saveBanners($file, $banners) {
    file_put_contents($file, json_encode(array_values($banners), JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT));
}

$method = $_SERVER['REQUEST_METHOD'];
$path   = $_SERVER['REQUEST_URI'] ?? '';
preg_match('#/banners/([^/\?]+)#', $path, $m);
$id = $m[1] ?? null;

if ($method === 'GET') {
    echo json_encode(loadBanners($dataFile), JSON_UNESCAPED_UNICODE);

} elseif ($method === 'POST' && !empty($_FILES['image'])) {
    // Image upload
    $file = $_FILES['image'];
    if (!in_array($file['type'], ALLOWED_TYPES)) {
        http_response_code(400); echo json_encode(['error' => 'Nem engedélyezett fájlformátum.']); exit;
    }
    if ($file['size'] > MAX_UPLOAD_MB * 1024 * 1024) {
        http_response_code(400); echo json_encode(['error' => 'A fájl túl nagy.']); exit;
    }
    if (!is_dir($imgBaseDir)) mkdir($imgBaseDir, 0755, true);
    $ext      = pathinfo($file['name'], PATHINFO_EXTENSION) ?: 'jpg';
    $filename = 'banner-' . time() . '.' . $ext;
    move_uploaded_file($file['tmp_name'], $imgBaseDir . $filename);

    $banners  = loadBanners($dataFile);
    $durationDays = (int)($_POST['durationDays'] ?? 0);
    $expiresAt = $durationDays > 0
        ? date('c', strtotime("+{$durationDays} days"))
        : null;
    $banner = [
        'id'        => 'banner-' . time(),
        'type'      => $_POST['type'] ?? 'rectangle',
        'image'     => $imgBaseUrl . $filename,
        'link'      => $_POST['link'] ?? null,
        'alt'       => $_POST['alt'] ?? null,
        'active'    => true,
        'createdAt' => date('c'),
        'expiresAt' => $expiresAt,
    ];
    $banners[] = $banner;
    saveBanners($dataFile, $banners);
    http_response_code(201);
    echo json_encode($banner, JSON_UNESCAPED_UNICODE);

} elseif ($method === 'PUT' && $id !== null) {
    $banners = loadBanners($dataFile);
    $body    = json_decode(file_get_contents('php://input'), true);
    foreach ($banners as &$b) {
        if ($b['id'] === $id) { $b = array_merge($b, $body, ['id' => $id]); break; }
    }
    unset($b);
    saveBanners($dataFile, $banners);
    echo json_encode(['ok' => true]);

} elseif ($method === 'DELETE' && $id !== null) {
    $banners = loadBanners($dataFile);
    foreach ($banners as $b) {
        if ($b['id'] === $id && !empty($b['image'])) {
            $localPath = __DIR__ . '/../' . ltrim($b['image'], '/');
            if (file_exists($localPath)) @unlink($localPath);
        }
    }
    $banners = array_filter($banners, fn($b) => $b['id'] !== $id);
    saveBanners($dataFile, $banners);
    echo json_encode(['ok' => true]);

} else {
    http_response_code(405);
    echo json_encode(['error' => 'Method not allowed']);
}
