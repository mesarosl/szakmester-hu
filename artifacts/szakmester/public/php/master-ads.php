<?php
/**
 * Anonymous master-owned classified submissions and approved public feed.
 * Records live only in protected admin-data; this endpoint never writes exports.
 */


/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, max-age=0');
header('X-Content-Type-Options: nosniff');

define('MASTER_ADS_FILE', __DIR__ . '/../admin-data/master-ads.json');
define('MASTER_ADS_THROTTLE_FILE', __DIR__ . '/../admin-data/master-ads-throttle.json');
define('MASTER_ADS_LOCK_FILE', __DIR__ . '/../admin-data/master-ads.lock');
require_once __DIR__ . '/master-ads-eligibility.php';

function masterAdsRespond(int $status, array $payload): void
{
    http_response_code($status);
    echo json_encode($payload, JSON_UNESCAPED_UNICODE);
    exit;
}

function masterAdsIsList(array $value): bool
{
    $expected = 0;
    foreach ($value as $key => $_) {
        if ($key !== $expected++) return false;
    }
    return true;
}

function masterAdsLocalImage($value): bool
{
    return is_string($value) && preg_match('~^/images/[a-zA-Z0-9/_-]+\.(?:png|jpe?g|webp)$~', $value) === 1;
}

function masterAdsValidDate($value): bool
{
    if (!is_string($value) || !preg_match('/^\d{4}-\d{2}-\d{2}$/', $value)) return false;
    [$year, $month, $day] = array_map('intval', explode('-', $value));
    return checkdate($month, $day, $year);
}

function masterAdsReadRecords()
{
    if (!file_exists(MASTER_ADS_FILE)) return [];
    $raw = @file_get_contents(MASTER_ADS_FILE);
    if (!is_string($raw)) throw new RuntimeException('A hirdetések adatfájlja nem olvasható.');
    $records = json_decode($raw, true);
    if (!is_array($records) || !masterAdsIsList($records)) {
        throw new RuntimeException('A hirdetések adatfájlja hibás JSON vagy formátumú; az adatok védelmében a művelet leállt.');
    }
    foreach ($records as $record) {
        if (!is_array($record) || !isset($record['id'], $record['status'])
            || !is_int($record['id']) || $record['id'] < 1
            || !in_array($record['status'], ['pending', 'approved', 'rejected'], true)
            || !isset($record['type'], $record['title'], $record['description'], $record['name'], $record['city'], $record['email'], $record['phone'], $record['createdAt'])
            || !is_string($record['type']) || !is_string($record['title']) || !is_string($record['description'])
            || !is_string($record['name']) || !is_string($record['city']) || !is_string($record['email'])
            || !is_string($record['phone']) || !is_string($record['createdAt'])
            || !in_array($record['type'], ['team', 'accommodation', 'events', 'tools', 'premises', 'business'], true)
             || ($record['consent'] ?? false) !== true || ($record['ownerConfirmed'] ?? false) !== true
             || (array_key_exists('expiresAt', $record) && !masterAdsValidDate($record['expiresAt']))
             || (array_key_exists('logoUrl', $record) && !masterAdsLocalImage($record['logoUrl']))
             || (array_key_exists('imageUrl', $record) && !masterAdsLocalImage($record['imageUrl']))) {
            throw new RuntimeException('A hirdetések adatfájlja hibás rekordot tartalmaz; az adatok védelmében a művelet leállt.');
        }
    }
    return $records;
}

function masterAdsWithLock($callback)
{
    $lock = @fopen(MASTER_ADS_LOCK_FILE, 'c');
    if (!$lock || !flock($lock, LOCK_EX)) {
        if ($lock) fclose($lock);
        throw new RuntimeException('A hirdetések zárolása nem sikerült. Próbálja újra később.');
    }
    try {
        return $callback();
    } finally {
        flock($lock, LOCK_UN);
        fclose($lock);
    }
}

function masterAdsAtomicWrite(string $file, $data): bool
{
    $json = json_encode($data, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE);
    if ($json === false) return false;
    $temp = @tempnam(dirname($file), 'master-ads-');
    if ($temp === false) return false;
    $ok = @file_put_contents($temp, $json) === strlen($json)
        && @chmod($temp, 0640)
        && @rename($temp, $file);
    if (!$ok) @unlink($temp);
    return $ok;
}

function masterAdsCharLength(string $value): int
{
    if (function_exists('mb_strlen')) return mb_strlen($value, 'UTF-8');
    $count = preg_match_all('/./us', $value, $matches);
    return $count === false ? PHP_INT_MAX : $count;
}

function masterAdsPlainText(string $value): bool
{
    return strpos($value, '<') === false && strpos($value, '>') === false
        && !preg_match('/[\x00-\x09\x0B-\x1F\x7F]/', $value)
        && preg_match('//u', $value) === 1;
}

function masterAdsSameOrigin(): bool
{
    $origin = isset($_SERVER['HTTP_ORIGIN']) ? (string)$_SERVER['HTTP_ORIGIN'] : '';
    $host = isset($_SERVER['HTTP_HOST']) ? strtolower((string)$_SERVER['HTTP_HOST']) : '';
    if ($origin === '' || $host === '' || $origin === 'null') return false;
    $parts = parse_url($origin);
    if (!is_array($parts) || empty($parts['scheme']) || empty($parts['host'])
        || isset($parts['user']) || isset($parts['pass']) || isset($parts['query']) || isset($parts['fragment'])
        || (isset($parts['path']) && $parts['path'] !== '')) return false;
    $originHost = strtolower($parts['host']);
    if (isset($parts['port'])) $originHost .= ':' . (int)$parts['port'];
    if ($originHost !== $host) return false;
    $isHttps = (!empty($_SERVER['HTTPS']) && strtolower((string)$_SERVER['HTTPS']) !== 'off')
        || strtolower((string)($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '')) === 'https'
        || in_array($host, ['www.szakmester.hu', 'szakmester.hu'], true);
    $expectedScheme = $isHttps ? 'https' : 'http';
    if (strtolower($parts['scheme']) !== $expectedScheme) return false;
    $fetchSite = strtolower((string)($_SERVER['HTTP_SEC_FETCH_SITE'] ?? ''));
    return $fetchSite === '' || $fetchSite === 'same-origin' || $fetchSite === 'none';
}

function masterAdsThrottleKey(): string
{
    $ip = (string)($_SERVER['REMOTE_ADDR'] ?? '');
    if (!filter_var($ip, FILTER_VALIDATE_IP)) throw new RuntimeException('A kérés nem azonosítható.');
    return hash('sha256', 'szakmester-master-ads:' . $ip);
}

if (($_SERVER['REQUEST_METHOD'] ?? '') === 'POST'
    || in_array($_GET['action'] ?? '', ['categories', 'context'], true)) {
    require __DIR__ . '/master-b2b-account-actions.php';
    exit;
}

if (($_SERVER['REQUEST_METHOD'] ?? '') === 'GET') {
    try {
        $approved = masterAdsWithLock(function () {
            $public = [];
            $masters = masterAdsReadList(__DIR__ . '/../data/masters.json');
            $packages = masterAdsReadList(__DIR__ . '/../admin-data/master-packages.json');
            $records = masterAdsReadRecords();
            $slotMap = [];
            foreach ($records as $record) {
                if (($record['status'] ?? '') !== 'approved' || !masterAdsEligible($record, $masters, $packages)) continue;
                if (isset($record['expiresAt']) && $record['expiresAt'] < gmdate('Y-m-d')) continue;
                $ownerKey = strtolower($record['ownerEmail']);
                if (!isset($slotMap[$ownerKey])) $slotMap[$ownerKey] = array_flip(array_slice(masterAdsReservations($records, $record['ownerEmail']), 0, masterAdsLimit($record['ownerEmail'], $packages)));
                if (!isset($slotMap[$ownerKey][$record['id']])) continue;
                if (isset($_GET['category']) && (!is_string($_GET['category']) || ($_GET['category'] !== '' && ($_GET['category'] !== ($record['categoryKey'] ?? ''))))) continue;
                foreach (['type', 'title', 'description', 'name', 'city', 'email', 'phone', 'createdAt'] as $field) {
                    if (!isset($record[$field]) || !is_string($record[$field])) {
                        throw new RuntimeException('A jóváhagyott hirdetés hiányos adatot tartalmaz; a nyilvános lista nem érhető el.');
                    }
                }
                $public[] = [
                    'id' => $record['id'],
                    'type' => $record['type'],
                    'title' => $record['title'],
                    'description' => $record['description'],
                    'name' => $record['name'],
                    'city' => $record['city'],
                    'email' => $record['email'],
                    'phone' => $record['phone'],
                    'createdAt' => $record['createdAt'],
                    'categoryKey' => $record['categoryKey'] ?? null,
                    'categoryName' => $record['categoryName'] ?? null,
                    'categoryGroup' => $record['categoryGroup'] ?? null,
                    'expiresAt' => $record['expiresAt'] ?? null,
                    'logoUrl' => $record['logoUrl'] ?? null,
                    'imageUrl' => $record['imageUrl'] ?? null,
                ];
            }
            return array_reverse($public);
        });
        masterAdsRespond(200, ['ads' => $approved]);
    } catch (Throwable $error) {
        error_log('master-ads GET: ' . $error->getMessage());
        masterAdsRespond(503, ['error' => 'A hirdetések jelenleg nem érhetők el.']);
    }
}

// No anonymous submissions: future publishing must verify an active Maximalista master server-side.
if (($_SERVER['REQUEST_METHOD'] ?? '') === 'POST') {
    masterAdsRespond(403, ['error' => 'Hirdetést csak igazolt Maximalista csomaggal rendelkező mesterek adhatnak fel. A beküldés jelenleg nem elérhető.']);
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Allow: GET, POST');
    masterAdsRespond(405, ['error' => 'Nem támogatott kérés.']);
}

if (!masterAdsSameOrigin()) masterAdsRespond(403, ['error' => 'A kérés eredete nem engedélyezett.']);
$contentType = strtolower(trim(explode(';', (string)($_SERVER['CONTENT_TYPE'] ?? ''))[0]));
if ($contentType !== 'application/json') masterAdsRespond(415, ['error' => 'JSON formátumú kérés szükséges.']);
$contentLength = isset($_SERVER['CONTENT_LENGTH']) ? (int)$_SERVER['CONTENT_LENGTH'] : 0;
if ($contentLength > 16384) masterAdsRespond(413, ['error' => 'A kérés túl nagy.']);
$raw = file_get_contents('php://input', false, null, 0, 16385);
if (!is_string($raw) || strlen($raw) > 16384) masterAdsRespond(413, ['error' => 'A kérés túl nagy.']);
$data = json_decode($raw, true);
if (!is_array($data) || masterAdsIsList($data)) masterAdsRespond(400, ['error' => 'Érvénytelen kérésformátum.']);

if (!isset($data['website']) || !is_string($data['website']) || trim($data['website']) !== '') {
    masterAdsRespond(422, ['error' => 'Érvénytelen beküldés.']);
}
$types = ['team', 'accommodation', 'events', 'tools'];
$fields = ['type', 'title', 'description', 'name', 'city', 'email', 'phone'];
foreach ($fields as $field) {
    if (!isset($data[$field]) || !is_string($data[$field]) || !masterAdsPlainText($data[$field])) {
        masterAdsRespond(422, ['error' => 'Ellenőrizze a megadott adatokat.']);
    }
}
$type = trim($data['type']);
$title = trim($data['title']);
$description = trim($data['description']);
$name = trim($data['name']);
$city = trim($data['city']);
$email = trim($data['email']);
$phone = trim($data['phone']);
$consent = isset($data['consent']) && $data['consent'] === true;
$phoneDigits = preg_replace('/\D/', '', $phone);
if (!in_array($type, $types, true)
    || masterAdsCharLength($title) < 3 || masterAdsCharLength($title) > 120
    || masterAdsCharLength($description) < 10 || masterAdsCharLength($description) > 3000
    || masterAdsCharLength($name) < 2 || masterAdsCharLength($name) > 100
    || masterAdsCharLength($city) < 2 || masterAdsCharLength($city) > 100
    || strlen($email) > 254 || !filter_var($email, FILTER_VALIDATE_EMAIL)
    || strlen($phone) > 35 || ($phone !== '' && strlen($phoneDigits) < 6) || strlen($phoneDigits) > 20
    || !$consent) {
    masterAdsRespond(422, ['error' => 'Adjon meg érvényes adatokat, erősítse meg a tulajdonjogot és fogadja el a nyilvános kapcsolattartást.']);
}

try {
    $result = masterAdsWithLock(function () use ($type, $title, $description, $name, $city, $email, $phone) {
        $records = masterAdsReadRecords();
        $throttle = [];
        if (file_exists(MASTER_ADS_THROTTLE_FILE)) {
            $throttleRaw = @file_get_contents(MASTER_ADS_THROTTLE_FILE);
            $parsedThrottle = is_string($throttleRaw) ? json_decode($throttleRaw) : null;
            if (!($parsedThrottle instanceof stdClass)) {
                throw new RuntimeException('A beküldéskorlátozási adat hibás; új beküldést nem fogadunk el.');
            }
            $throttle = (array)$parsedThrottle;
        }
        $now = time();
        foreach ($throttle as $key => $timestamps) {
            if (!preg_match('/^[a-f0-9]{64}$/', (string)$key) || !is_array($timestamps) || !masterAdsIsList($timestamps)) {
                throw new RuntimeException('A beküldéskorlátozási adat hibás; új beküldést nem fogadunk el.');
            }
            foreach ($timestamps as $timestamp) {
                if (!is_int($timestamp)) throw new RuntimeException('A beküldéskorlátozási adat hibás.');
            }
            $throttle[$key] = array_values(array_filter($timestamps, function ($timestamp) use ($now) {
                return is_int($timestamp) && $timestamp > $now - 3600 && $timestamp <= $now;
            }));
            if (!$throttle[$key]) unset($throttle[$key]);
        }
        $key = masterAdsThrottleKey();
        if (isset($throttle[$key]) && count($throttle[$key]) >= 5) {
            return ['limited' => true];
        }
        if (!isset($throttle[$key]) && count($throttle) >= 500) {
            return ['limited' => true];
        }
        if (count($records) >= 5000) throw new RuntimeException('A hirdetési tárhely megtelt; az új beküldés nem menthető.');
        $maxId = 0;
        foreach ($records as $record) $maxId = max($maxId, (int)$record['id']);
        $records[] = [
            'id' => $maxId + 1,
            'type' => $type,
            'title' => $title,
            'description' => $description,
            'name' => $name,
            'city' => $city,
            'email' => $email,
            'phone' => $phone,
            'consent' => true,
            'ownerConfirmed' => true,
            'status' => 'pending',
            'createdAt' => gmdate('c'),
        ];
        $throttle[$key][] = $now;
        if (!masterAdsAtomicWrite(MASTER_ADS_THROTTLE_FILE, (object)$throttle)
            || !masterAdsAtomicWrite(MASTER_ADS_FILE, $records)) {
            throw new RuntimeException('A beküldés mentése nem sikerült.');
        }
        return ['limited' => false];
    });
    if (!empty($result['limited'])) masterAdsRespond(429, ['error' => 'Túl sok beküldés történt. Próbálja újra később.']);
    masterAdsRespond(200, ['ok' => true, 'message' => 'Hirdetése sikeresen beküldve, moderálás után jelenik meg.']);
} catch (Throwable $error) {
    error_log('master-ads POST: ' . $error->getMessage());
    masterAdsRespond(503, ['error' => 'A beküldés most nem menthető. Próbálja újra később.']);
}