<?php
declare(strict_types=1);

function publicWorkerRevisionPhoto(array $public,array $worker,string $market): array {
    if($market!=='HU'||!array_key_exists('revisionImages',$worker))return $public;
    unset($public['avatarUrl']);
    $photo=$worker['revisionImages'][0]??null;
    if(is_string($photo)&&preg_match('~^/php/(?:ad-revision-media|worker-photo)\.php\?id=[a-f0-9]{32}$~D',$photo))
        $public['avatarUrl']=$photo;
    else $public['iconId']=$worker['publicProfileIcon']??'worker-01';
    return $public;
}

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
require_once __DIR__ . '/advertiser-details-core.php';

/**
 * Public, privacy-filtered worker search.
 * The protected approval file remains the source of truth; legacy records
 * without the explicit version-2 consent can never enter this projection.
 */
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');
header('X-Content-Type-Options: nosniff');
header('Referrer-Policy: no-referrer');
header('Access-Control-Allow-Origin: *');
require_once __DIR__ . '/worker-profile-text-core.php';
require_once __DIR__ . '/worker-quiz-core.php';

$publicWorkerOrigin = (string)($_SERVER['HTTP_ORIGIN'] ?? '');
$publicWorkerAllowedOrigins = ['https://fachmeister.eu', 'https://www.fachmeister.eu'];
if (in_array($publicWorkerOrigin, $publicWorkerAllowedOrigins, true)) {
    header('Access-Control-Allow-Origin: ' . $publicWorkerOrigin);
    header('Vary: Origin');
}
if (($_SERVER['REQUEST_METHOD'] ?? '') === 'OPTIONS') {
    if (in_array($publicWorkerOrigin, $publicWorkerAllowedOrigins, true)) {
        header('Access-Control-Allow-Methods: GET, OPTIONS');
        header('Access-Control-Allow-Headers: Accept');
    }
    http_response_code(204);
    exit;
}

function publicWorkerCountyNames(): array {
    return [
        'Budapest', 'Baranya', 'Bács-Kiskun', 'Békés', 'Borsod-Abaúj-Zemplén',
        'Csongrád-Csanád', 'Fejér', 'Győr-Moson-Sopron', 'Hajdú-Bihar', 'Heves',
        'Jász-Nagykun-Szolnok', 'Komárom-Esztergom', 'Nógrád', 'Pest', 'Somogy',
        'Szabolcs-Szatmár-Bereg', 'Tolna', 'Vas', 'Veszprém', 'Zala',
    ];
}

function publicWorkerAllowedCountries(): ?array {
    $path = __DIR__ . '/../data/work-countries.json';
    $decoded = json_decode((string)@file_get_contents($path), true);
    if (!is_array($decoded) || !$decoded) return null;
    $codes = [];
    foreach ($decoded as $row) {
        if (!is_array($row) || !is_string($row['code'] ?? null)
            || !preg_match('/^[A-Z]{2}$/', $row['code'])
            || !is_string($row['name'] ?? null) || trim($row['name']) === '') return null;
        $codes[$row['code']] = true;
    }
    return $codes;
}

function publicWorkerSafeText($value, int $max): string {
    if (!is_string($value)) return '';
    $value = trim(strip_tags($value));
    $value = preg_replace('/[\x00-\x08\x0B-\x0D\x0E-\x1F\x7F]/', '', $value);
    if (!is_string($value)) return '';
    return mb_substr($value, 0, $max, 'UTF-8');
}

function publicWorkerTextIsPublicSafe(string $value): bool {
    return workerProfilePublicTextIsSafe($value);
}

function publicWorkerStringList($value, int $maxItems, int $maxItemLength): array {
    if (!is_array($value) || ($value !== [] && array_keys($value) !== range(0, count($value) - 1))
        || count($value) > $maxItems) return [];
    $result = [];
    foreach ($value as $item) {
        if (!is_string($item)) return [];
        $item = trim($item);
        if ($item === '' || mb_strlen($item, 'UTF-8') > $maxItemLength || in_array($item, $result, true)) return [];
        $result[] = $item;
    }
    return $result;
}

function publicWorkerCanPublish(array $worker): bool {
    if (in_array(strtolower((string)($_SERVER['HTTP_HOST']??'')),['szakmester.hu','www.szakmester.hu'],true)) {
        require_once __DIR__.'/hu-owner-rules.php';
        $lifecycle=$GLOBALS['huWorkerLifecycleSnapshot']??huOwnerLifecycleSnapshot();
        if (huOwnerWorkerHidden($worker,$lifecycle)) return false;
    }
    return ($worker['isApproved'] ?? null) === true
        && ($worker['rejected'] ?? false) !== true
        && ($worker['isActive'] ?? true) !== false
        && ($worker['publicSearchConsent'] ?? null) === true
        && in_array($worker['publicProfileVersion'] ?? null, [2, 3], true);
}

function publicWorkerPublicationMetadata(array $public, array $worker): array {
    // Location comes only from the approved, consented profile snapshot, never a private account join.
    $city=$worker['publicCity']??$worker['city']??'';
    if (is_string($city)&&trim($city)!==''&&mb_strlen($city)<=100&&strip_tags($city)===$city) {
        $public['city']=trim($city);
    }
    $public['desiredCategorySlugs'] = $public['categorySlugs'] ?? [];
    if (!isset($public['experienceCategorySlugs'])) {
        $public['experienceCategorySlugs'] = publicWorkerStringList($worker['experienceCategorySlugs'] ?? [], 25, 100);
    }
    foreach (['approvedAt', 'publishedAt'] as $key) {
        $value = $worker[$key] ?? null;
        if (is_string($value) && preg_match('/^\d{4}-\d{2}-\d{2}[T ]/', $value)) {
            $time = strtotime($value);
            if ($time !== false && $time > 0) $public[$key] = gmdate('c', $time);
        }
    }
    return $public;
}

function projectPublicWorker(array $worker, ?array $allowedCountries = null, string $market = 'HU', bool $includeResults = true): ?array {
    if (!publicWorkerCanPublish($worker)) return null;
    if (!in_array($market, ['HU', 'AT', 'DE'], true)) return null;
    $allowedCountries = $allowedCountries ?? publicWorkerAllowedCountries();
    if (!is_array($allowedCountries)) return null;
    $displayName = publicWorkerSafeText($worker['displayName'] ?? null, 100);
    $approvedDetails=advertiserDetailsPublic($worker['advertiserDetails'] ?? null,$market);
    if (is_array($worker['advertiserDetails'] ?? null) && array_key_exists('publicName',$worker['advertiserDetails'])) {
        $displayName=$approvedDetails['publicName'] ?: 'Munkakereső';
    }
    $rawCategories = $worker['categorySlugs'] ?? null;
    $rawWorkTypes = $worker['workTypes'] ?? null;
    $rawCountries = $worker['workCountries'] ?? null;
    $rawWorkCounties = $worker['workCounties'] ?? [];
    $categories = publicWorkerStringList($rawCategories, 20, 100);
    $workTypes = publicWorkerStringList($rawWorkTypes, 4, 16);
    $countries = publicWorkerStringList($rawCountries, 10, 2);
    $workCounties = publicWorkerStringList($rawWorkCounties, 20, 100);
    if ($displayName === '' || !publicWorkerTextIsPublicSafe($displayName)
        || !$categories || !$workTypes || !$countries
        || !is_array($rawCategories) || count($categories) !== count($rawCategories)
        || !is_array($rawWorkTypes) || count($workTypes) !== count($rawWorkTypes)
        || !is_array($rawCountries) || count($countries) !== count($rawCountries)
        || !is_array($rawWorkCounties) || count($workCounties) !== count($rawWorkCounties)) return null;
    foreach ($categories as $slug) {
        if (!preg_match('/^[a-z0-9][a-z0-9-]{0,99}$/', $slug)) return null;
    }
    foreach ($workTypes as $type) {
        if (!in_array($type, ['full', 'part', 'occasional', 'side'], true)) return null;
    }
    foreach ($countries as $country) {
        if (!isset($allowedCountries[$country])) return null;
    }
    foreach ($workCounties as $county) {
        if (!in_array($county, publicWorkerCountyNames(), true)) return null;
    }
    if ($workCounties && !in_array('HU', $countries, true)) return null;
    $status = $worker['workerStatus'] ?? null;
    if (!in_array($status, ['other', 'student', 'retired'], true)) return null;
    $subcategories = [];
    $rawSubcategories = $worker['subcategories'] ?? [];
    if (!is_array($rawSubcategories) || count($rawSubcategories) > 60) return null;
    foreach ($rawSubcategories as $subcategory) {
        if (!is_array($subcategory)
            || !is_string($subcategory['parentSlug'] ?? null)
            || !preg_match('/^[a-z0-9][a-z0-9-]{0,99}$/', $subcategory['parentSlug'])
            || !is_string($subcategory['slug'] ?? null)
            || !preg_match('/^[a-z0-9][a-z0-9-]{0,99}$/', $subcategory['slug'])) continue;
        $subcategories[] = [
            'parentSlug' => $subcategory['parentSlug'],
            'slug' => $subcategory['slug'],
            'name' => publicWorkerSafeText($subcategory['name'] ?? $subcategory['slug'], 120) ?: $subcategory['slug'],
        ];
    }
    if (($worker['publicProfileVersion'] ?? null) === 3) {
        $allowedWorkerCountries = ['HU', 'AT', 'DE'];
        $rawExperienceCategories = $worker['experienceCategorySlugs'] ?? null;
        $experienceCategories = publicWorkerStringList($rawExperienceCategories, 20, 100);
        $rawMarkets = $worker['approvedMarkets'] ?? null;
        $markets = publicWorkerStringList($rawMarkets, 3, 2);
        $visibilityMode = $worker['visibilityMode'] ?? null;
        $age = $approvedDetails['age'] ?? ($worker['age'] ?? null);
        $hasPhotoId = array_key_exists('photoId', $worker);
        $hasIconId = array_key_exists('iconId', $worker);
        $photoId = $worker['photoId'] ?? null;
        $iconId = $worker['iconId'] ?? null;
        if ($visibilityMode !== 'anonymous' && $visibilityMode !== 'named') return null;
        if (!is_int($age) || $age < 16 || $age > 99) return null;
        if ($hasPhotoId === $hasIconId) return null;
        if ($hasPhotoId) {
            if (!is_string($photoId) || !preg_match('/^[A-Za-z0-9_-]{32}$/', $photoId)) return null;
        } elseif (!is_string($iconId) || !preg_match('/^worker-(?:0[1-9]|1[0-9]|20)$/', $iconId)) {
            return null;
        }
        if (!is_array($rawExperienceCategories)
            || count($experienceCategories) !== count($rawExperienceCategories)
            || !is_array($rawMarkets) || count($markets) !== count($rawMarkets)
            || !$markets || !in_array($market, $markets, true)
            || !in_array($market, $countries, true)
            || count(array_diff($countries, $allowedWorkerCountries)) > 0
            || !in_array($worker['originCountry'] ?? null, ['HU'], true)) return null;
        foreach ($experienceCategories as $slug) {
            if (!preg_match('/^[a-z0-9][a-z0-9-]{0,99}$/', $slug)) return null;
        }
        foreach ($markets as $approvedMarket) {
            if (!in_array($approvedMarket, $allowedWorkerCountries, true)
                || !in_array($approvedMarket, $countries, true)) return null;
        }
        if (!is_bool($worker['careerChange'] ?? null)) return null;
        $bio = null;
        if ($market === 'HU') {
            $bio = publicWorkerSafeText($worker['bio'] ?? null, 800);
        } else {
            $approvedTranslations = $worker['approvedLocalizedBios'] ?? null;
            $bio = is_array($approvedTranslations) && is_string($approvedTranslations[$market] ?? null)
                ? publicWorkerSafeText($approvedTranslations[$market], 800)
                : null;
        }
        if (!is_string($bio) || mb_strlen($bio, 'UTF-8') < 200
            || !publicWorkerTextIsPublicSafe($bio)) return null;
        $publicCounty = $market === 'HU' && in_array('HU', $countries, true)
            ? ($workCounties[0] ?? '')
            : '';
        $public = [
            'displayName' => $displayName,
            'age' => $age,
            'originCountry' => 'HU',
            'county' => $publicCounty,
            'categorySlugs' => $categories,
            'experienceCategorySlugs' => $experienceCategories,
            'subcategories' => $subcategories,
            'workTypes' => $workTypes,
            'workerStatus' => $status,
            'workCountries' => $countries,
            'workCounties' => $market === 'HU' ? $workCounties : [],
            'bio' => $bio,
            'careerChange' => $worker['careerChange'],
            'advertiserDetails' => advertiserDetailsPublic($worker['advertiserDetails'] ?? null,$market),
        ];
        if ($hasPhotoId) {
            $public['avatarUrl'] = 'https://www.szakmester.hu/php/worker-photo.php?id=' . rawurlencode($photoId);
        } else {
            $public['iconId'] = $iconId;
        }
        if (is_int($worker['id'] ?? null) && $worker['id'] > 0) $public['id'] = $worker['id'];
        $public = publicWorkerPublicationMetadata(publicWorkerRevisionPhoto($public,$worker,$market), $worker);
        return $includeResults ? workerQuizAttachPublicResults($public, $worker, $market) : $public;
    }
    if ($market !== 'HU') return null;
    $publicCounty = in_array('HU', $countries, true) ? ($workCounties[0] ?? '') : '';
    $public = [
        'displayName' => $displayName,
        'age' => $approvedDetails['age'] ?? ($worker['age'] ?? null),
        'advertiserDetails' => $approvedDetails,
        'county' => $publicCounty,
        'categorySlugs' => $categories,
        'subcategories' => $subcategories,
        'workTypes' => $workTypes,
        'workerStatus' => $status,
        'workCountries' => $countries,
        'workCounties' => $workCounties,
        'bio' => publicWorkerSafeText($worker['bio'] ?? '', 1500),
        'experienceDescription' => publicWorkerSafeText($worker['experienceDescription'] ?? '', 3000),
    ];
    if (is_int($worker['id'] ?? null) && $worker['id'] > 0) $public['id'] = $worker['id'];
    $public = publicWorkerPublicationMetadata(publicWorkerRevisionPhoto($public,$worker,$market), $worker);
    return $includeResults ? workerQuizAttachPublicResults($public, $worker, $market) : $public;
}

function parsePublicWorkerWorkTypes($value): ?array {
    if (!is_string($value)) return null;
    if ($value === '') return [];
    $types = explode(',', $value);
    $allowed = ['full', 'part', 'occasional', 'side'];
    if (count($types) > 4) return null;
    $result = [];
    foreach ($types as $type) {
        $type = trim($type);
        if ($type === '' || !in_array($type, $allowed, true) || in_array($type, $result, true)) return null;
        $result[] = $type;
    }
    return $result;
}

function projectApprovedWorkerExport(array $rows, ?array $allowedCountries = null): ?array {
    if ($rows !== [] && array_keys($rows) !== range(0, count($rows) - 1)) return null;
    $allowedCountries = $allowedCountries ?? publicWorkerAllowedCountries();
    if (!is_array($allowedCountries)) return null;
    $result = [];
    foreach ($rows as $worker) {
        if (!is_array($worker)) continue;
        $publicWorker = projectPublicWorker($worker, $allowedCountries);
        if ($publicWorker !== null) $result[] = $publicWorker;
    }
    return $result;
}

function filterPublicWorkers(array $rows, array $filters, ?array $allowedCountries = null, string $market = 'HU'): array {
    $items = [];
    foreach ($rows as $worker) {
        if (!is_array($worker)) continue;
        $public = projectPublicWorker($worker, $allowedCountries, $market, false);
        if ($public === null) continue;
        if (($filters['id'] ?? '') !== '' && (string)($public['id'] ?? '') !== (string)$filters['id']) continue;
        $professionCategories = ($filters['professionMode'] ?? 'desired') === 'experience'
            ? ($public['experienceCategorySlugs'] ?? []) : $public['categorySlugs'];
        if (($filters['category'] ?? '') !== ''
            && !in_array($filters['category'], $professionCategories, true)) continue;
        if (($filters['subcategory'] ?? '') !== '') {
            $matchesSubcategory = false;
            foreach ($public['subcategories'] as $subcategory) {
                if ($subcategory['slug'] === $filters['subcategory']) {
                    $matchesSubcategory = true;
                    break;
                }
            }
            if (!$matchesSubcategory) continue;
        }
        $workTypeFilters = $filters['workTypes'] ?? (
            ($filters['workType'] ?? '') !== '' ? [$filters['workType']] : []
        );
        if ($workTypeFilters && count(array_intersect($workTypeFilters, $public['workTypes'])) === 0) continue;
        if (($filters['workerStatus'] ?? '') !== ''
            && $public['workerStatus'] !== $filters['workerStatus']) continue;
        if (($filters['country'] ?? '') !== ''
            && !in_array($filters['country'], $public['workCountries'], true)) continue;
        if (($filters['county'] ?? '') !== ''
            && (!in_array('HU', $public['workCountries'], true)
                || ($public['workCounties'] && !in_array($filters['county'], $public['workCounties'], true)))) continue;
        $search = trim((string)($filters['search'] ?? ''));
        if ($search !== '') {
            $haystack = $public['displayName'] . ' ' . $public['bio'] . ' ' . ($public['experienceDescription'] ?? '');
            $haystack .= ' ' . implode(' ', $public['categorySlugs']);
            $haystack .= ' ' . implode(' ', $public['experienceCategorySlugs'] ?? []);
            foreach ($public['subcategories'] as $subcategory) $haystack .= ' ' . $subcategory['name'];
            if (mb_stripos($haystack, $search, 0, 'UTF-8') === false) continue;
        }
        $items[] = ['public'=>$public,'worker'=>$worker];
    }
    usort($items, static function($left, $right) use ($filters): int {
        if (($filters['sort'] ?? '') === 'latest') {
            $date = static fn($row) => strtotime($row['approvedAt'] ?? $row['publishedAt'] ?? '') ?: 0;
            $comparison = $date($right['public']) <=> $date($left['public']);
            if ($comparison !== 0) return $comparison;
        }
        return strcasecmp($left['public']['displayName'], $right['public']['displayName']);
    });
    $total = count($items);
    $limit = (int)($filters['limit'] ?? 50);
    $limit = max(1, min(50, $limit));
    $selected=array_map(static fn($item)=>workerQuizAttachPublicResults($item['public'],$item['worker'],$market),array_slice($items,0,$limit));
    return ['items' => $selected, 'total' => $total];
}

function runPublicWorkerSearch(): void {
    if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'GET') {
        header('Allow: GET');
        http_response_code(405);
        echo json_encode(['error' => 'Method not allowed'], JSON_UNESCAPED_UNICODE);
        return;
    }
    $countries = publicWorkerAllowedCountries();
    if ($countries === null) {
        http_response_code(503);
        echo json_encode(['error' => 'A kereső jelenleg nem érhető el.'], JSON_UNESCAPED_UNICODE);
        return;
    }
    $query = $_GET;
    $market = $query['market'] ?? 'HU';
    if (!is_string($market) || !in_array($market, ['HU', 'AT', 'DE'], true)) {
        http_response_code(400);
        echo json_encode(['error' => 'Érvénytelen megjelenítési ország.'], JSON_UNESCAPED_UNICODE);
        return;
    }
    $filters = [];
    $mode = $query['professionMode'] ?? 'desired';
    $sort = $query['sort'] ?? '';
    $id = $query['id'] ?? '';
    if (!is_string($mode) || !in_array($mode, ['desired', 'experience'], true)
        || !is_string($sort) || !in_array($sort, ['', 'latest'], true)
        || !is_string($id) || ($id !== '' && !preg_match('/^[1-9]\d{0,17}$/D', $id))) {
        http_response_code(400);
        echo json_encode(['error' => 'Érvénytelen szakmai szűrés vagy hirdetésazonosító.'], JSON_UNESCAPED_UNICODE);
        return;
    }
    $filters['professionMode'] = $mode;
    $filters['sort'] = $sort;
    $filters['id'] = $id;
    foreach (['category', 'subcategory'] as $key) {
        $value = $query[$key] ?? '';
        if (!is_string($value) || ($value !== '' && !preg_match('/^[a-z0-9][a-z0-9-]{0,99}$/', $value))) {
            http_response_code(400);
            echo json_encode(['error' => 'Érvénytelen keresési feltétel.'], JSON_UNESCAPED_UNICODE);
            return;
        }
        $filters[$key] = $value;
    }
    $workTypes = parsePublicWorkerWorkTypes($query['workType'] ?? '');
    if ($workTypes === null) {
        http_response_code(400);
        echo json_encode(['error' => 'Érvénytelen munkavégzési forma. Adjon meg legfeljebb négy különböző, vesszővel elválasztott értéket.'], JSON_UNESCAPED_UNICODE);
        return;
    }
    $filters['workTypes'] = $workTypes;
    $status = $query['workerStatus'] ?? '';
    if (!is_string($status) || ($status !== '' && !in_array($status, ['other', 'student', 'retired'], true))) {
        http_response_code(400);
        echo json_encode(['error' => 'Érvénytelen munkakeresői státusz.'], JSON_UNESCAPED_UNICODE);
        return;
    }
    $filters['workerStatus'] = $status;
    $country = $query['country'] ?? '';
    if (!is_string($country) || ($country !== '' && !isset($countries[$country]))) {
        http_response_code(400);
        echo json_encode(['error' => 'Érvénytelen célország.'], JSON_UNESCAPED_UNICODE);
        return;
    }
    $filters['country'] = $country;
    $county = $query['county'] ?? '';
    if (!is_string($county) || ($county !== '' && !in_array($county, publicWorkerCountyNames(), true))) {
        http_response_code(400);
        echo json_encode(['error' => 'Érvénytelen megye.'], JSON_UNESCAPED_UNICODE);
        return;
    }
    $filters['county'] = $county;
    $search = $query['search'] ?? '';
    if (!is_string($search) || mb_strlen($search, 'UTF-8') > 120
        || preg_match('/[\x00-\x1F\x7F]/', $search)) {
        http_response_code(400);
        echo json_encode(['error' => 'A keresőkifejezés legfeljebb 120 karakteres lehet.'], JSON_UNESCAPED_UNICODE);
        return;
    }
    $filters['search'] = trim($search);
    $limit = $query['limit'] ?? '50';
    if (!is_string($limit) || !preg_match('/^\d{1,3}$/', $limit)) {
        http_response_code(400);
        echo json_encode(['error' => 'Érvénytelen oldalméret.'], JSON_UNESCAPED_UNICODE);
        return;
    }
    $filters['limit'] = max(1, min(50, (int)$limit));

    $path = __DIR__ . '/../admin-data/approved-workers.json';
    if (!is_file($path)) {
        echo json_encode(['items' => [], 'total' => 0], JSON_UNESCAPED_UNICODE);
        return;
    }
    $handle = @fopen($path, 'rb');
    if (!$handle || !flock($handle, LOCK_SH | LOCK_NB)) {
        if ($handle) fclose($handle);
        throw new RuntimeException('PROFILE_READ_BUSY');
    }
    try {
        $size=fstat($handle)['size']??0;
        ProfileReadGuard::budget((int)$size);
        $contents = stream_get_contents($handle, 5 * 1024 * 1024 + 1);
    } finally { flock($handle, LOCK_UN); fclose($handle); }
    if (!is_string($contents) || strlen($contents) > 5 * 1024 * 1024) {
        http_response_code(503);
        echo json_encode(['error' => 'A munkakeresői profilok jelenleg nem érhetők el.'], JSON_UNESCAPED_UNICODE);
        return;
    }
    $rows = json_decode($contents, true);
    if (!is_array($rows) || ($rows !== [] && array_keys($rows) !== range(0, count($rows) - 1))) {
        http_response_code(503);
        echo json_encode(['error' => 'A munkakeresői profilok jelenleg nem érhetők el.'], JSON_UNESCAPED_UNICODE);
        return;
    }
    if (in_array(strtolower((string)($_SERVER['HTTP_HOST']??'')),['szakmester.hu','www.szakmester.hu'],true)) {
        require_once __DIR__.'/hu-owner-rules.php';
        $GLOBALS['huWorkerLifecycleSnapshot']=huOwnerLifecycleSnapshot();
    }
    echo json_encode(filterPublicWorkers($rows, $filters, $countries, $market), JSON_UNESCAPED_UNICODE);
}

if (!defined('PUBLIC_WORKERS_TEST_MODE')) {
    $slot=null;
    ob_start();
    try {
        $directory=workerAccountStorageDirectory();
        if ($directory!==null) $slot=ProfileReadGuard::admit($directory);
        runPublicWorkerSearch();
    } catch (Throwable $e) {
        ob_clean(); http_response_code(429); header('Retry-After: 2');
        $market=is_string($_GET['market']??null)?$_GET['market']:'HU';
        echo json_encode(ProfileReadGuard::busy($market),JSON_UNESCAPED_UNICODE);
        error_log('Public profile read temporarily unavailable.');
    } finally {
        if (is_resource($slot)) { flock($slot,LOCK_UN); fclose($slot); }
        ob_end_flush();
    }
}