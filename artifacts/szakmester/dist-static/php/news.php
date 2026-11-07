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
$file = __DIR__ . '/../admin-data/news.json';
if (!is_file($file)) {
    echo '[]';
    exit;
}
$raw = @file_get_contents($file);
$items = $raw === false ? null : json_decode($raw, true);
if (!is_array($items) || !array_is_list($items)) {
    http_response_code(503);
    echo json_encode(['error' => 'A hírek jelenleg nem érhetők el.'], JSON_UNESCAPED_UNICODE);
    exit;
}
$now = time();
$visible = [];
foreach ($items as $item) {
    if (!is_array($item) || empty($item['published']) || !isset($item['id'], $item['title'], $item['body'])) continue;
    $expires = $item['expiresAt'] ?? '';
    if ($expires !== '' && strtotime((string)$expires) !== false && strtotime((string)$expires) <= $now) continue;
    $visible[] = [
        'id' => (int)$item['id'],
        'type' => in_array($item['type'] ?? '', ['news', 'offer', 'notice'], true) ? $item['type'] : 'news',
        'title' => (string)$item['title'],
        'body' => (string)$item['body'],
        'mediaType' => in_array($item['mediaType'] ?? '', ['image', 'video'], true) ? $item['mediaType'] : 'none',
        'mediaPath' => preg_match('~^/images/news/[a-f0-9]{32}\.(?:jpg|png|webp|mp4|webm)$~', (string)($item['mediaPath'] ?? ''))
            ? (string)$item['mediaPath'] : '',
        'linkLabel' => (string)($item['linkLabel'] ?? ''),
        'linkUrl' => (string)($item['linkUrl'] ?? ''),
        'expiresAt' => (string)$expires,
        'createdAt' => (string)($item['createdAt'] ?? ''),
    ];
}
usort($visible, static fn($a, $b) => strcmp($b['createdAt'], $a['createdAt']));
echo json_encode($visible, JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE);