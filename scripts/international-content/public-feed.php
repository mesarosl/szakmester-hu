<?php
declare(strict_types=1);
// Review copy: not mounted into any website.
if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'GET') { http_response_code(405); exit; }
require_once __DIR__ . '/bootstrap.php';
header('Cache-Control: no-store');
header('Content-Type: application/json; charset=UTF-8');
try {
    $context = \InternationalContent\MarketRegistry::resolve($_SERVER);
    $query = [];
    parse_str((string)(parse_url((string)($_SERVER['REQUEST_URI'] ?? ''), PHP_URL_QUERY) ?? ''), $query);
    if ($context['market'] === 'rs' && ($query['script'] ?? '') === 'cyr') {
        // Do not mix generated Latin text into the existing Cyrillic site.
        throw new \InvalidArgumentException('CYRILLIC_PROVIDER_NOT_CONFIGURED');
    }
    $service = internationalContentService();
    if ($service === null) { http_response_code(404); exit; }
    echo json_encode($service->feed($context['host'], $context['market']), JSON_THROW_ON_ERROR | JSON_UNESCAPED_UNICODE);
} catch (\InvalidArgumentException $error) {
    http_response_code(400);
    echo '{"error":"Invalid host or country route"}';
} catch (\Throwable $error) {
    http_response_code(503);
    echo '{"error":"Articles temporarily unavailable"}';
}
