<?php
declare(strict_types=1);

require_once __DIR__ . '/country-public-listings.php';

/**
 * Aggregate the SAME consent-checked public projections used by the Austrian
 * listing pages. Never read account records directly or expose profile fields.
 */
function at_map_activity_response(string $method, array $query, ?callable $reader = null): array
{
    if ($method !== 'GET') {
        return ['status' => 405, 'body' => ['error' => 'Method not allowed.']];
    }
    if (isset($query['country']) && (!is_string($query['country']) || strtoupper($query['country']) !== 'AT')) {
        return ['status' => 400, 'body' => ['error' => 'Invalid country.']];
    }
    $names = ['Burgenland', 'Kärnten', 'Niederösterreich', 'Oberösterreich', 'Salzburg',
        'Steiermark', 'Tirol', 'Vorarlberg', 'Wien'];
    $empty = ['masters' => 0, 'workers' => 0, 'jobs' => 0];
    $counties = [];
    $normalize = static function (string $name): string {
        return strtolower(strtr(trim($name), ['Ä' => 'a', 'ä' => 'a', 'Ö' => 'o',
            'ö' => 'o', 'Ü' => 'u', 'ü' => 'u', 'ß' => 'ss']));
    };
    $lookup = [];
    foreach ($names as $index => $name) {
        $counties[] = ['county' => $name] + $empty;
        $lookup[$normalize($name)] = $index;
    }
    $totals = $empty;
    $reader = $reader ?? static fn(string $type): array =>
        cpl_public_listings_response('AT', 'GET', ['type' => $type]);
    try {
        foreach (array_keys($empty) as $type) {
            $response = $reader($type);
            $status = $response['status'] ?? 503;
            $body = $response['body'] ?? null;
            if ($status !== 200) {
                return ['status' => $status === 429 ? 429 : 503,
                    'body' => ['error' => 'Die öffentliche Übersicht ist derzeit nicht verfügbar.']];
            }
            if (!is_array($body) || strtoupper((string)($body['country'] ?? '')) !== 'AT'
                || ($body['type'] ?? null) !== $type || !is_array($body['items'] ?? null)
                || !array_is_list($body['items'])) {
                throw new RuntimeException('Invalid public projection.');
            }
            $seen = [];
            foreach ($body['items'] as $row) {
                if (!is_array($row) || !isset($row['id']) || !is_scalar($row['id'])) {
                    throw new RuntimeException('Invalid public item.');
                }
                $id = (string)$row['id'];
                if (isset($seen[$id])) continue;
                $seen[$id] = true;
                $totals[$type]++;
                $county = $row['county'] ?? '';
                if (is_string($county) && isset($lookup[$normalize($county)])) {
                    $counties[$lookup[$normalize($county)]][$type]++;
                }
            }
        }
    } catch (Throwable $error) {
        return ['status' => 503, 'body' => ['error' => 'Die öffentliche Übersicht ist derzeit nicht verfügbar.']];
    }
    return ['status' => 200, 'body' => ['country' => 'AT', 'totals' => $totals, 'counties' => $counties]];
}

if (!defined('AT_MAP_ACTIVITY_LIBRARY_ONLY')) {
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');
    header('X-Content-Type-Options: nosniff');
    $response = at_map_activity_response((string)($_SERVER['REQUEST_METHOD'] ?? ''), $_GET);
    if ($response['status'] === 405) header('Allow: GET');
    if ($response['status'] === 429) header('Retry-After: 2');
    http_response_code($response['status']);
    echo json_encode($response['body'], JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE);
}
