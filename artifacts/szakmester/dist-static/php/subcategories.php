<?php
declare(strict_types=1);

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
if (!preg_match('/^[a-z0-9-]{1,160}$/', $parentSlug) ||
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

$visible = array_values(array_filter($children, static fn($child) =>
    is_array($child) && ($child['parentSlug'] ?? '') === $parentSlug && !empty($child['isActive'])));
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