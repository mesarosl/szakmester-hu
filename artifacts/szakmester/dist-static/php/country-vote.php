<?php
/**
 * Shared country poll: one vote per visitor IP per destination country.
 * Stored separately from the static build so releases never reset the tally.
 */

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
header('Content-Type: application/json; charset=UTF-8');
header('Cache-Control: no-store, max-age=0');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(204); exit; }

$valid = ['it', 'ro', 'al', 'gr', 'nl', 'be', 'no', 'sk', 'es', 'pt', 'dk', 'bg', 'tr'];
$file = __DIR__ . '/../admin-data/country-votes.json';

function failVote(): void {
    http_response_code(503);
    echo json_encode(['error' => 'A szavazatok átmenetileg nem érhetők el.']);
    exit;
}

function visitorIp(): string {
    // Loopia's proxy supplies the visitor IP; retain the existing IP keys in the stored file.
    $forwarded = trim((string)($_SERVER['HTTP_X_FORWARDED_FOR'] ?? ''));
    if ($forwarded !== '') {
        $first = trim(explode(',', $forwarded)[0]);
        if (filter_var($first, FILTER_VALIDATE_IP)) return $first;
    }
    $cloudflare = (string)($_SERVER['HTTP_CF_CONNECTING_IP'] ?? '');
    if (filter_var($cloudflare, FILTER_VALIDATE_IP)) return $cloudflare;
    return (string)($_SERVER['REMOTE_ADDR'] ?? 'unknown');
}

function readVotes(string $file): array {
    if (!file_exists($file)) return [];
    $raw = @file_get_contents($file);
    if ($raw === false) failVote();
    $data = json_decode($raw, true);
    if (!is_array($data)) failVote(); // Never overwrite a damaged tally with zeros.
    return $data;
}

$method = $_SERVER['REQUEST_METHOD'] ?? '';
if ($method !== 'GET' && $method !== 'POST') {
    http_response_code(405);
    header('Allow: GET, POST, OPTIONS');
    echo json_encode(['error' => 'Method not allowed']);
    exit;
}

if ($method === 'POST') {
    $body = json_decode(file_get_contents('php://input'), true);
    $country = is_array($body) && is_string($body['country'] ?? null)
        ? strtolower(trim($body['country'])) : '';
    if (!in_array($country, $valid, true)) {
        http_response_code(400);
        echo json_encode(['error' => 'Invalid country code']);
        exit;
    }
}

// The separate lock remains stable across atomic replacements of the JSON file.
$lock = @fopen($file . '.lock', 'c');
if ($lock === false || !flock($lock, $method === 'POST' ? LOCK_EX : LOCK_SH)) failVote();
$votes = readVotes($file);
$ip = visitorIp();

if ($method === 'GET') {
    $counts = [];
    $voted = [];
    foreach ($valid as $code) {
        $counts[$code] = (int)($votes[$code]['count'] ?? 0);
        $voted[$code] = in_array($ip, (array)($votes[$code]['ips'] ?? []), true);
    }
    flock($lock, LOCK_UN);
    fclose($lock);
    echo json_encode(['counts' => $counts, 'voted' => $voted]);
    exit;
}

$entry = $votes[$country] ?? ['count' => 0, 'ips' => []];
if (in_array($ip, (array)($entry['ips'] ?? []), true)) {
    $result = ['success' => false, 'alreadyVoted' => true, 'count' => (int)$entry['count']];
} else {
    $entry['count'] = (int)($entry['count'] ?? 0) + 1;
    $entry['ips'][] = $ip;
    $votes[$country] = $entry;
    $encoded = json_encode($votes, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE);
    $temporary = @tempnam(dirname($file), 'country-votes-');
    if ($encoded === false || $temporary === false ||
        @file_put_contents($temporary, $encoded) !== strlen($encoded) ||
        !@rename($temporary, $file)) {
        if ($temporary !== false) @unlink($temporary);
        flock($lock, LOCK_UN);
        fclose($lock);
        failVote();
    }
    $result = ['success' => true, 'alreadyVoted' => false, 'count' => $entry['count']];
}
flock($lock, LOCK_UN);
fclose($lock);
echo json_encode($result);