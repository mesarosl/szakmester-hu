<?php
declare(strict_types=1);


/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, max-age=0');

$root = dirname(__DIR__);
$catalogueFile = $root . '/data/categories.json';
$protectedFile = $root . '/admin-data/category-pages.json';
$legacyFile = $root . '/data/category-pages.json';
$pagesFile = is_file($protectedFile) ? $protectedFile : $legacyFile;

function readList(string $path): ?array {
    if (!is_file($path)) return null;
    $data = json_decode((string)file_get_contents($path), true);
    return is_array($data) && array_is_list($data) ? $data : null;
}

$catalogue = readList($catalogueFile);
$pages = readList($pagesFile);
if ($catalogue === null || $pages === null) {
    http_response_code(503);
    echo json_encode(['error' => 'A kategórialeírások jelenleg nem érhetők el.'], JSON_UNESCAPED_UNICODE);
    exit;
}

$groups = ['haz' => 'Ház & Lakás', 'auto' => 'Autó & Jármű', 'egyeb' => 'Egyéb szolgáltatások'];
$active = [];
foreach ($catalogue as $category) {
    if (!empty($category['slug']) && ($category['isActive'] ?? true)) {
        $active[$category['slug']] = $category;
    }
}

$result = [];
$requestedSlug = $_GET['slug'] ?? null;
$summary = ($_GET['view'] ?? '') === 'summary';
if ($requestedSlug !== null && (!is_string($requestedSlug) || !isset($active[$requestedSlug]))) {
    http_response_code(404);
    echo json_encode(['error'=>'A kategórialeírás nem található.'], JSON_UNESCAPED_UNICODE);
    exit;
}
foreach ($pages as $page) {
    if (!is_array($page) || !isset($active[$page['slug'] ?? ''])) continue;
    if ($requestedSlug !== null && $page['slug'] !== $requestedSlug) continue;
    $cat = $active[$page['slug']];
    $page['name'] = $cat['name'];
    $page['groupLabel'] = $groups[$cat['group'] ?? ''] ?? '';
    if ($summary) $page = array_intersect_key($page, array_flip(['id','slug','name','groupLabel','shortDescription','description','servicesOffered','avgPrice','metaTitle','metaDescription','keywords','updatedAt']));
    $result[] = $page;
}
if ($requestedSlug !== null) {
    if (!$result) {
        http_response_code(404);
        echo json_encode(['error'=>'A kategórialeírás nem található.'], JSON_UNESCAPED_UNICODE);
    } else echo json_encode($result[0], JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE);
    exit;
}
echo json_encode($result, JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE);