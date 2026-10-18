<?php
declare(strict_types=1);
header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
header('X-Robots-Tag: noindex');
try {
    $root = dirname(__DIR__);
    $catalog = json_decode((string)file_get_contents($root.'/data/categories.json'), true, 512, JSON_THROW_ON_ERROR);
    $stats = json_decode((string)file_get_contents($root.'/data/stats.json'), true, 512, JSON_THROW_ON_ERROR);
    if (!is_array($catalog) || !array_is_list($catalog) || !is_array($stats)) throw new RuntimeException();
    $stats['categories'] = count(array_filter($catalog, static fn($c) => is_array($c) && ($c['isActive'] ?? true)));
    // Do not misrepresent the older member/job export as freshly counted.
    $stats['categorySource'] = 'public-catalog';
    $stats['categoryUpdatedAt'] = gmdate('c', (int)filemtime($root.'/data/categories.json'));
    header('Cache-Control: public, max-age=60');
    echo json_encode($stats, JSON_THROW_ON_ERROR | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
} catch (Throwable $error) {
    http_response_code(503);
    header('Cache-Control: no-store');
    echo '{"ok":false,"error":"Az összesítés átmenetileg nem érhető el."}';
}
