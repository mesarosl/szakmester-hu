<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=UTF-8');
header('Cache-Control: no-store');

function respondSubcategories(int $status, array $payload): void
{
    http_response_code($status);
    echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    header('Allow: GET');
    respondSubcategories(405, ['error' => 'Only GET requests are supported.']);
}

$country = strtolower(trim((string)($_GET['country'] ?? '')));
if (!in_array($country, ['si', 'hr', 'rs', 'me', 'ba', 'mk'], true)) {
    respondSubcategories(400, ['error' => 'Choose a valid country.']);
}

$file = dirname(__DIR__) . '/admin-data-' . $country . '/subcategories.json';
if (!file_exists($file)) respondSubcategories(200, []);

$items = json_decode((string)file_get_contents($file), true);
if (!is_array($items)) respondSubcategories(500, ['error' => 'The subcategory catalog is invalid.']);

$published = [];
foreach ($items as $item) {
    if (!is_array($item) || ($item['published'] ?? false) !== true) continue;
    $name = trim((string)($item['name'] ?? ''));
    $parentCategory = trim((string)($item['parentCategory'] ?? ''));
    $specialty = trim((string)($item['specialty'] ?? ''));
    if ($name === '' || $parentCategory === '' || $specialty === '') continue;
    $published[] = [
        'name' => $name,
        'parentCategory' => $parentCategory,
        'specialty' => $specialty,
    ];
}

respondSubcategories(200, $published);