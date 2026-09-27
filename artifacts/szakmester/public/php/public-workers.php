<?php
declare(strict_types=1);

/**
 * Public, privacy-filtered worker search.
 * The protected approval file remains the source of truth; legacy records
 * without the explicit version-2 consent can never enter this projection.
 */
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');
header('X-Content-Type-Options: nosniff');
header('Referrer-Policy: no-referrer');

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
    return ($worker['isApproved'] ?? null) === true
        && ($worker['publicSearchConsent'] ?? null) === true
        && ($worker['publicProfileVersion'] ?? null) === 2;
}

function projectPublicWorker(array $worker, ?array $allowedCountries = null): ?array {
    if (!publicWorkerCanPublish($worker)) return null;
    $allowedCountries = $allowedCountries ?? publicWorkerAllowedCountries();
    if (!is_array($allowedCountries)) return null;
    $displayName = publicWorkerSafeText($worker['displayName'] ?? null, 100);
    $rawCategories = $worker['categorySlugs'] ?? null;
    $rawWorkTypes = $worker['workTypes'] ?? null;
    $rawCountries = $worker['workCountries'] ?? null;
    $rawWorkCounties = $worker['workCounties'] ?? [];
    $categories = publicWorkerStringList($rawCategories, 20, 100);
    $workTypes = publicWorkerStringList($rawWorkTypes, 4, 16);
    $countries = publicWorkerStringList($rawCountries, 10, 2);
    $workCounties = publicWorkerStringList($rawWorkCounties, 20, 100);
    if ($displayName === '' || !$categories || !$workTypes || !$countries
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
    $publicCounty = in_array('HU', $countries, true) ? ($workCounties[0] ?? '') : '';
    $public = [
        'displayName' => $displayName,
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
    return $public;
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

function filterPublicWorkers(array $rows, array $filters, ?array $allowedCountries = null): array {
    $items = [];
    foreach ($rows as $worker) {
        if (!is_array($worker)) continue;
        $public = projectPublicWorker($worker, $allowedCountries);
        if ($public === null) continue;
        if (($filters['category'] ?? '') !== ''
            && !in_array($filters['category'], $public['categorySlugs'], true)) continue;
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
            $haystack = $public['displayName'] . ' ' . $public['bio'] . ' ' . $public['experienceDescription'];
            $haystack .= ' ' . implode(' ', $public['categorySlugs']);
            foreach ($public['subcategories'] as $subcategory) $haystack .= ' ' . $subcategory['name'];
            if (mb_stripos($haystack, $search, 0, 'UTF-8') === false) continue;
        }
        $items[] = $public;
    }
    usort($items, static fn($left, $right) =>
        strcasecmp($left['displayName'], $right['displayName'])
    );
    $total = count($items);
    $limit = (int)($filters['limit'] ?? 50);
    $limit = max(1, min(50, $limit));
    return ['items' => array_slice($items, 0, $limit), 'total' => $total];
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
    $filters = [];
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
    if (!$handle || !flock($handle, LOCK_SH)) {
        if ($handle) fclose($handle);
        http_response_code(503);
        echo json_encode(['error' => 'A munkakeresői profilok jelenleg nem érhetők el.'], JSON_UNESCAPED_UNICODE);
        return;
    }
    $contents = stream_get_contents($handle, 5 * 1024 * 1024 + 1);
    flock($handle, LOCK_UN);
    fclose($handle);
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
    echo json_encode(filterPublicWorkers($rows, $filters, $countries), JSON_UNESCAPED_UNICODE);
}

if (!defined('PUBLIC_WORKERS_TEST_MODE')) runPublicWorkerSearch();