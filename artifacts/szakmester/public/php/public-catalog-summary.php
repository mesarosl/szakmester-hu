<?php
declare(strict_types=1);
header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
header('X-Robots-Tag: noindex');
$file = dirname(__DIR__).'/data/categories.json';
try {
    if (!is_file($file) || !is_readable($file)) throw new RuntimeException('Catalog unavailable');
    $rows = json_decode((string)file_get_contents($file), true, 512, JSON_THROW_ON_ERROR);
    if (!is_array($rows) || !array_is_list($rows)) throw new RuntimeException('Invalid catalog');
    header('Cache-Control: public, max-age=300');
    echo json_encode(['ok'=>true, 'count'=>count($rows)], JSON_THROW_ON_ERROR);
} catch (Throwable $error) {
    http_response_code(503);
    header('Cache-Control: no-store');
    echo '{"ok":false,"error":"A katalógus összesítése átmenetileg nem érhető el."}';
}
