<?php
// SITE CONTENT PROTECTION PHP
require_once __DIR__ . '/php/content-protection/guard.php';
\Szakmester\Security\guardPublicDocument();

// Fachmeister.eu — Static React SPA entry point
// Loopia Apache+PHP shared hosting compatible
header('Content-Type: text/html; charset=UTF-8');
header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');
header('Pragma: no-cache');
header('Expires: 0');
header('Vary: Accept-Encoding');

require_once __DIR__ . '/php/country-category-seo.php';

$html = @file_get_contents(__DIR__ . '/index.html');
if ($html === false) {
    http_response_code(500);
    echo '<!DOCTYPE html><html><head><meta charset="UTF-8"><title>Error</title></head><body><h1>500 Internal Server Error</h1></body></html>';
    exit;
}

try {
    $html = country_category_seo_render($html);
    if ($html === null) {
        throw new RuntimeException('Category publication rendering returned no document.');
    }
} catch (Throwable $exception) {
    error_log('Fachmeister category SEO rendering failed: ' . $exception->getMessage());
    http_response_code(500);
    echo '<!DOCTYPE html><html><head><meta charset="UTF-8"><title>500 Internal Server Error</title></head><body><h1>500 Internal Server Error</h1><p>Category publication content is temporarily unavailable.</p></body></html>';
    exit;
}

$html = str_replace('</body>', '<script defer src="/php/category-extension/glyphs.js"></script></body>', $html);
echo \Szakmester\Security\protectHtml($html);
