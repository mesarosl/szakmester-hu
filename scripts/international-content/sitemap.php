<?php
declare(strict_types=1);
// Review copy: the existing /sitemap.xml is NOT rerouted or overwritten.
if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'GET') { http_response_code(405); exit; }
require_once __DIR__ . '/bootstrap.php';
header('Cache-Control: no-store');
header('Content-Type: application/xml; charset=UTF-8');
try {
    $host = \InternationalContent\MarketRegistry::host((string)($_SERVER['HTTP_HOST'] ?? ''));
    $service = internationalContentService();
    if ($service === null) { http_response_code(404); exit; }
    // An owner-reviewed private baseline/adapter must preserve all original URLs.
    $file = dirname(__DIR__, 2) . '/private-config/international-content-sitemap-urls.php';
    if (!is_file($file)) throw new \RuntimeException('EXISTING_SITEMAP_BASELINE_REQUIRED');
    $byHost = require $file;
    echo $service->sitemap($host, $byHost[$host] ?? []);
} catch (\InvalidArgumentException $error) {
    http_response_code(400);
} catch (\Throwable $error) {
    http_response_code(503);
}
