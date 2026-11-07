<?php
declare(strict_types=1);

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
require_once __DIR__.'/catalog-counts-core.php';
header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
header('X-Robots-Tag: noindex');
try {
    $root = dirname(__DIR__);
    $catalog = catalogCountSnapshot($root);
    $stats = json_decode((string)file_get_contents($root.'/data/stats.json'), true, 512, JSON_THROW_ON_ERROR);
    if (!is_array($stats)) throw new RuntimeException();
    $stats['categories'] = $catalog['categoryCount'];
    $stats['subcategories'] = $catalog['subcategoryCount'];
    $stats['totalCategories'] = $catalog['categoryCount'];
    $stats['totalSubcategories'] = $catalog['subcategoryCount'];
    $stats['categoryGroups'] = $catalog['groupCount'];
    // Do not misrepresent the older member/job export as freshly counted.
    $stats['categorySource'] = 'public-catalog';
    $stats['categoryUpdatedAt'] = gmdate('c', (int)filemtime($root.'/data/categories.json'));
    header('Cache-Control: no-store, max-age=0');
    echo json_encode($stats, JSON_THROW_ON_ERROR | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
} catch (Throwable $error) {
    http_response_code(503);
    header('Cache-Control: no-store');
    echo '{"ok":false,"error":"Az összesítés átmenetileg nem érhető el."}';
}
