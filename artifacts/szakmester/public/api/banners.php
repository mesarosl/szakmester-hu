<?php
declare(strict_types=1);

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
require_once __DIR__ . '/../php/article-media.php';

/** Shared public projection: SEO must use the same schedule and page rules as the UI. */
function huPublicBannerRecords(?array $input=null): array {
$bannerFile = __DIR__ . '/../admin-data/banners.json';
$records = $input??[];
if ($input===null&&is_file($bannerFile)) {
    if (!is_readable($bannerFile)) {
        throw new RuntimeException('Banner data is temporarily unavailable.');
    }
    $contents = @file_get_contents($bannerFile);
    $decoded = $contents === false ? null : json_decode($contents, true);
    if ($contents === false || json_last_error() !== JSON_ERROR_NONE || !is_array($decoded)) {
        throw new RuntimeException('Banner data is invalid or unreadable.');
    }
    $records = $decoded;
}

$vienna = new DateTimeZone('Europe/Vienna');
$now = new DateTimeImmutable('now', $vienna);
$legacy = [
    'all' => ['*', 'top'], 'all_leaderboard' => ['*', 'top'], 'all_floating' => ['*', 'floating'],
    'home_hero' => ['/', 'top'], 'home_billboard' => ['/', 'middle'],
    'home_sidebar' => ['/', 'bottom'], 'home_floating' => ['/', 'floating'],
    'masters_top' => ['/szakmesterek_mesterek_szakemberek_szakik_jomesterek_joszakember_ugyes-mester', 'top'], 'masters_left' => ['/szakmesterek_mesterek_szakemberek_szakik_jomesterek_joszakember_ugyes-mester', 'middle'],
    'masters_right' => ['/szakmesterek_mesterek_szakemberek_szakik_jomesterek_joszakember_ugyes-mester', 'middle'],
    'munkaborze_top' => ['/munkaborze-hirdetesek_mestereknek_munkafeladatok_csinald_meg_javitasok', 'top'], 'munkaborze_side' => ['/munkaborze-hirdetesek_mestereknek_munkafeladatok_csinald_meg_javitasok', 'middle'],
    'tips_top' => ['/tippek-trukkok', 'top'],
];

$publicUrl = static function (mixed $url, bool $image = false): ?string {
    if (!is_string($url) || trim($url) === '' || preg_match('/[\x00-\x1F\x7F]/', $url)) return null;
    $url = trim($url);
    if (str_starts_with($url, '/') && !str_starts_with($url, '//') && !str_contains($url, '\\')) return $url;
    $scheme = strtolower((string)parse_url($url, PHP_URL_SCHEME));
    if (in_array($scheme, ['http', 'https'], true) && filter_var($url, FILTER_VALIDATE_URL)) return $url;
    if (!$image && $scheme === 'mailto' && filter_var(substr($url, 7), FILTER_VALIDATE_EMAIL)) return $url;
    return null;
};

$publicBanners = [];
foreach ($records as $record) {
    if (!is_array($record) || empty($record['active'])) continue;
    $startsIso = null;
    $startsAt = trim((string)($record['startsAt'] ?? ''));
    if ($startsAt !== '') {
        try {
            $start = new DateTimeImmutable($startsAt, $vienna);
            if ($start > $now) continue;
            $startsIso = $start->setTimezone($vienna)->format('Y-m-d\TH:i:sP');
        } catch (Throwable $e) {
            continue;
        }
    }
    $expiresAt = trim((string)($record['expiresAt'] ?? ''));
    $expiresIso = null;
    if ($expiresAt !== '') {
        try {
            if (preg_match('/^\d{4}-\d{2}-\d{2}$/', $expiresAt)) {
                $expiry = DateTimeImmutable::createFromFormat('!Y-m-d', $expiresAt, $vienna);
                if (!$expiry) continue;
                $expiry = $expiry->setTime(23, 59, 59);
            } else {
                $expiry = new DateTimeImmutable($expiresAt, $vienna);
            }
            if ($expiry <= $now) continue;
            $expiresIso = $expiry->setTimezone($vienna)->format('Y-m-d\TH:i:sP');
        } catch (Throwable $e) {
            continue;
        }
    }

    $page = trim((string)($record['page'] ?? 'all'));
    $slot = trim((string)($record['slot'] ?? ''));
    if (isset($legacy[$page])) {
        [$page, $legacySlot] = $legacy[$page];
        if ($slot === '') $slot = $legacySlot;
    } elseif ($page === 'all' || $page === '*') {
        $page = '*';
        if ($slot === '') $slot = 'top';
    } elseif ($page === '/tippek') {
        // Compatibility with canonical records emitted by an earlier admin build.
        $page = '/tippek-trukkok';
    } elseif (preg_match('#^/(szakmesterek|munkaborze)/[^/]+$#u', $page)) {
        // Specific profile/detail URLs use the same placement rule as their wildcard.
    } elseif (preg_match('/^(home|masters|munkaborze|tips)_(top|left|right|side|hero|billboard|sidebar|floating)$/', $page, $match)) {
        $oldPage = $page;
        [$page, $legacySlot] = $legacy[$oldPage] ?? ['/szakmesterek_mesterek_szakemberek_szakik_jomesterek_joszakember_ugyes-mester', 'middle'];
        if ($slot === '') $slot = $legacySlot;
    }
    // Korábbi adminbejegyzések az eredeti érték megtartásával az új útvonalon jelenjenek meg.
    if ($page === '/szakmesterek' || str_starts_with($page, '/szakmesterek/')) {
        $page = '/szakmesterek_mesterek_szakemberek_szakik_jomesterek_joszakember_ugyes-mester'
            . substr($page, strlen('/szakmesterek'));
    }
    if ($page === '/munkaborze' || str_starts_with($page, '/munkaborze/')) {
        $page = '/munkaborze-hirdetesek_mestereknek_munkafeladatok_csinald_meg_javitasok'
            . substr($page, strlen('/munkaborze'));
    }
    if (!in_array($slot, ['top', 'middle', 'bottom', 'floating', 'inline', 'house', 'studio'], true)) $slot = 'top';
    if ($slot === 'house' && ($page !== '/' || $startsIso === null || $expiresAt === '')) continue;
    $validPages = [
        '*', '/', '/szakmesterek', '/szakmesterek/*',
        '/szakmesterek_mesterek_szakemberek_szakik_jomesterek_joszakember_ugyes-mester',
        '/szakmesterek_mesterek_szakemberek_szakik_jomesterek_joszakember_ugyes-mester/*',
        '/munkaborze', '/munkaborze/*',
        '/munkaborze-hirdetesek_mestereknek_munkafeladatok_csinald_meg_javitasok',
        '/munkaborze-hirdetesek_mestereknek_munkafeladatok_csinald_meg_javitasok/*',
        '/kontakt', '/tippek-trukkok', '/tippek-trukkok/*', '/hirdetes-feladasa', '/reklamanyagok',
        '/allasborze-allashirdetesek-allas-kereses', '/aszf', '/adatvedelem', '/cookie-kezeles', '/arjegyzek',
        '/impresszum', '/rolunk', '/szabalyzat', '/regisztracio/mester',
        '/regisztracio/munkas', '/regisztracio/megrendelo', '/belepés',
        '/szakmestereknak', '/mesterségek', '/mesterségek/*',
        '/szakember-kategoria-mester-kategoriak-mestersegek-leirasai',
        '/szakember-kategoria-mester-kategoriak-mestersegek-leirasai/*',
    ];
    if (!in_array($page, $validPages, true)
        && !preg_match('#^/szakmesterek_mesterek_szakemberek_szakik_jomesterek_joszakember_ugyes-mester/[^/]+$#', $page)
        && !preg_match('#^/mesterségek/[^/]+$#u', $page)
        && !preg_match('#^/szakember-kategoria-mester-kategoriak-mestersegek-leirasai/[^/]+(?:/[^/]+)?$#', $page)
        && !preg_match('#^/(szakmesterek|munkaborze)/[^/]+$#u', $page)
        && !preg_match('#^/munkaborze-hirdetesek_mestereknek_munkafeladatok_csinald_meg_javitasok/[^/]+$#', $page)) {
        // Preserve known historic page identifiers using the explicit mappings above;
        // never expose arbitrary admin routing values as a public placement.
        continue;
    }

    $imageUrl = $publicUrl($record['imageUrl'] ?? null, true);
    $mediaType = $slot === 'house' && ($record['mediaType'] ?? '') === 'video' ? 'video' : 'image';
    $videoUrl = $mediaType === 'video' ? $publicUrl($record['videoUrl'] ?? null, true) : null;
    $studioYoutubeId = $slot === 'studio' ? articleYouTubeId((string)($record['studioYoutube'] ?? '')) : null;
    if ($slot === 'studio') {
        if (!in_array((int)($record['studioPosition'] ?? 0), [1, 2, 3], true)) continue;
        if ($imageUrl === null && $studioYoutubeId === null
            && trim((string)($record['title'] ?? '')) === '' && trim((string)($record['body'] ?? '')) === '') continue;
    } elseif (($mediaType === 'image' && $imageUrl === null) || ($mediaType === 'video' && $videoUrl === null)) continue;
    $linkUrl = $publicUrl($record['linkUrl'] ?? null);
    $publicBanners[] = [
        'id' => $record['id'] ?? null,
        'name' => (string)($record['name'] ?? ''),
        'page' => $page,
        'slot' => $slot,
        'studioPosition' => $slot === 'studio' ? (int)$record['studioPosition'] : null,
        'studioDesign' => in_array($record['studioDesign'] ?? '', ['editorial', 'cinematic', 'print', 'workshop', 'minimal'], true) ? $record['studioDesign'] : 'editorial',
        'studioAlign' => in_array($record['studioAlign'] ?? '', ['left', 'center', 'right'], true) ? $record['studioAlign'] : 'left',
        'studioExtraAlign' => in_array($record['studioExtraAlign'] ?? '', ['left', 'center', 'right'], true) ? $record['studioExtraAlign'] : 'left',
        'studioWidth' => $slot === 'studio' && (int)($record['studioWidth'] ?? 0) >= 280 && (int)($record['studioWidth'] ?? 0) <= 1600 ? (int)$record['studioWidth'] : null,
        'studioHeight' => $slot === 'studio' && (int)($record['studioHeight'] ?? 0) >= 80 && (int)($record['studioHeight'] ?? 0) <= 800 ? (int)$record['studioHeight'] : null,
        'studioExtra' => $slot === 'studio' ? (string)($record['studioExtra'] ?? '') : '',
        'studioCta' => $slot === 'studio' ? (string)($record['studioCta'] ?? '') : '',
        'studioYoutubeId' => $studioYoutubeId,
        'placement' => in_array(($record['placement'] ?? ''), ['leaderboard', 'billboard', 'sidebar', 'mobile', 'interstitial'], true) ? $record['placement'] : 'leaderboard',
        'imageUrl' => $imageUrl,
        'videoUrl' => $videoUrl,
        'mediaType' => $mediaType,
        'title' => (string)($record['title'] ?? ''),
        'body' => (string)($record['body'] ?? ''),
        'altText' => (string)($record['altText'] ?? ''),
        'metaTitle' => (string)($record['metaTitle'] ?? ''),
        'metaDescription' => (string)($record['metaDescription'] ?? ''),
        'metaKeywords' => (string)($record['metaKeywords'] ?? ''),
        'contactEmail' => filter_var(($record['contactEmail'] ?? ''), FILTER_VALIDATE_EMAIL) ? (string)$record['contactEmail'] : null,
        'linkMode' => in_array(($record['linkMode'] ?? ''), ['external', 'internal', 'profile', 'email'], true) ? $record['linkMode'] : null,
        'linkUrl' => $linkUrl,
        'startsAt' => $startsIso,
        'expiresAt' => $expiresIso,
    ];
}

return $publicBanners;
}
if(realpath((string)($_SERVER['SCRIPT_FILENAME']??''))===__FILE__){
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');
    header('Pragma: no-cache');header('Expires: 0');
    try{echo json_encode(huPublicBannerRecords(),JSON_UNESCAPED_UNICODE|JSON_UNESCAPED_SLASHES|JSON_INVALID_UTF8_SUBSTITUTE);}
    catch(Throwable $error){http_response_code(500);echo '{"error":"Banner data is temporarily unavailable."}';}
}