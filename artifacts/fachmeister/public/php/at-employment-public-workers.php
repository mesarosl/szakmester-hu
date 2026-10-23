<?php
declare(strict_types=1);
if (PHP_SAPI !== 'cli' && realpath((string)($_SERVER['SCRIPT_FILENAME'] ?? '')) === __FILE__) {
    http_response_code(404);
    exit;
}
require_once __DIR__ . '/at-employment-core.php';
require_once __DIR__ . '/country-public-listings.php';

/** Start with the existing approved public projection. Extra searchable fields are whitelisted,
 * and professional names come from the approved catalogue, not free-text/private account fields. */
function atEmploymentPublicWorker(array $row, array $catalog): ?array
{
    if (($row['countryCode'] ?? null) !== 'AT') return null;
    $public = cpl_project_listing($row, 'workers');
    if ($public === null) return null;
    $active = array_column($catalog['categories'], 'name', 'slug');
    $categories = static function ($values) use ($active): array {
        if (!is_array($values) || !array_is_list($values) || count($values) > 25) return [];
        return array_values(array_unique(array_filter($values, static fn($v) => is_string($v) && isset($active[$v]))));
    };
    $desired = $categories($public['desiredCategorySlugs'] ?? $public['categorySlugs'] ?? []);
    $experience = $categories($public['experienceCategorySlugs'] ?? []);
    $available = [];
    foreach ($catalog['subcategories'] as $child) {
        $available[$child['parentSlug'] . '/' . $child['slug']] = $child;
    }
    $children = [];
    $requested = $row['subcategories'] ?? [];
    if (is_array($requested) && array_is_list($requested) && count($requested) <= 50) {
        foreach ($requested as $child) {
            if (!is_array($child) || !is_string($child['parentSlug'] ?? null) || !is_string($child['slug'] ?? null)) continue;
            $key = $child['parentSlug'] . '/' . $child['slug'];
            if (isset($available[$key]) && in_array($child['parentSlug'], $desired, true)) $children[$key] = $available[$key];
        }
    }
    $countries = [];
    $workCountries = $row['workCountries'] ?? [];
    if (is_array($workCountries) && array_is_list($workCountries) && count($workCountries) <= 30) {
        foreach ($workCountries as $code) if (is_string($code) && preg_match('/^[A-Z]{2}$/D', $code)) $countries[$code] = $code;
    }
    $counties = [];
    $workCounties = $row['workCounties'] ?? [];
    if (is_array($workCounties) && array_is_list($workCounties) && count($workCounties) <= 100) {
        foreach ($workCounties as $county) {
            if (is_string($county) && in_array($county, atEmploymentCounties(), true)) $counties[$county] = $county;
        }
    }
    $types = isset($public['workType']) ? [$public['workType']] : [];
    $fields = is_array($row['publicFields'] ?? null) ? $row['publicFields'] : [];
    if (in_array('workTypes', $fields, true) && is_array($row['workTypes'] ?? null) && array_is_list($row['workTypes'])) {
        $types = array_values(array_unique(array_filter($row['workTypes'], static fn($type) =>
            is_string($type) && in_array($type, ['full', 'part', 'occasional', 'side'], true))));
    }
    $contacts = ['phone' => '', 'email' => ''];
    foreach (is_array($row['advertiserDetails']['contacts'] ?? null) ? $row['advertiserDetails']['contacts'] : [] as $contact) {
        if (!is_array($contact) || ($contact['country'] ?? null) !== 'AT' || ($contact['consent'] ?? false) !== true) continue;
        $phone = $contact['phone'] ?? '';
        $email = $contact['email'] ?? '';
        if (is_string($phone) && preg_match('/^\+?[0-9 ()\/.-]{6,40}$/D', $phone)) $contacts['phone'] = $phone;
        if (is_string($email) && strlen($email) <= 254 && filter_var($email, FILTER_VALIDATE_EMAIL)) $contacts['email'] = $email;
        break;
    }
    $id = (string)$public['id'];
    return ['id' => $id, 'country' => 'AT', 'title' => $public['title'], 'displayName' => $public['title'],
        'company' => '', 'description' => $public['bio'] ?? $public['shortDescription'] ?? '',
        'county' => $public['county'] ?? '', 'city' => $public['city'] ?? '',
        'categorySlugs' => $desired, 'experienceCategorySlugs' => $experience,
        'experienceDescription' => $public['experienceDescription'] ?? '',
        'subcategories' => array_values($children), 'workerStatus' => $public['workerStatus'] ?? '',
        'workCountries' => array_values($countries), 'workCounties' => array_values($counties), 'workTypes' => $types,
        'avatarUrl' => $public['imageUrl'] ?? '', 'href' => '/at/arbeitssuchende/' . rawurlencode($id),
        'publicContacts' => $contacts, 'publishedAt' => $public['publishedAt'] ?? $public['approvedAt'] ?? ''];
}

function atEmploymentPublicWorkers(array $catalog): array
{
    atEmploymentHost();
    $adminDir = dirname(__DIR__) . '/admin-data-at';
    $path = $adminDir . '/approved-workers.json';
    // No legacy migration, export repair, or account/profile write occurs on this read path.
    cpl_assert_profile_storage_protected($adminDir);
    if (!is_file($path) || is_link($path) || realpath(dirname($path)) !== $adminDir) {
        throw new RuntimeException('The protected approved AT worker source is unavailable.');
    }
    $slot = ProfileReadGuard::admit($adminDir);
    $lock = null;
    try {
        try { $lock = cpl_profile_lock($adminDir, LOCK_SH | LOCK_NB); }
        catch (Throwable $e) { throw new RuntimeException('PROFILE_READ_BUSY', 0, $e); }
        $rows = ProfileReadGuard::json($path, CPL_MAX_LIST_BYTES);
        if (!array_is_list($rows)) throw new RuntimeException('Invalid AT worker source.');
        $records = [];
        foreach ($rows as $row) {
            if (!is_array($row)) throw new RuntimeException('Invalid AT worker row.');
            $public = atEmploymentPublicWorker($row, $catalog);
            if ($public !== null) $records[] = $public;
        }
        return $records;
    } finally {
        if (is_resource($lock)) { flock($lock, LOCK_UN); fclose($lock); }
        if (is_resource($slot)) { flock($slot, LOCK_UN); fclose($slot); }
    }
}
