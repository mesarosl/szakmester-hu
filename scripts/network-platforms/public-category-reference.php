<?php
declare(strict_types=1);
// Public, read-only reference from the existing CENTRAL live export.
// No satellite store, database migration, account data or writable endpoint.
header('Content-Type: application/javascript; charset=utf-8');
header('X-Content-Type-Options: nosniff');
header('Cache-Control: public, max-age=60');
try {
    $raw = file_get_contents(dirname(__DIR__).'/data/categories.json');
    if ($raw === false) throw new RuntimeException('REFERENCE_UNAVAILABLE');
    $rows = json_decode($raw, true, 512, JSON_THROW_ON_ERROR);
    if (!is_array($rows)) throw new RuntimeException('REFERENCE_INVALID');
    $result = [];
    $seen = [];
    foreach ($rows as $row) {
        if (($row['isActive'] ?? false) !== true) continue;
        $id = filter_var($row['id'] ?? null, FILTER_VALIDATE_INT);
        $slug = $row['slug'] ?? '';
        $group = $row['group'] ?? '';
        if (!$id || isset($seen[$id]) || !is_string($slug) || $slug === '' ||
            !in_array($group, ['haz','auto','egyeb'], true)) {
            throw new RuntimeException('REFERENCE_INVALID');
        }
        $seen[$id] = true;
        $result[] = ['id'=>$id, 'slug'=>$slug, 'group'=>$group];
    }
    if (!$result) throw new RuntimeException('REFERENCE_EMPTY');
    echo 'window.SzakmesterPublicCategoryReference='.
        json_encode($result, JSON_UNESCAPED_UNICODE|JSON_HEX_TAG|JSON_HEX_AMP|JSON_HEX_APOS|JSON_HEX_QUOT|JSON_THROW_ON_ERROR).
        ';window.dispatchEvent(new Event("szakmester:category-reference"));';
} catch (Throwable $e) {
    http_response_code(503);
    header('Cache-Control: no-store');
    echo 'window.SzakmesterPublicCategoryReference=null;';
}
