<?php
declare(strict_types=1);
require_once __DIR__ . '/country-public-listings.php';
require_once __DIR__ . '/public-member-registrations.php';
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');
header('X-Content-Type-Options: nosniff');
header('Referrer-Policy: no-referrer');
header('Access-Control-Allow-Origin: *');
$host = strtolower(preg_replace('/:\d+$/', '', (string)($_SERVER['HTTP_HOST'] ?? '')));
$host = preg_replace('/^www\./', '', $host);
$registry = [
    'fachmeister.eu' => ['AT','DE'], 'mojmajstor.eu' => ['HR','RS','SI','BA','ME','MK'],
    'masterbun.ro' => ['RO'], 'dobrymistrz.pl' => ['PL'], 'werkbijons.eu' => ['NL'],
];
$country = is_string($_GET['country'] ?? null) ? strtoupper($_GET['country']) : '';
$type = $_GET['type'] ?? '';
if (!in_array($country, $registry[$host] ?? [], true)
    || !is_string($type) || !in_array($type, ['workers','masters'], true)) {
    http_response_code(400); echo '{"error":"Invalid publication country or listing type."}'; exit;
}
if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'GET') {
    header('Allow: GET'); http_response_code(405); echo '{"error":"Method not allowed."}'; exit;
}
try {
    $root = dirname(__DIR__);
    $legacy = $root . '/admin-data/approved-' . $type . '.json';
    $scoped = $root . '/admin-data-' . strtolower($country) . '/approved-' . $type . '.json';
    // A single-country legacy store belongs to that host. Never borrow HU or another site's store.
    if (count($registry[$host]) === 1 && !is_file($scoped) && is_file($legacy)) {
        $rows = ProfileReadGuard::json($legacy, 16 * 1024 * 1024);
        if (!is_array($rows) || !array_is_list($rows)) throw new RuntimeException('Invalid publication store.');
        $items = [];
        foreach ($rows as $row) {
            if (!is_array($row)) continue;
            $rowCountry = strtoupper((string)($row['countryCode'] ?? $row['country'] ?? $country));
            if ($rowCountry !== $country) continue;
            if ($type === 'workers' && !isset($row['displayName']) && !isset($row['publicTitle'])) continue;
            if (isset($row['publicTitle'])) $row['displayName'] = $row['publicTitle'];
            $item = cpl_project_listing($row, $type);
            if ($item !== null) $items[] = $item;
        }
        if ($type === 'masters') $items = array_merge(pmp_registered_masters($country), $items);
        echo json_encode(['country'=>$country,'type'=>$type,'items'=>$items,'total'=>count($items)], JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE);
    } elseif (count($registry[$host]) === 1 && !is_file($scoped) && !is_file($legacy)
        && !is_file($root . '/data-' . strtolower($country) . '/' . ($type === 'workers' ? 'jobs.json' : 'masters.json'))) {
        // An absent approval export is not a network/read failure. Report its state explicitly;
        // do not publish pending accounts or pretend another country's data belongs here.
        $items = $type === 'masters' ? pmp_registered_masters($country) : [];
        echo json_encode(['country'=>$country,'type'=>$type,'items'=>$items,'total'=>count($items),
            'publicationState'=>'approval-export-not-initialized'], JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE);
    } else {
        $result = cpl_public_listings_response($country, 'GET', ['type'=>$type], $root);
        if ($type === 'masters' && $result['status'] === 200) {
            $result['body']['items'] = array_merge(pmp_registered_masters($country), $result['body']['items']);
            $result['body']['total'] = count($result['body']['items']);
        }
        http_response_code($result['status']);
        echo json_encode($result['body'], JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE);
    }
} catch (Throwable $error) {
    http_response_code(429); header('Retry-After: 2');
    echo json_encode(['error'=>'The approved publication source is temporarily unavailable.']);
}
