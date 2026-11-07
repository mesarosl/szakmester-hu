<?php
// Szakmester.hu Analytics Tracker
// React frontend hívja JS beacon-nel — látogatási adatokat rögzít

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: https://www.szakmester.hu');
header('Access-Control-Allow-Methods: POST, OPTIONS');
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(204); exit; }

$ADM = __DIR__ . '/../admin-data/';

// ── Input olvasása ──────────────────────────────────────────────────────────
$raw  = file_get_contents('php://input');
$data = $raw ? (json_decode($raw, true) ?: []) : [];

$page     = substr(trim($data['page'] ?? '/'), 0, 300);
$duration = max(0, min((int)($data['duration'] ?? 0), 7200));
$referrer = substr(trim($data['referrer'] ?? ''), 0, 300);
$session  = substr(preg_replace('/[^a-zA-Z0-9_-]/', '', $data['session'] ?? ''), 0, 32);

// ── Device detektálás ──────────────────────────────────────────────────────
$ua     = $_SERVER['HTTP_USER_AGENT'] ?? '';
$device = preg_match('/Mobile|Android|iPhone|iPad|tablet/i', $ua) ? 'mobile' : 'desktop';
// Csak az összesített kategória kerül a naplóba; a teljes user-agent nem.
// Az Android UA gyakran tartalmazza a "Linux" szót, ezért előbb vizsgáljuk.
$platform = 'unknown';
if (preg_match('/Android/i', $ua)) $platform = 'android';
elseif (preg_match('/iPhone|iPad|iPod|Macintosh|Mac OS X|Mac_PowerPC/i', $ua)) $platform = 'apple';
elseif (preg_match('/Windows/i', $ua)) $platform = 'windows';
elseif (preg_match('/Linux|Ubuntu|Fedora|Debian/i', $ua)) $platform = 'linux';
elseif ($ua !== '') $platform = 'other';

// A Chromium-alapú böngészők UA-ja gyakran Chrome/Safari jelölést is tartalmaz:
// a specifikusakat előbb ellenőrizzük. Csak a kategóriát tároljuk.
$browser = 'unknown';
if (preg_match('/OPR\/|OPiOS\/|Opera(?: Mini| Mobi)?\//i', $ua)) $browser = 'opera';
elseif (preg_match('/Edg(?:A|iOS)?\/|Edge\//i', $ua)) $browser = 'edge';
elseif (preg_match('/SamsungBrowser\//i', $ua)) $browser = 'samsung';
elseif (preg_match('/FxiOS\/|Firefox\//i', $ua)) $browser = 'firefox';
elseif (preg_match('/CriOS\/|Chrome\/|Chromium\//i', $ua)) $browser = 'chrome';
elseif (preg_match('/Safari\//i', $ua)) $browser = 'safari';
elseif ($ua !== '') $browser = 'other';

// ── Referrer kategorizálás ──────────────────────────────────────────────────
$refCat = 'direct';
if ($referrer) {
    if (preg_match('/google\.|bing\.|yahoo\.|duckduck/i', $referrer)) $refCat = 'search';
    elseif (preg_match('/facebook\.|instagram\.|tiktok\.|youtube\.|t\.co/i', $referrer)) $refCat = 'social';
    else $refCat = 'referral';
}

// ── IP és geo ──────────────────────────────────────────────────────────────
$ip = $_SERVER['HTTP_X_FORWARDED_FOR'] ?? $_SERVER['REMOTE_ADDR'] ?? '0.0.0.0';
$ip = trim(explode(',', $ip)[0]);

$geo = getGeo($ip, $ADM);

// ── Event összeállítás ──────────────────────────────────────────────────────
$event = [
    'ts'           => date('c'),
    'date'         => date('Y-m-d'),
    'hour'         => (int)date('H'),
    'page'         => $page ?: '/',
    'duration'     => $duration,
    'type'         => ($data['type']??'')==='duration'?'duration':'pageview',
    'eventId'      => substr(preg_replace('/[^a-zA-Z0-9_-]/','',(string)($data['eventId']??'')),0,80),
    'pageViewId'   => substr(preg_replace('/[^a-zA-Z0-9_-]/','',(string)($data['pageViewId']??'')),0,64),
    'country'      => $geo['countryCode'] ?? 'unknown',
    'country_name' => $geo['country']     ?? 'Ismeretlen',
    'city'         => $geo['city']        ?? '',
    'referrer'     => $referrer,
    'ref_cat'      => $refCat,
    'device'       => $device,
    'platform'     => $platform,
    'browser'      => $browser,
    'session'      => $session,
];

// The bounded compatibility cache may evict only after durable archival.
try {
    require_once __DIR__ . '/analytics-storage.php';
    szAnalyticsStoreEvent($ADM, $event);
} catch (Throwable $e) {
    http_response_code(503);
    echo json_encode(['ok' => false, 'error' => 'Az analitikai esemény nem rögzíthető.']);
    exit;
}

echo json_encode(['ok' => true]);

// ─── Geolokáció IP alapján (cache-selt) ────────────────────────────────────
function getGeo(string $ip, string $admDir): array {
    require_once __DIR__ . '/analytics-geo.php';
    return szAnalyticsGeo($ip, $admDir);
}
