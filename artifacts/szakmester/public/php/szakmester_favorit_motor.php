<?php
declare(strict_types=1);

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
require_once __DIR__.'/worker-account-core.php';
require_once __DIR__.'/master-favorites-core.php';
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: private, no-store');
header('X-Content-Type-Options: nosniff');
header('X-Robots-Tag: noindex, nofollow');
function smFavoriteJson(int $status, array $body): never {
    http_response_code($status);
    echo json_encode($body, JSON_UNESCAPED_UNICODE|JSON_UNESCAPED_SLASHES|JSON_THROW_ON_ERROR);
    exit;
}
try {
    $host = strtolower(explode(':', $_SERVER['HTTP_HOST'] ?? '')[0]);
    if (!in_array($host, ['szakmester.hu','www.szakmester.hu'], true)) smFavoriteJson(404, ['ok'=>false,'error'=>'COUNTRY_SCOPE']);
    $method = $_SERVER['REQUEST_METHOD'] ?? '';
    if (!in_array($method, ['GET','POST'], true)) { header('Allow: GET, POST'); smFavoriteJson(405, ['ok'=>false,'error'=>'Nem támogatott művelet.']); }
    if (!workerAccountStartSession()) throw new RuntimeException('A biztonságos munkamenet nem elérhető.');
    $account = workerCurrentAccount('master') ?? workerCurrentAccount('worker');
    if ($account === null) {
        if ($method === 'GET') smFavoriteJson(200, ['ok'=>true,'authenticated'=>false,'savedIds'=>[],'records'=>[]]);
        smFavoriteJson(401, ['ok'=>false,'error'=>'A kedvencek mentéséhez jelentkezzen be a saját fiókjába.']);
    }
    $directory = workerAccountStorageDirectory();
    if ($directory === null) throw new RuntimeException('A privát tároló nem elérhető.');
    if ($method === 'POST') {
        if (!workerAccountSameOriginRequest() || !str_starts_with(strtolower($_SERVER['CONTENT_TYPE'] ?? ''), 'application/json')) smFavoriteJson(403, ['ok'=>false,'error'=>'Érvénytelen kérési eredet.']);
        $raw = file_get_contents('php://input', false, null, 0, 12001);
        if (!is_string($raw) || strlen($raw) > 12000) smFavoriteJson(400, ['ok'=>false,'error'=>'Túl nagy kérés.']);
        $input = json_decode($raw, true);
        if (!is_array($input) || !is_string($input['csrfToken'] ?? null) || !workerValidCsrf($input['csrfToken'])) smFavoriteJson(403, ['ok'=>false,'error'=>'A munkamenet biztonsági tokenje lejárt. Frissítse az oldalt.']);
        $adId = $input['adId'] ?? null;
        if (!smFavoriteId($adId) || !is_bool($input['saved'] ?? null)) smFavoriteJson(400, ['ok'=>false,'error'=>'Érvénytelen hirdetés vagy mentési művelet.']);
        if ($input['saved']) {
            define('HU_PUBLIC_MASTERS_LIBRARY_ONLY', true);
            require_once __DIR__.'/hu-public-masters.php';
            $public = huPublicPublishedRecords();
            if (!array_filter($public, static fn(array $record): bool => (string)$record['id'] === $adId)) smFavoriteJson(404, ['ok'=>false,'error'=>'Ez a hirdetés már nem nyilvános.']);
        }
        $ids = smFavoritesStore($directory, $account['id'], static function(array &$ids) use ($input, $adId): array {
            if ($input['saved']) {
                if (!isset($ids[$adId]) && count($ids) >= 2000) throw new RuntimeException('A kedvenctár megtelt.');
                $ids[$adId] ??= gmdate('c');
            } else unset($ids[$adId]);
            return [array_keys($ids), true];
        });
        smFavoriteJson(200, ['ok'=>true,'authenticated'=>true,'accountId'=>$account['id'],'savedIds'=>$ids,'csrfToken'=>$_SESSION['worker_csrf'],'saved'=>$input['saved']]);
    }
    $ids = smFavoritesStore($directory, $account['id'], static fn(array &$ids): array => [array_keys($ids), false]);
    $body = ['ok'=>true,'authenticated'=>true,'accountId'=>$account['id'],'savedIds'=>$ids,'csrfToken'=>$_SESSION['worker_csrf']];
    $action = $_GET['action'] ?? 'status';
    if (!in_array($action, ['status','list'], true)) smFavoriteJson(400, ['ok'=>false,'error'=>'Ismeretlen művelet.']);
    if ($action === 'list') {
        define('HU_PUBLIC_MASTERS_LIBRARY_ONLY', true);
        require_once __DIR__.'/hu-public-masters.php';
        $published = huPublicPublishedRecords();
        $byId = [];
        foreach ($published as $record) $byId[(string)$record['id']] = $record;
        $body['records'] = [];
        $body['unavailableIds'] = [];
        foreach ($ids as $id) {
            if (isset($byId[$id])) $body['records'][] = $byId[$id];
            else $body['unavailableIds'][] = $id;
        }
    }
    smFavoriteJson(200, $body);
} catch (Throwable $error) {
    error_log('Master favorites unavailable; no account data logged.');
    smFavoriteJson(503, ['ok'=>false,'error'=>'A kedvencek most nem érhetők el. Próbálja újra később.']);
}
