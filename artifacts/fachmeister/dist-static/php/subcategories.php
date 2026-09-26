<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, max-age=0');
header('X-Content-Type-Options: nosniff');

function fm_subcategory_response(array $payload, int $status = 200): never
{
    http_response_code($status);
    echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE);
    exit;
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'GET') {
    header('Allow: GET');
    fm_subcategory_response(['error' => 'GET required.'], 405);
}

$country = strtoupper(trim((string)($_GET['country'] ?? '')));
if (!in_array($country, ['AT', 'DE'], true)) {
    fm_subcategory_response(['error' => 'Select Austria or Germany.'], 400);
}

$file = dirname(__DIR__) . '/admin-data-' . strtolower($country) . '/subcategories.json';
if (!is_file($file)) {
    fm_subcategory_response([]);
}

$raw = @file_get_contents($file);
$items = is_string($raw) ? json_decode($raw, true) : null;
if (!is_array($items) || ($items !== [] && !array_is_list($items))) {
    fm_subcategory_response(['error' => 'The country subcategory catalog is invalid.'], 503);
}

$published = [];
foreach ($items as $item) {
    if (!is_array($item) || ($item['status'] ?? '') !== 'published') {
        continue;
    }
    $id = filter_var($item['id'] ?? null, FILTER_VALIDATE_INT);
    $name = trim((string)($item['name'] ?? ''));
    $categoryGroupSlug = trim((string)($item['categoryGroupSlug'] ?? ''));
    $specialtySlug = trim((string)($item['specialtySlug'] ?? ''));
    if ($id === false || $id < 1 || $name === '' || $categoryGroupSlug === '' || $specialtySlug === '') {
        continue;
    }
    if (strtoupper((string)($item['countryCode'] ?? '')) !== $country) {
        continue;
    }
    $published[] = [
        'id' => $id,
        'name' => $name,
        'categoryGroupSlug' => $categoryGroupSlug,
        'specialtySlug' => $specialtySlug,
    ];
}

fm_subcategory_response($published);