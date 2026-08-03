<?php
// Fachmeister.eu — Static React SPA entry point
// Loopia Apache+PHP shared hosting compatible
header('Content-Type: text/html; charset=UTF-8');
header('Cache-Control: public, max-age=3600');
header('Vary: Accept-Encoding');

$html = @file_get_contents(__DIR__ . '/index.html');
if ($html === false) {
    http_response_code(500);
    echo '<!DOCTYPE html><html><head><meta charset="UTF-8"><title>Error</title></head><body><h1>500 Internal Server Error</h1></body></html>';
    exit;
}
echo $html;
