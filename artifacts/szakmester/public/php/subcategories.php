<?php
declare(strict_types=1);


/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, max-age=0');

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'GET') {
    http_response_code(405);
    header('Allow: GET');
    echo json_encode(['error' => 'Method not allowed']);
    exit;
}

$parentSlug = (string)($_GET['parent'] ?? '');
$childSlug = (string)($_GET['slug'] ?? '');
$all = ($_GET['all'] ?? '') === '1' && $parentSlug === '' && $childSlug === '';
if ($all) header('Access-Control-Allow-Origin: *');
if ((!$all && !preg_match('/^[a-z0-9-]{1,160}$/', $parentSlug)) ||
    ($childSlug !== '' && !preg_match('/^[a-z0-9]+(?:-[a-z0-9]+)*$/', $childSlug))) {
    http_response_code(400);
    echo json_encode(['error' => 'Invalid category slug']);
    exit;
}

$root = dirname(__DIR__);
$catalogueFile = $root . '/data/categories.json';
$subcategoriesFile = $root . '/admin-data/subcategories.json';

function readSubcategoryList(string $file): ?array {
    if (!is_file($file)) return null;
    $data = json_decode((string)@file_get_contents($file), true);
    return is_array($data) && array_is_list($data) ? $data : null;
}

$catalogue = readSubcategoryList($catalogueFile);
$children = is_file($subcategoriesFile) ? readSubcategoryList($subcategoriesFile) : [];
if ($catalogue === null || $children === null) {
    http_response_code(503);
    echo json_encode(['error' => 'Az alkategóriák jelenleg nem érhetők el.'], JSON_UNESCAPED_UNICODE);
    exit;
}

if ($all) {
    $activeParents = [];
    foreach ($catalogue as $category) {
        if (is_array($category) && ($category['isActive'] ?? true)) $activeParents[(string)($category['slug'] ?? '')] = true;
    }
    $public = [];
    foreach ($children as $child) {
        if (!is_array($child) || ($child['isActive'] ?? true) === false || !isset($activeParents[(string)($child['parentSlug'] ?? '')])) continue;
        $public[] = [
            'id' => $child['id'] ?? null, 'parentSlug' => (string)$child['parentSlug'],
            'slug' => (string)($child['slug'] ?? ''), 'name' => (string)($child['name'] ?? ''),
        ];
    }
    usort($public, static fn($a, $b) => strcmp($a['name'], $b['name']));
    echo json_encode($public, JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE);
    exit;
}

$parent = null;
foreach ($catalogue as $category) {
    if (($category['slug'] ?? '') === $parentSlug && ($category['isActive'] ?? true)) {
        $parent = $category;
        break;
    }
}
if ($parent === null) {
    http_response_code(404);
    echo json_encode(['error' => 'Category not found']);
    exit;
}

if ($childSlug !== '') {
    foreach ($children as $child) {
        if (is_array($child) && ($child['parentSlug'] ?? '') === $parentSlug && ($child['slug'] ?? '') === $childSlug && ($child['isActive'] ?? true) === false && !empty($child['redirectTo'])) {
            header('Location: /php/subcategories.php?parent=' . rawurlencode($parentSlug) . '&slug=' . rawurlencode((string)$child['redirectTo']), true, 301);
            exit;
        }
    }
}
$visible = array_values(array_filter($children, static fn($child) =>
    is_array($child) && ($child['isActive'] ?? true) !== false && ($child['parentSlug'] ?? '') === $parentSlug));
usort($visible, static fn($a, $b) =>
    ((int)($a['sortOrder'] ?? 0) <=> (int)($b['sortOrder'] ?? 0))
    ?: ((int)($a['id'] ?? 0) <=> (int)($b['id'] ?? 0)));

if ($childSlug !== '') {
    foreach ($visible as $child) {
        if (($child['slug'] ?? '') === $childSlug) {
            $child['parentName'] = $parent['name'];
            echo json_encode($child, JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE);
            exit;
        }
    }
    http_response_code(404);
    echo json_encode(['error' => 'Subcategory not found']);
    exit;
}

echo json_encode($visible, JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE);