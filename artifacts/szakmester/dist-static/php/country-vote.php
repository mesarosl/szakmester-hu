<?php
/**
 * country-vote.php — Országszavazás (1 szavazat / IP / ország)
 * GET  → visszaadja az összes ország szavazatszámát
 * POST → rögzíti a szavazatot, visszaadja az új számot
 */
header('Content-Type: application/json; charset=UTF-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(204); exit; }

$VALID = ['it','ro','al','gr','nl','be','no','sk'];
$FILE  = __DIR__ . '/../admin-data/country-votes.json';

function readVotes(string $file): array {
    if (!file_exists($file)) return [];
    $d = @json_decode(file_get_contents($file), true);
    return is_array($d) ? $d : [];
}
function writeVotes(string $file, array $data): void {
    @file_put_contents($file, json_encode($data, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE));
}
function getIp(): string {
    return $_SERVER['HTTP_X_FORWARDED_FOR']
        ?? $_SERVER['HTTP_CF_CONNECTING_IP']
        ?? $_SERVER['REMOTE_ADDR']
        ?? 'unknown';
}

$votes = readVotes($FILE);

// ── GET ─────────────────────────────────────────────────────────────────────
if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $counts = [];
    foreach ($VALID as $code) {
        $counts[$code] = (int)($votes[$code]['count'] ?? 0);
    }
    echo json_encode(['counts' => $counts]);
    exit;
}

// ── POST ────────────────────────────────────────────────────────────────────
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $body    = json_decode(file_get_contents('php://input'), true) ?? [];
    $country = strtolower(trim($body['country'] ?? ''));

    if (!in_array($country, $VALID)) {
        http_response_code(400);
        echo json_encode(['error' => 'Invalid country code']);
        exit;
    }

    $ip   = getIp();
    $data = $votes[$country] ?? ['count' => 0, 'ips' => []];

    if (in_array($ip, (array)($data['ips'] ?? []))) {
        echo json_encode(['success' => false, 'alreadyVoted' => true, 'count' => (int)$data['count']]);
        exit;
    }

    $data['count'] = (int)($data['count'] ?? 0) + 1;
    $data['ips'][] = $ip;
    $votes[$country] = $data;
    writeVotes($FILE, $votes);

    echo json_encode(['success' => true, 'alreadyVoted' => false, 'count' => $data['count']]);
    exit;
}

http_response_code(405);
echo json_encode(['error' => 'Method not allowed']);
