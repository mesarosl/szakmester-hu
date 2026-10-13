<?php
declare(strict_types=1);
require_once __DIR__ . '/public-member-fields.php';

const CPL_MAX_LIST_BYTES = 16777216;
require_once __DIR__.'/profile-read-guard.php';

function cpl_result(int $status, array $body): array
{
    return ['status' => $status, 'body' => $body];
}

function cpl_text_length(string $value): int
{
    if (function_exists('mb_strlen')) {
        return mb_strlen($value, 'UTF-8');
    }
    preg_match_all('/./us', $value, $characters);
    return count($characters[0] ?? str_split($value));
}

function cpl_safe_text($value, int $maxLength): ?string
{
    if (!is_string($value) || !preg_match('//u', $value)) {
        return null;
    }
    $value = html_entity_decode(strip_tags($value), ENT_QUOTES | ENT_HTML5, 'UTF-8');
    $value = preg_replace('/[\x00-\x08\x0B-\x0D\x0E-\x1F\x7F]/u', ' ', $value);
    if (!is_string($value)) {
        return null;
    }
    $value = trim(preg_replace('/\s+/u', ' ', $value) ?? '');
    if ($value === '' || cpl_text_length($value) > $maxLength
        || preg_match('/(?:[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}|https?:\/\/|www\.)/iu', $value)
        || preg_match('/(?<!\d)(?:\+?\d[\s().\/-]*){7,}(?!\d)/u', $value)
        || preg_match('/\b(?:straße|strasse|str\.|gasse|weg|platz|allee|utca|út|tér|köz|street|road|avenue|lane)\s+\d{1,5}\b/iu', $value)
        || preg_match('/(?<!\d)-?\d{1,2}\.\d{4,}\s*,\s*-?\d{1,3}\.\d{4,}(?!\d)/u', $value)) {
        return null;
    }
    return $value;
}

function cpl_public_id($value): ?string
{
    if (is_int($value) && $value > 0) {
        return (string)$value;
    }
    if (is_string($value) && preg_match('/^[1-9][0-9]{0,17}$/D', $value)) {
        return $value;
    }
    return null;
}

function cpl_profile_lock(string $adminDir, int $operation)
{
    $lockPath = rtrim($adminDir, DIRECTORY_SEPARATOR) . DIRECTORY_SEPARATOR . '.country-profiles.lock';
    $lock = @fopen($lockPath, 'c');
    if ($lock === false || !flock($lock, $operation)) {
        if (is_resource($lock)) {
            fclose($lock);
        }
        throw new RuntimeException('Protected country profile state could not be locked.');
    }
    @chmod($lockPath, 0640);
    return $lock;
}

function cpl_profile_paths(string $country, string $adminDir, string $dataDir, string $type): array
{
    $country = strtolower($country);
    if (!in_array($country, ['at', 'de', 'si', 'hr', 'rs', 'ba', 'me', 'mk'], true)
        || !in_array($type, ['masters', 'workers'], true)
        || basename(rtrim($adminDir, DIRECTORY_SEPARATOR)) !== 'admin-data-' . $country
        || basename(rtrim($dataDir, DIRECTORY_SEPARATOR)) !== 'data-' . $country
        || !is_dir($adminDir) || !is_dir($dataDir)) {
        throw new RuntimeException('Country profile storage paths are invalid.');
    }
    $protectedName = $type === 'masters' ? 'approved-masters.json' : 'approved-workers.json';
    $publicName = $type === 'masters' ? 'masters.json' : 'jobs.json';
    return [
        'country' => strtoupper($country),
        'protected' => rtrim($adminDir, DIRECTORY_SEPARATOR) . DIRECTORY_SEPARATOR . $protectedName,
        'public' => rtrim($dataDir, DIRECTORY_SEPARATOR) . DIRECTORY_SEPARATOR . $publicName,
        'counters' => rtrim($adminDir, DIRECTORY_SEPARATOR) . DIRECTORY_SEPARATOR . '.country-profile-id-counters.json',
    ];
}

function cpl_assert_profile_storage_protected(string $adminDir): void
{
    $protection = @file_get_contents(rtrim($adminDir, DIRECTORY_SEPARATOR) . DIRECTORY_SEPARATOR . '.htaccess');
    if (!is_string($protection) || !cpl_has_unscoped_deny_rule($protection)) {
        throw new RuntimeException('Protected country profile storage is not secured.');
    }
}

function cpl_profile_read_rows(string $path, bool $allowMissing = true): array
{
    if (!file_exists($path)) {
        if ($allowMissing) {
            return [];
        }
        throw new RuntimeException('Country profile data is unavailable.');
    }
    if (!is_file($path) || !is_readable($path)) {
        throw new RuntimeException('Country profile data is unavailable.');
    }
    ProfileReadGuard::budget((int)(@filesize($path)?:0));
    $contents = @file_get_contents($path);
    if (!is_string($contents) || strlen($contents) > CPL_MAX_LIST_BYTES) {
        throw new RuntimeException('Country profile data is unavailable.');
    }
    $rows = json_decode($contents, true);
    if (!is_array($rows) || ($rows !== [] && !array_is_list($rows))) {
        throw new RuntimeException('Country profile data is invalid.');
    }
    foreach ($rows as $row) {
        if (!is_array($row) || $row === [] || array_is_list($row)) {
            throw new RuntimeException('Country profile data is invalid.');
        }
    }
    return $rows;
}

function cpl_profile_fingerprint(string $path): ?string
{
    if (!file_exists($path)) {
        return null;
    }
    $contents = @file_get_contents($path);
    if (!is_string($contents)) {
        throw new RuntimeException('Country profile revision could not be checked.');
    }
    return hash('sha256', $contents);
}

function cpl_profile_read_counters(string $path): array
{
    if (!file_exists($path)) {
        return [];
    }
    $contents = @file_get_contents($path);
    $counters = is_string($contents) ? json_decode($contents, true) : null;
    if (!is_array($counters) || ($counters !== [] && array_is_list($counters))
        || array_diff(array_keys($counters), ['masters', 'workers']) !== []) {
        throw new RuntimeException('Country profile ID counters are invalid.');
    }
    foreach ($counters as $counter) {
        if (!is_int($counter) || $counter < 0 || $counter > 999999999999999999) {
            throw new RuntimeException('Country profile ID counters are invalid.');
        }
    }
    return $counters;
}

function cpl_assign_public_profile_ids(array $rows, int $highWaterMark = 0): array
{
    $used = [];
    $maximum = max(0, $highWaterMark);
    foreach ($rows as $row) {
        if (!is_array($row)) {
            continue;
        }
        $id = cpl_public_id($row['id'] ?? null);
        if ($id !== null) {
            $numericId = (int)$id;
            $used[$numericId] = true;
            $maximum = max($maximum, $numericId);
        }
    }
    $seen = [];
    foreach ($rows as $index => $row) {
        if (!is_array($row)) {
            throw new RuntimeException('Country profile data is invalid.');
        }
        $id = cpl_public_id($row['id'] ?? null);
        $numericId = $id === null ? null : (int)$id;
        if ($numericId === null || isset($seen[$numericId])) {
            do {
                $maximum++;
            } while (isset($used[$maximum]));
            $rows[$index]['id'] = $maximum;
            $used[$maximum] = true;
            $seen[$maximum] = true;
        } else {
            $rows[$index]['id'] = $numericId;
            $seen[$numericId] = true;
        }
    }
    return array_values($rows);
}

function cpl_sync_profile_id_high_water_locked(array $paths, string $type, array $rows): int
{
    $counters = cpl_profile_read_counters($paths['counters']);
    $highWater = $counters[$type] ?? 0;
    foreach ($rows as $row) {
        $id = is_array($row) ? cpl_public_id($row['id'] ?? null) : null;
        if ($id !== null) {
            $highWater = max($highWater, (int)$id);
        }
    }
    if (($counters[$type] ?? 0) !== $highWater) {
        $counters[$type] = $highWater;
        cpl_profile_atomic_json_write($paths['counters'], $counters, 0640);
    }
    return $highWater;
}

function cpl_next_public_profile_id(string $country, string $adminDir, string $dataDir, string $type): int
{
    $paths = cpl_profile_paths($country, $adminDir, $dataDir, $type);
    cpl_assert_profile_storage_protected($adminDir);
    $lock = cpl_profile_lock($adminDir, LOCK_EX);
    try {
        $rows = cpl_profile_read_rows($paths['protected']);
        $highWater = cpl_sync_profile_id_high_water_locked($paths, $type, $rows);
        if ($highWater >= 999999999999999999) {
            throw new RuntimeException('Country profile ID space is exhausted.');
        }
        $nextId = $highWater + 1;
        $counters = cpl_profile_read_counters($paths['counters']);
        $counters[$type] = $nextId;
        cpl_profile_atomic_json_write($paths['counters'], $counters, 0640);
        return $nextId;
    } finally {
        flock($lock, LOCK_UN);
        fclose($lock);
    }
}

function cpl_profile_atomic_json_write(string $path, array $rows, int $mode): void
{
    $json = json_encode($rows, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE);
    if (!is_string($json)) {
        throw new RuntimeException('Country profile data could not be encoded.');
    }
    $temporary = @tempnam(dirname($path), '.country-profiles-');
    if (!is_string($temporary)) {
        throw new RuntimeException('Country profile data could not be staged.');
    }
    $handle = @fopen($temporary, 'wb');
    if ($handle === false || !flock($handle, LOCK_EX)) {
        if (is_resource($handle)) {
            fclose($handle);
        }
        @unlink($temporary);
        throw new RuntimeException('Country profile data could not be locked.');
    }
    $offset = 0;
    $length = strlen($json);
    while ($offset < $length) {
        $written = fwrite($handle, substr($json, $offset));
        if (!is_int($written) || $written < 1) {
            flock($handle, LOCK_UN);
            fclose($handle);
            @unlink($temporary);
            throw new RuntimeException('Country profile data could not be written.');
        }
        $offset += $written;
    }
    $ok = fflush($handle);
    if (function_exists('fsync')) {
        $ok = fsync($handle) && $ok;
    }
    flock($handle, LOCK_UN);
    fclose($handle);
    if (!$ok || !@chmod($temporary, $mode) || !@rename($temporary, $path)) {
        @unlink($temporary);
        throw new RuntimeException('Country profile data could not be committed.');
    }
}

function cpl_recover_profile_public_projection_locked(array $paths, string $type, array $rows): void
{
    $publicRows = cpl_public_profile_export($rows, $type, $paths['country']);
    $contents = @file_get_contents($paths['public']);
    $current = is_string($contents) ? json_decode($contents, true) : null;
    if ($current !== $publicRows) {
        cpl_profile_atomic_json_write($paths['public'], $publicRows, 0644);
    }
}

function cpl_profile_maybe_fail_after_protected_write(string $type): void
{
    if (($GLOBALS['cpl_profile_test_fail_after_protected_write'] ?? null) === $type) {
        unset($GLOBALS['cpl_profile_test_fail_after_protected_write']);
        throw new RuntimeException('Injected country profile projection failure after protected write.');
    }
}

function cpl_write_admin_profiles_locked(array $paths, string $type, array $rows): array
{
    $counters = cpl_profile_read_counters($paths['counters']);
    $normalized = cpl_assign_public_profile_ids($rows, $counters[$type] ?? 0);
    foreach ($normalized as &$row) {
        $rowCountry = strtoupper((string)($row['countryCode'] ?? $paths['country']));
        if ($rowCountry !== $paths['country']) {
            throw new RuntimeException('Country profile data does not match its pinned market.');
        }
        $row['countryCode'] = $paths['country'];
    }
    unset($row);
    cpl_sync_profile_id_high_water_locked($paths, $type, $normalized);
    cpl_profile_atomic_json_write($paths['protected'], $normalized, 0640);
    cpl_profile_maybe_fail_after_protected_write($type);
    cpl_recover_profile_public_projection_locked($paths, $type, $normalized);
    return $normalized;
}

function cpl_read_admin_profiles(
    string $country,
    string $adminDir,
    string $dataDir,
    string $type,
    bool $allowLegacyMigration = true,
    bool $nonBlocking = false
): array
{
    $paths = cpl_profile_paths($country, $adminDir, $dataDir, $type);
    cpl_assert_profile_storage_protected($adminDir);
    try {
        $lock = cpl_profile_lock($adminDir, LOCK_EX | ($nonBlocking ? LOCK_NB : 0));
    } catch (Throwable $e) {
        if ($nonBlocking) throw new RuntimeException('PROFILE_READ_BUSY');
        throw $e;
    }
    try {
        if (file_exists($paths['protected'])) {
            $rows = cpl_profile_read_rows($paths['protected'], false);
            $counters = cpl_profile_read_counters($paths['counters']);
            $normalized = cpl_assign_public_profile_ids($rows, $counters[$type] ?? 0);
            foreach ($normalized as &$row) {
                $rowCountry = strtoupper((string)($row['countryCode'] ?? $paths['country']));
                if ($rowCountry !== $paths['country']) {
                    throw new RuntimeException('Country profile data does not match its pinned market.');
                }
                $row['countryCode'] = $paths['country'];
            }
            unset($row);
            if (json_encode($normalized) !== json_encode($rows)) {
                $rows = cpl_write_admin_profiles_locked($paths, $type, $normalized);
            } else {
                $rows = $normalized;
                cpl_sync_profile_id_high_water_locked($paths, $type, $rows);
                cpl_recover_profile_public_projection_locked($paths, $type, $rows);
            }
        } else {
            if (!$allowLegacyMigration) {
                throw new RuntimeException('Protected country profile data is unavailable.');
            }
            $legacyRows = cpl_profile_read_rows($paths['public']);
            if (!cpl_public_source_is_safe($legacyRows, $type)) {
                throw new RuntimeException('Legacy country profile data failed public-field validation.');
            }
            $rows = cpl_write_admin_profiles_locked($paths, $type, $legacyRows);
        }
        cpl_sync_profile_id_high_water_locked($paths, $type, $rows);
        $GLOBALS['cpl_profile_revisions'][$paths['protected']] = cpl_profile_fingerprint($paths['protected']);
        return $rows;
    } finally {
        flock($lock, LOCK_UN);
        fclose($lock);
    }
}

function cpl_save_admin_profiles(string $country, string $adminDir, string $dataDir, string $type, array $rows): array
{
    $paths = cpl_profile_paths($country, $adminDir, $dataDir, $type);
    cpl_assert_profile_storage_protected($adminDir);
    $lock = cpl_profile_lock($adminDir, LOCK_EX);
    try {
        $expected = $GLOBALS['cpl_profile_revisions'][$paths['protected']] ?? null;
        if ($expected !== null && !hash_equals($expected, (string)cpl_profile_fingerprint($paths['protected']))) {
            throw new RuntimeException('Country profiles changed in another admin request. Reload before retrying.', 409);
        }
        $normalized = cpl_write_admin_profiles_locked($paths, $type, $rows);
        $GLOBALS['cpl_profile_revisions'][$paths['protected']] = cpl_profile_fingerprint($paths['protected']);
        return $normalized;
    } finally {
        flock($lock, LOCK_UN);
        fclose($lock);
    }
}

function cpl_approved_and_not_rejected(array $row): bool
{
    $approved = ($row['approved'] ?? null) === true
        || ($row['isApproved'] ?? null) === true
        || (is_string($row['status'] ?? null) && strtolower(trim($row['status'])) === 'approved');
    $rejected = ($row['rejected'] ?? null) === true
        || ($row['rejected'] ?? null) === 1
        || (is_string($row['rejected'] ?? null) && in_array(strtolower(trim($row['rejected'])), ['1', 'true', 'yes'], true))
        || (is_string($row['status'] ?? null) && strtolower(trim($row['status'])) === 'rejected');
    return $approved && !$rejected;
}

function cpl_country_matches(array $row, string $country): bool
{
    if (!array_key_exists('countryCode', $row)) {
        return true;
    }
    return is_string($row['countryCode']) && strtoupper(trim($row['countryCode'])) === $country;
}

function cpl_has_unscoped_deny_rule(string $contents): bool
{
    $scopeDepth = 0;
    $rewriteEngineEnabled = false;
    foreach (preg_split('/\r\n|\r|\n/', $contents) ?: [] as $line) {
        $line = trim($line);
        if ($line === '' || str_starts_with($line, '#')) {
            continue;
        }
        if (str_starts_with($line, '<')) {
            if (preg_match('/^<\s*\//', $line)) {
                $scopeDepth = max(0, $scopeDepth - 1);
            } elseif (preg_match('/^<\s*[A-Za-z]/', $line)) {
                $scopeDepth++;
            }
            continue;
        }
        if ($scopeDepth === 0 && preg_match('/^Deny\s+from\s+all\s*(?:#.*)?$/i', $line)) {
            return true;
        }
        if ($scopeDepth === 0 && preg_match('/^RewriteEngine\s+On\s*(?:#.*)?$/i', $line)) {
            $rewriteEngineEnabled = true;
        }
        if ($scopeDepth === 0 && $rewriteEngineEnabled
            && preg_match('/^RewriteRule\s+\^\s+-\s+\[F,L\]\s*(?:#.*)?$/i', $line)) {
            return true;
        }
    }
    return false;
}

function cpl_safe_image_url($value): ?string
{
    if (!is_string($value) || $value === '' || preg_match('/[\x00-\x20\\\\]/', $value)) {
        return null;
    }
    $parts = parse_url($value);
    if (!is_array($parts) || isset($parts['user']) || isset($parts['pass'])
        || isset($parts['query']) || isset($parts['fragment'])) {
        return null;
    }
    $path = $parts['path'] ?? '';
    if (!is_string($path) || str_contains($path, '..')
        || !preg_match('/\.(?:avif|gif|jpe?g|png|webp)$/i', $path)) {
        return null;
    }
    if (isset($parts['scheme'])) {
        if (strtolower($parts['scheme']) !== 'https' || empty($parts['host'])
            || !preg_match('/^[A-Z0-9.-]+$/i', $parts['host'])
            || (isset($parts['port']) && (int)$parts['port'] !== 443)) {
            return null;
        }
        return $value;
    }
    if (isset($parts['host']) || !preg_match('#^/(?:uploads|images|storage)/[A-Za-z0-9._/-]+$#', $path)) {
        return null;
    }
    return $path;
}

function cpl_string_list($value, int $maxItems, int $maxLength): ?array
{
    if (!is_array($value) || ($value !== [] && !array_is_list($value)) || count($value) > $maxItems) {
        return null;
    }
    $result = [];
    foreach ($value as $item) {
        $safe = cpl_safe_text($item, $maxLength);
        if ($safe === null) {
            return null;
        }
        $result[] = $safe;
    }
    return $result;
}

function cpl_public_source_is_safe(array $rows, string $type): bool
{
    if (!in_array($type, ['masters', 'jobs', 'workers'], true)) {
        return false;
    }
    $allowedFields = [
        'id', 'slug', 'name', 'title', 'category', 'specialty', 'subcategory',
        'city', 'county', 'region', 'shortDescription', 'summary',
        'imageUrl', 'image', 'images', 'publicSkills', 'skills', 'publicFields',
        'workType', 'workerStatus', 'approved', 'isApproved', 'status',
        'rejected', 'countryCode', 'approvedAt', 'publishedAt',
        'categorySlugs', 'desiredCategorySlugs', 'experienceCategorySlugs', 'bio', 'experienceDescription',
    ];
    if ($type === 'workers') {
        $allowedFields[] = 'publicSearchConsent';
    }
    $seenIds = [];
    foreach ($rows as $row) {
        $profileId = is_array($row) ? cpl_public_id($row['id'] ?? null) : null;
        if (!is_array($row) || $row === [] || array_is_list($row)
            || array_diff(array_keys($row), $allowedFields) !== []
            || $profileId === null || isset($seenIds[$profileId])
            || !cpl_approved_and_not_rejected($row)) {
            return false;
        }
        $seenIds[$profileId] = true;
        if ($type === 'workers' && ($row['publicSearchConsent'] ?? null) !== true) {
            return false;
        }
        $title = $row['title'] ?? $row['name'] ?? null;
        if (cpl_safe_text($title, 120) === null) {
            return false;
        }
        foreach ([
            'category' => 120, 'specialty' => 120, 'subcategory' => 100,
            'city' => 100, 'county' => 100, 'region' => 100,
            'shortDescription' => 300, 'summary' => 300,
        ] as $field => $maxLength) {
            if (array_key_exists($field, $row) && $row[$field] !== null
                && cpl_safe_text($row[$field], $maxLength) === null) {
                return false;
            }
            if (in_array($field, ['city', 'county', 'region'], true)
                && is_string($row[$field] ?? null) && preg_match('/\d/u', $row[$field])) {
                return false;
            }
        }
        foreach (['approved', 'isApproved', 'rejected'] as $field) {
            if (array_key_exists($field, $row) && !is_bool($row[$field])) {
                return false;
            }
        }
        if (array_key_exists('status', $row) && !is_string($row['status'])) {
            return false;
        }
        if (isset($row['status']) && strtolower(trim($row['status'])) !== 'approved') {
            return false;
        }
        if (array_key_exists('countryCode', $row) && !is_string($row['countryCode'])) {
            return false;
        }
        if (($row['rejected'] ?? false) !== false) {
            return false;
        }
        foreach (['imageUrl', 'image'] as $field) {
            if (array_key_exists($field, $row) && $row[$field] !== null
                && cpl_safe_image_url($row[$field]) === null) {
                return false;
            }
        }
        if (array_key_exists('images', $row)) {
            if (!is_array($row['images']) || ($row['images'] !== [] && !array_is_list($row['images']))) {
                return false;
            }
            foreach ($row['images'] as $image) {
                if (cpl_safe_image_url($image) === null) {
                    return false;
                }
            }
        }
        if (array_key_exists('publicSkills', $row)
            && cpl_string_list($row['publicSkills'], 20, 80) === null) {
            return false;
        }
        if (array_key_exists('skills', $row)
            && cpl_string_list($row['skills'], 20, 80) === null) {
            return false;
        }
        $publicFields = $row['publicFields'] ?? [];
        if (!is_array($publicFields) || ($publicFields !== [] && !array_is_list($publicFields))) {
            return false;
        }
        foreach ($publicFields as $publicField) {
            if (!is_string($publicField) || !in_array($publicField, ['skills', 'workType', 'workerStatus'], true)) {
                return false;
            }
        }
        if (array_key_exists('skills', $row) && !in_array('skills', $publicFields, true)) {
            return false;
        }
        if (array_key_exists('workType', $row) && !in_array('workType', $publicFields, true)) {
            return false;
        }
        if (array_key_exists('workerStatus', $row) && !in_array('workerStatus', $publicFields, true)) {
            return false;
        }
    }
    return true;
}

function cpl_read_profile_source(string $path, string $adminDir): ?string
{
    try {
        $lock = cpl_profile_lock($adminDir, LOCK_SH);
    } catch (Throwable $e) {
        return null;
    }
    try {
        $handle = @fopen($path, 'rb');
        if ($handle === false || !flock($handle, LOCK_SH)) {
            if (is_resource($handle)) {
                fclose($handle);
            }
            return null;
        }
        $contents = stream_get_contents($handle, CPL_MAX_LIST_BYTES + 1);
        flock($handle, LOCK_UN);
        fclose($handle);
        return is_string($contents) && strlen($contents) <= CPL_MAX_LIST_BYTES ? $contents : null;
    } finally {
        flock($lock, LOCK_UN);
        fclose($lock);
    }
}

function cpl_public_profile_export(array $rows, string $type, string $country): array
{
    $country = strtoupper($country);
    if (!in_array($type, ['masters', 'workers'], true)
        || !in_array($country, ['AT', 'DE', 'SI', 'HR', 'RS', 'BA', 'ME', 'MK', 'RO', 'PL', 'NL'], true)) {
        throw new RuntimeException('Country profile export type is invalid.');
    }
    $export = [];
    foreach ($rows as $row) {
        if (!is_array($row) || !cpl_approved_and_not_rejected($row)
            || !cpl_country_matches($row, $country)
            || ($type === 'workers' && ($row['publicSearchConsent'] ?? null) !== true)) {
            continue;
        }
        $projected = cpl_project_listing($row, $type);
        if (!is_array($projected) || cpl_public_id($projected['id'] ?? null) === null) {
            continue;
        }
        $item = [
            'id' => cpl_public_id($projected['id']),
            'name' => $projected['title'],
            'title' => $projected['title'],
            'approved' => true,
            'countryCode' => $country,
        ];
        foreach (['slug', 'category', 'subcategory', 'city', 'county', 'shortDescription', 'imageUrl', 'approvedAt', 'publishedAt',
            'categorySlugs', 'desiredCategorySlugs', 'experienceCategorySlugs', 'bio', 'experienceDescription'] as $field) {
            if (isset($projected[$field])) {
                $item[$field] = $projected[$field];
            }
        }
        if ($type === 'workers') {
            $item['publicSearchConsent'] = true;
            $publicFields = [];
            foreach (['skills', 'workType', 'workerStatus', 'bio', 'experienceDescription'] as $field) {
                if (array_key_exists($field, $projected)) {
                    $item[$field] = $projected[$field];
                    $publicFields[] = $field;
                }
            }
            if ($publicFields !== []) {
                $item['publicFields'] = $publicFields;
            }
        }
        if (isset($projected['imageUrl'])) {
            $item['image'] = $projected['imageUrl'];
        }
        $export[] = $item;
    }
    if (!cpl_public_source_is_safe($export, $type)) {
        throw new RuntimeException('Country profile export did not pass its public-field safety checks.');
    }
    return $export;
}

function cpl_project_listing(array $row, string $type): ?array
{
    if (!cpl_approved_and_not_rejected($row)) {
        return null;
    }
    if ($type === 'workers' && ($row['publicSearchConsent'] ?? null) !== true) {
        return null;
    }

    $id = cpl_public_id($row['id'] ?? null);
    if ($id === null) {
        return null;
    }
    $titleSource = $type === 'workers'
        ? ($row['displayName'] ?? $row['name'] ?? $row['title'] ?? null)
        : ($row['title'] ?? $row['name'] ?? null);
    $title = cpl_safe_text($titleSource, 120);
    if ($title === null) {
        return null;
    }

    $item = ['id' => $id, 'title' => $title];
    $slug = cpl_safe_text($row['slug'] ?? null, 100);
    if ($slug !== null && preg_match('/^[a-z0-9][a-z0-9-]{0,99}$/D', $slug)) {
        $item['slug'] = $slug;
    }

    foreach ([
        'category' => ['category', 'specialty'],
        'subcategory' => ['subcategory'],
        'city' => ['city'],
        'county' => ['county', 'region'],
    ] as $outputKey => $sources) {
        foreach ($sources as $sourceKey) {
            $safe = cpl_safe_text($row[$sourceKey] ?? null, $outputKey === 'category' ? 120 : 100);
            if (in_array($outputKey, ['city', 'county'], true) && is_string($safe) && preg_match('/\d/u', $safe)) {
                $safe = null;
            }
            if ($safe !== null) {
                $item[$outputKey] = $safe;
                break;
            }
        }
    }

    $summarySource = $row['shortDescription'] ?? $row['summary'] ?? null;
    $summary = cpl_safe_text($summarySource, 300);
    if ($summary !== null) {
        $item['shortDescription'] = $summary;
    }

    $imageSource = $row['imageUrl'] ?? $row['image'] ?? null;
    if ($imageSource === null && is_array($row['images'] ?? null)) {
        $imageSource = $row['images'][0] ?? null;
    }
    $imageUrl = cpl_safe_image_url($imageSource);
    if ($imageUrl !== null) {
        $item['imageUrl'] = $imageUrl;
    }

    $publicFields = $row['publicFields'] ?? [];
    if (!is_array($publicFields) || ($publicFields !== [] && !array_is_list($publicFields))) {
        $publicFields = [];
    }
    $skillsSource = $row['publicSkills'] ?? (
        in_array('skills', $publicFields, true) ? ($row['skills'] ?? null) : null
    );
    if ($skillsSource !== null) {
        $skills = cpl_string_list($skillsSource, 20, 80);
        if ($skills !== null) {
            $item['skills'] = $skills;
        }
    }
    if (in_array('workType', $publicFields, true) && is_string($row['workType'] ?? null)
        && in_array($row['workType'], ['full', 'part', 'occasional', 'side'], true)) {
        $item['workType'] = $row['workType'];
    }
    if (in_array('workerStatus', $publicFields, true)
        && is_string($row['workerStatus'] ?? null)
        && in_array($row['workerStatus'], ['other', 'student', 'retired'], true)) {
        $item['workerStatus'] = $row['workerStatus'];
    }
    return array_merge($item, pmp_member_fields($row, $type));
}

function cpl_public_listings_response(
    string $country,
    string $method,
    array $query,
    ?string $publicRoot = null,
    bool $useProjectionCache = true
): array {
    $country = strtoupper($country);
    if (!in_array($country, ['AT', 'DE', 'SI', 'HR', 'RS', 'BA', 'ME', 'MK', 'RO', 'PL', 'NL'], true)) {
        return cpl_result(503, ['error' => 'Public listings are temporarily unavailable.']);
    }
    if ($method !== 'GET') {
        return cpl_result(405, ['error' => 'Method not allowed.']);
    }
    $type = $query['type'] ?? null;
    if (!is_string($type) || !in_array($type, ['masters', 'jobs', 'workers'], true)) {
        return cpl_result(400, ['error' => 'Invalid listing type.']);
    }
    $id = null;
    if (array_key_exists('id', $query)) {
        if (!is_string($query['id']) || !preg_match('/^[1-9][0-9]{0,17}$/D', $query['id'])) {
            return cpl_result(400, ['error' => 'Invalid listing id.']);
        }
        $id = $query['id'];
    }

    $protectedFiles = [
        'masters' => 'approved-masters.json',
        'jobs' => 'approved-jobs.json',
        'workers' => 'approved-workers.json',
    ];
    $publicFiles = [
        'masters' => 'masters.json',
        'jobs' => 'jobs-munkaborze.json',
        'workers' => 'jobs.json',
    ];
    $publicRoot = $publicRoot ?? dirname(__DIR__);
    $countrySuffix = strtolower($country);
    $adminDir = rtrim($publicRoot, DIRECTORY_SEPARATOR) . DIRECTORY_SEPARATOR . 'admin-data-' . $countrySuffix;
    $protectedPath = $adminDir . DIRECTORY_SEPARATOR . $protectedFiles[$type];
    $usingProtectedSource = file_exists($protectedPath);
    if ($useProjectionCache && $usingProtectedSource && in_array($type,['masters','workers'],true)) {
        $protection=@file_get_contents($adminDir.'/.htaccess');
        if (is_string($protection) && cpl_has_unscoped_deny_rule($protection)) {
            $slot=null; $originalFailure=null;
            try {
                $slot=ProfileReadGuard::admit($adminDir);
                $dataDir=rtrim($publicRoot,DIRECTORY_SEPARATOR).'/data-'.$countrySuffix;
                $paths=cpl_profile_paths($countrySuffix,$adminDir,$dataDir,$type);
                $result=ProfileReadGuard::projection(
                    $adminDir,'country-profile:'.$country.':'.$type,
                    [$paths['protected'],$paths['public'],$paths['counters'],$adminDir.'/.htaccess',__FILE__],
                    $adminDir.'/.country-profiles.lock',
                    static function()use($country,$type,$publicRoot,&$originalFailure):array {
                        $response=cpl_public_listings_response($country,'GET',['type'=>$type],$publicRoot,false);
                        if ($response['status']!==200) { $originalFailure=$response; throw new RuntimeException('PROFILE_READ_BUSY'); }
                        return $response;
                    },true,4*1024*1024
                );
                if (($result['status']??null)!==200) throw new RuntimeException('PROFILE_READ_BUSY');
                if ($id!==null) {
                    $result['body']['items']=array_values(array_filter($result['body']['items'],
                        static fn($item)=>($item['id']??null)===$id));
                    $result['body']['total']=count($result['body']['items']);
                }
                return $result;
            } catch (Throwable $e) {
                return $originalFailure??cpl_result(429,ProfileReadGuard::busy($country));
            } finally {
                if (is_resource($slot)) { flock($slot,LOCK_UN); fclose($slot); }
            }
        }
    }
    if ($usingProtectedSource) {
        $protectionFile = $adminDir . DIRECTORY_SEPARATOR . '.htaccess';
        $protection = @file_get_contents($protectionFile);
        if (!is_string($protection) || !cpl_has_unscoped_deny_rule($protection)) {
            return cpl_result(503, ['error' => 'Public listings are temporarily unavailable.']);
        }
        $path = $protectedPath;
    } else {
        $path = rtrim($publicRoot, DIRECTORY_SEPARATOR) . DIRECTORY_SEPARATOR
            . 'data-' . $countrySuffix . DIRECTORY_SEPARATOR . $publicFiles[$type];
    }
    if ($type === 'jobs' && $usingProtectedSource) {
        require_once __DIR__ . '/country-job-publication.php';
        if (!function_exists('country_job_read_approved_jobs')) {
            return cpl_result(503, ['error' => 'Public listings are temporarily unavailable.']);
        }
        try {
            $rows = country_job_read_approved_jobs($countrySuffix, $adminDir);
        } catch (Throwable $e) {
            return cpl_result(503, ['error' => 'Public listings are temporarily unavailable.']);
        }
        $contents = null;
    } elseif ($usingProtectedSource && in_array($type, ['masters', 'workers'], true)) {
            try {
                $dataDir = rtrim($publicRoot, DIRECTORY_SEPARATOR) . DIRECTORY_SEPARATOR
                    . 'data-' . $countrySuffix;
                $rows = cpl_read_admin_profiles($countrySuffix, $adminDir, $dataDir, $type, false, true);
                $contents = json_encode($rows, JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE);
            } catch (Throwable $e) {
                if ($e->getMessage()==='PROFILE_READ_BUSY') return cpl_result(429,ProfileReadGuard::busy($country));
                return cpl_result(503, ['error' => 'Public listings are temporarily unavailable.']);
            }
    } else {
        $handle = @fopen($path, 'rb');
        if ($handle === false || !flock($handle, LOCK_SH | LOCK_NB)) {
            if (is_resource($handle)) {
                fclose($handle);
            }
            return cpl_result(503, ['error' => 'Public listings are temporarily unavailable.']);
        }
        try {
            ProfileReadGuard::budget((int)(fstat($handle)['size']??0));
            $contents = stream_get_contents($handle, CPL_MAX_LIST_BYTES + 1);
        } finally { flock($handle,LOCK_UN); fclose($handle); }
        $rows = is_string($contents) ? json_decode($contents, true) : null;
    }
    if (!is_string($contents) || strlen($contents) > CPL_MAX_LIST_BYTES) {
        if (!($type === 'jobs' && $usingProtectedSource && is_array($rows))) {
            return cpl_result(503, ['error' => 'Public listings are temporarily unavailable.']);
        }
    }
    if (!is_array($rows) || ($rows !== [] && !array_is_list($rows))) {
        return cpl_result(503, ['error' => 'Public listings are temporarily unavailable.']);
    }
    if (!$usingProtectedSource && !cpl_public_source_is_safe($rows, $type)) {
        return cpl_result(503, ['error' => 'Public listings are temporarily unavailable.']);
    }

    $items = [];
    foreach ($rows as $row) {
        if (!is_array($row) || $row === [] || array_is_list($row)) {
            return cpl_result(503, ['error' => 'Public listings are temporarily unavailable.']);
        }
        if (!cpl_country_matches($row, $country)) {
            continue;
        }
        $item = cpl_project_listing($row, $type);
        if ($item === null || ($id !== null && ($item['id'] ?? null) !== $id)) {
            continue;
        }
        $items[] = $item;
    }

    return cpl_result(200, [
        'country' => $country,
        'type' => $type,
        'items' => $items,
        'total' => count($items),
        'submissionsPaused' => true,
    ]);
}

function cpl_run_country_public_listings(string $country): void
{
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');
    header('X-Content-Type-Options: nosniff');
    header('Referrer-Policy: no-referrer');
    try {
    $result = cpl_public_listings_response(
        $country,
        (string)($_SERVER['REQUEST_METHOD'] ?? ''),
        $_GET
    );
    } catch (Throwable $e) { $result=cpl_result(429,ProfileReadGuard::busy(strtoupper($country))); }
    if ($result['status']===429) header('Retry-After: 2');
    if ($result['status'] === 405) {
        header('Allow: GET');
    }
    http_response_code($result['status']);
    echo json_encode($result['body'], JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE);
}