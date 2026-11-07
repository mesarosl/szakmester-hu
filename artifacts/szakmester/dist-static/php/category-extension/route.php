<?php
declare(strict_types=1);

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
function category_extension_routes(): array
{
    $file = __DIR__ . '/routes.json';
    if (!is_file($file)) return [];
    $data = json_decode((string)file_get_contents($file), true, 512, JSON_THROW_ON_ERROR);
    if (!is_array($data['routes'] ?? null)) throw new RuntimeException('INVALID_ADDITIVE_CATEGORY_ROUTES');
    // Existing Serbian renderers use hyphenated keys; retain dictionary keys too.
    foreach ($data['routes'] as &$route) {
        foreach (['rsLat' => 'rs-lat', 'rsCyr' => 'rs-cyr'] as $dictionary => $renderer) {
            if (isset($route['variants'][$dictionary]) && !isset($route['variants'][$renderer])) {
                $route['variants'][$renderer] = $route['variants'][$dictionary];
            }
        }
    }
    unset($route);
    return $data['routes'];
}
