<?php
declare(strict_types=1);
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Robots-Tag: noindex, nofollow');
$source = false;
$status = 0;
if (function_exists('curl_init')) {
    $c = curl_init('https://www.szakmester.hu/');
    curl_setopt_array($c, [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_CONNECTTIMEOUT => 6,
        CURLOPT_TIMEOUT => 15,
        CURLOPT_FOLLOWLOCATION => false,
        CURLOPT_SSL_VERIFYPEER => true,
        CURLOPT_SSL_VERIFYHOST => 2,
    ]);
    $source = curl_exec($c);
    $status = (int)curl_getinfo($c, CURLINFO_HTTP_CODE);
    curl_close($c);
}
$shared = dirname(__DIR__, 3).'/szakmester.hu/public_html';
echo json_encode([
    'sourceStatus' => $status,
    'sourceHtml' => is_string($source) && str_contains($source, 'hu-job-board-ui.js'),
    'sharedPublicSource' => is_file($shared.'/index.html'),
    'sharedPublicAssets' => is_file($shared.'/js/map-finder.js'),
], JSON_UNESCAPED_SLASHES);
