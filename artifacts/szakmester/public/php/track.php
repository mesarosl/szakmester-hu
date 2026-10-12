<?php
// Szakmester.hu Analytics Tracker
// React frontend hívja JS beacon-nel — látogatási adatokat rögzít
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

// ── Írás fájlba (file lock) ─────────────────────────────────────────────────
$file = $ADM . 'analytics.json';
$fp   = fopen($file, 'c+');
if ($fp && flock($fp, LOCK_EX)) {
    $size = filesize($file);
    $events = [];
    if ($size > 0) {
        $raw2 = fread($fp, $size);
        $events = json_decode($raw2, true) ?: [];
    }
    $events[] = $event;

    // Csak az utolsó 30 nap, max 8000 esemény
    $cutoff = date('Y-m-d', strtotime('-30 days'));
    $events = array_values(array_filter($events, fn($e) => ($e['date'] ?? '') >= $cutoff));
    if (count($events) > 8000) $events = array_slice($events, -8000);

    ftruncate($fp, 0);
    rewind($fp);
    fwrite($fp, json_encode($events, JSON_UNESCAPED_UNICODE));
    flock($fp, LOCK_UN);
}
if ($fp) fclose($fp);

echo json_encode(['ok' => true]);

// ─── Geolokáció IP alapján (cache-selt) ────────────────────────────────────
function getGeo(string $ip, string $admDir): array {
    // Local/private addresses do not establish a real visitor country.
    if (in_array($ip, ['127.0.0.1','::1'], true)
        || preg_match('/^(10\.|172\.(1[6-9]|2\d|3[01])\.|192\.168\.)/', $ip)) {
        return ['countryCode'=>'unknown','country'=>'Ismeretlen','city'=>'Helyi'];
    }

    $cacheFile = $admDir . 'geo-cache.json';
    $cache = [];
    if (file_exists($cacheFile)) {
        $cache = json_decode(file_get_contents($cacheFile), true) ?: [];
    }

    // Cache találat (24 óra)
    $now = time();
    if (isset($cache[$ip]) && ($now - ($cache[$ip]['_ts'] ?? 0)) < 86400) {
        return $cache[$ip];
    }

    // ip-api.com (ingyenes, 45 req/min, no API key)
    $geo = ['countryCode'=>'unknown','country'=>'Ismeretlen','city'=>'','_ts'=>$now];
    try {
        if (ini_get('allow_url_fopen')) {
            $ctx = stream_context_create(['http'=>['timeout'=>3,'method'=>'GET']]);
            $res = @file_get_contents("http://ip-api.com/json/{$ip}?fields=status,country,countryCode,city", false, $ctx);
            if ($res) {
                $parsed = json_decode($res, true) ?: [];
                if (($parsed['status'] ?? '') === 'success') {
                    $geo = [
                        'countryCode' => $parsed['countryCode'] ?? 'unknown',
                        'country'     => $parsed['country']     ?? 'Ismeretlen',
                        'city'        => $parsed['city']        ?? '',
                        '_ts'         => $now,
                    ];
                }
            }
        }
    } catch (\Throwable $e) {}

    // Cache mentés (max 2000 IP)
    $cache[$ip] = $geo;
    if (count($cache) > 2000) {
        uasort($cache, fn($a,$b) => ($a['_ts']??0) <=> ($b['_ts']??0));
        $cache = array_slice($cache, -2000, 2000, true);
    }
    @file_put_contents($cacheFile, json_encode($cache, JSON_UNESCAPED_UNICODE));
    return $geo;
}
