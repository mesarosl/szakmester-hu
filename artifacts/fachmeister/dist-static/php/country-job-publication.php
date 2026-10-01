<?php
declare(strict_types=1);

require_once __DIR__ . '/country-public-listings.php';

if (!class_exists('CountryJobConflictException', false)) {
    class CountryJobConflictException extends RuntimeException
    {
        public function __construct(string $message = 'Country job data changed in another request; reload before saving.')
        {
            parent::__construct($message, 409);
        }
    }
}

function country_job_public_export(array $jobs, string $country): array
{
    $country = strtoupper($country);
    $export = [];
    $seenIds = [];
    foreach ($jobs as $job) {
        if (!is_array($job) || !cpl_approved_and_not_rejected($job) || !cpl_country_matches($job, $country)) {
            continue;
        }
        $id = cpl_public_id($job['id'] ?? null);
        $title = cpl_safe_text($job['title'] ?? null, 120);
        if ($id === null || $title === null || isset($seenIds[$id])) {
            continue;
        }
        $seenIds[$id] = true;
        $item = [
            'id' => $id,
            'title' => $title,
            'approved' => true,
            'countryCode' => $country,
        ];
        $slug = cpl_safe_text($job['slug'] ?? null, 100);
        if ($slug !== null && preg_match('/^[a-z0-9][a-z0-9-]{0,99}$/D', $slug)) {
            $item['slug'] = $slug;
        }
        foreach ([
            'category' => ['category', 'specialty', 'parentCategory'],
            'specialty' => ['specialty', 'category'],
            'subcategory' => ['subcategory'],
            'city' => ['city'],
            'county' => ['county', 'region'],
        ] as $field => $sources) {
            foreach ($sources as $source) {
                $safe = cpl_safe_text($job[$source] ?? null, 120);
                if (in_array($field, ['city', 'county'], true) && is_string($safe) && preg_match('/\d/u', $safe)) {
                    $safe = null;
                }
                if ($safe !== null) {
                    $item[$field] = $safe;
                    break;
                }
            }
        }
        $summarySource = $job['shortDescription'] ?? $job['summary'] ?? null;
        $summary = cpl_safe_text($summarySource, 300);
        if ($summary !== null) {
            $item['shortDescription'] = $summary;
        }
        $imageSource = $job['imageUrl'] ?? $job['image'] ?? null;
        if ($imageSource === null && is_array($job['images'] ?? null)) {
            $imageSource = $job['images'][0] ?? null;
        }
        $imageUrl = cpl_safe_image_url($imageSource);
        if (is_string($imageUrl) && str_starts_with($imageUrl, '/')) {
            $item['imageUrl'] = $imageUrl;
        }
        $export[] = $item;
    }
    return $export;
}

function country_job_assert_protected_dir(string $adminDir): void
{
    $protection = @file_get_contents(rtrim($adminDir, DIRECTORY_SEPARATOR) . DIRECTORY_SEPARATOR . '.htaccess');
    if (!is_string($protection)) {
        throw new RuntimeException('Protected country job storage is not secured.');
    }
    $directives = [];
    foreach (preg_split('/\r\n|\r|\n/', $protection) ?: [] as $line) {
        $line = trim($line);
        if ($line === '' || str_starts_with($line, '#')) {
            continue;
        }
        $directives[] = $line;
    }
    if ($directives !== ['RewriteEngine On', 'RewriteRule ^ - [F,L]']) {
        throw new RuntimeException('Protected country job storage is not secured.');
    }
}

function country_job_normalize_storage(string $country, string $adminDir): array
{
    $country = strtolower($country);
    if (!in_array($country, ['at', 'de', 'si', 'hr', 'rs', 'ba', 'me', 'mk'], true)
        || basename(rtrim($adminDir, DIRECTORY_SEPARATOR)) !== 'admin-data-' . $country
        || !is_dir($adminDir)) {
        throw new RuntimeException('Country job storage path is invalid.');
    }
    return [$country, rtrim($adminDir, DIRECTORY_SEPARATOR)];
}

function country_job_validate_rows($rows, string $errorMessage): array
{
    if (!is_array($rows) || ($rows !== [] && !array_is_list($rows))) {
        throw new RuntimeException($errorMessage);
    }
    foreach ($rows as $row) {
        if (!is_array($row) || $row === [] || array_is_list($row)) {
            throw new RuntimeException($errorMessage);
        }
    }
    return array_values($rows);
}

function country_job_read_legacy_projection(string $path, string $errorMessage): array
{
    if (!file_exists($path)) {
        return [];
    }
    if (!is_file($path) || !is_readable($path)) {
        throw new RuntimeException($errorMessage);
    }
    $contents = @file_get_contents($path);
    $rows = is_string($contents) ? json_decode($contents, true) : null;
    return country_job_validate_rows($rows, $errorMessage);
}

function country_job_protection_lock(string $adminDir)
{
    country_job_assert_protected_dir($adminDir);
    $lockPath = $adminDir . DIRECTORY_SEPARATOR . '.country-jobs.lock';
    $lock = @fopen($lockPath, 'c');
    if ($lock === false || !flock($lock, LOCK_EX)) {
        if (is_resource($lock)) {
            fclose($lock);
        }
        throw new RuntimeException('Protected country job data could not be locked.');
    }
    @chmod($lockPath, 0640);
    return $lock;
}

function country_job_state_file(string $adminDir): string
{
    return $adminDir . DIRECTORY_SEPARATOR . 'country-job-state.json';
}

function country_job_public_id_counter_file(string $adminDir): string
{
    return $adminDir . DIRECTORY_SEPARATOR . 'country-job-public-id-counter.json';
}

function country_job_max_public_id(array $jobs): int
{
    $maximum = 0;
    foreach ($jobs as $job) {
        if (!is_array($job)) {
            continue;
        }
        $value = $job['id'] ?? null;
        if (is_int($value) && $value > $maximum) {
            $maximum = $value;
        } elseif (is_string($value) && preg_match('/^[0-9]{1,18}$/D', $value)) {
            $parsed = (int)$value;
            if ($parsed > $maximum) {
                $maximum = $parsed;
            }
        }
    }
    return $maximum;
}

function country_job_read_public_id_high_water_locked(string $adminDir): int
{
    $path = country_job_public_id_counter_file($adminDir);
    if (!file_exists($path)) {
        return 0;
    }
    if (!is_file($path) || !is_readable($path)) {
        throw new RuntimeException('Protected country public-ID counter is unavailable.');
    }
    $contents = @file_get_contents($path);
    $counter = is_string($contents) ? json_decode($contents, true) : null;
    if (!is_array($counter)
        || count($counter) !== 1
        || !array_key_exists('highWaterMark', $counter)
        || !is_int($counter['highWaterMark'])
        || $counter['highWaterMark'] < 0) {
        throw new RuntimeException('Protected country public-ID counter is invalid.');
    }
    return $counter['highWaterMark'];
}

function country_job_write_public_id_high_water_locked(string $adminDir, int $highWaterMark): void
{
    country_job_atomic_json_write(
        country_job_public_id_counter_file($adminDir),
        ['highWaterMark' => $highWaterMark],
        0640
    );
}

function country_job_ensure_public_id_high_water_locked(string $adminDir, array $jobs): int
{
    $stored = country_job_read_public_id_high_water_locked($adminDir);
    $observed = country_job_max_public_id($jobs);
    if ($observed > $stored) {
        country_job_write_public_id_high_water_locked($adminDir, $observed);
        return $observed;
    }
    return $stored;
}

function country_job_pending_id_counter_file(string $adminDir): string
{
    return $adminDir . DIRECTORY_SEPARATOR . 'country-job-pending-id-counter.json';
}

function country_job_read_pending_id_high_water_locked(string $adminDir): int
{
    $path = country_job_pending_id_counter_file($adminDir);
    if (!file_exists($path)) {
        return 0;
    }
    if (!is_file($path) || !is_readable($path)) {
        throw new RuntimeException('Protected country pending-ID counter is unavailable.');
    }
    $contents = @file_get_contents($path);
    $counter = is_string($contents) ? json_decode($contents, true) : null;
    if (!is_array($counter)
        || count($counter) !== 1
        || !array_key_exists('highWaterMark', $counter)
        || !is_int($counter['highWaterMark'])
        || $counter['highWaterMark'] < 0) {
        throw new RuntimeException('Protected country pending-ID counter is invalid.');
    }
    return $counter['highWaterMark'];
}

function country_job_write_pending_id_high_water_locked(string $adminDir, int $highWaterMark): void
{
    country_job_atomic_json_write(
        country_job_pending_id_counter_file($adminDir),
        ['highWaterMark' => $highWaterMark],
        0640
    );
}

function country_job_pending_id_floor(array $state): int
{
    $maximum = max(
        country_job_max_public_id($state['jobs']),
        country_job_max_public_id($state['pending'])
    );
    foreach (array_merge($state['jobs'], $state['pending']) as $row) {
        $submissionId = $row['submissionId'] ?? null;
        if (is_int($submissionId) && $submissionId > $maximum) {
            $maximum = $submissionId;
        } elseif (is_string($submissionId) && preg_match('/^[1-9][0-9]{0,17}$/D', $submissionId)) {
            $maximum = max($maximum, (int)$submissionId);
        }
    }
    return $maximum;
}

function country_job_ensure_pending_id_high_water_locked(string $adminDir, array $state): int
{
    $path = country_job_pending_id_counter_file($adminDir);
    $stored = country_job_read_pending_id_high_water_locked($adminDir);
    $observed = country_job_pending_id_floor($state);
    if (!file_exists($path) || $observed > $stored) {
        country_job_write_pending_id_high_water_locked($adminDir, max($stored, $observed));
        return max($stored, $observed);
    }
    return $stored;
}

function country_job_allocate_public_id(string $country, string $adminDir): int
{
    [$country, $adminDir] = country_job_normalize_storage($country, $adminDir);
    $lock = country_job_protection_lock($adminDir);
    try {
        $state = country_job_load_state_locked($country, $adminDir);
        $highWaterMark = country_job_ensure_public_id_high_water_locked($adminDir, $state['jobs']);
        if ($highWaterMark === PHP_INT_MAX) {
            throw new RuntimeException('No additional country public job IDs are available.');
        }
        $nextId = $highWaterMark + 1;
        country_job_write_public_id_high_water_locked($adminDir, $nextId);
        return $nextId;
    } finally {
        flock($lock, LOCK_UN);
        fclose($lock);
    }
}

function country_job_projection_is_current(string $path, array $rows): bool
{
    if (!is_file($path) || !is_readable($path)) {
        return false;
    }
    $contents = @file_get_contents($path);
    if (!is_string($contents)) {
        return false;
    }
    $current = json_decode($contents, true);
    return is_array($current) && $current === array_values($rows);
}

function country_job_maybe_fail_after_projection(string $name): void
{
    if (($GLOBALS['country_job_test_fail_after_projection'] ?? null) === $name) {
        unset($GLOBALS['country_job_test_fail_after_projection']);
        throw new RuntimeException('Injected country job projection failure after ' . $name . '.');
    }
}

function country_job_recover_projections_locked(string $country, string $adminDir, array $state): void
{
    $jobs = $state['jobs'];
    $pendingJobs = $state['pending'];
    $approvedJobs = array_values(array_filter($jobs, 'cpl_approved_and_not_rejected'));
    $projections = [
        'moderated-jobs.json' => [$jobs, 0640],
        'approved-jobs.json' => [$approvedJobs, 0640],
        'pending-jobs.json' => [$pendingJobs, 0640],
    ];
    $dataDir = dirname($adminDir) . DIRECTORY_SEPARATOR . 'data-' . $country;
    if (is_dir($dataDir)) {
        $projections['jobs-munkaborze.json'] = [
            country_job_public_export($approvedJobs, strtoupper($country)),
            0644,
        ];
    }
    foreach ($projections as $name => [$rows, $mode]) {
        $directory = $name === 'jobs-munkaborze.json' ? $dataDir : $adminDir;
        $path = $directory . DIRECTORY_SEPARATOR . $name;
        if (!country_job_projection_is_current($path, $rows)) {
            country_job_atomic_json_write($path, $rows, $mode);
            country_job_maybe_fail_after_projection($name);
        }
    }
}

function country_job_load_state_locked(string $country, string $adminDir): array
{
    $statePath = country_job_state_file($adminDir);
    if (file_exists($statePath)) {
        if (!is_file($statePath) || !is_readable($statePath)) {
            throw new RuntimeException('Protected country job state is unavailable.');
        }
        $contents = @file_get_contents($statePath);
        $state = is_string($contents) ? json_decode($contents, true) : null;
        if (!is_array($state)
            || count($state) !== 3
            || !array_key_exists('revision', $state)
            || !is_int($state['revision'])
            || $state['revision'] < 0
            || !array_key_exists('jobs', $state)
            || !array_key_exists('pending', $state)) {
            throw new RuntimeException('Protected country job state is invalid.');
        }
        $state = [
            'revision' => $state['revision'],
            'jobs' => country_job_validate_rows($state['jobs'], 'Protected country job state is invalid.'),
            'pending' => country_job_validate_rows($state['pending'], 'Protected country job state is invalid.'),
        ];
    } else {
        $jobsPath = $adminDir . DIRECTORY_SEPARATOR . 'moderated-jobs.json';
        if (file_exists($jobsPath)) {
            $jobs = country_job_read_legacy_projection($jobsPath, 'Protected country job data is invalid.');
        } else {
            $jobs = country_job_read_legacy_projection(
                $adminDir . DIRECTORY_SEPARATOR . 'approved-jobs.json',
                'Protected country job data is invalid.'
            );
        }
        $pendingJobs = country_job_read_legacy_projection(
            $adminDir . DIRECTORY_SEPARATOR . 'pending-jobs.json',
            'Protected pending country job data is invalid.'
        );
        $state = ['revision' => 0, 'jobs' => $jobs, 'pending' => $pendingJobs];
        country_job_atomic_json_write($statePath, $state, 0640);
    }
    country_job_ensure_public_id_high_water_locked($adminDir, $state['jobs']);
    country_job_ensure_pending_id_high_water_locked($adminDir, $state);
    country_job_recover_projections_locked($country, $adminDir, $state);
    return $state;
}

function country_job_request_snapshot(string $country, string $adminDir): array
{
    [$country, $adminDir] = country_job_normalize_storage($country, $adminDir);
    $key = $adminDir;
    if (isset($GLOBALS['country_job_request_snapshots'][$key])) {
        return $GLOBALS['country_job_request_snapshots'][$key];
    }
    $lock = country_job_protection_lock($adminDir);
    try {
        $state = country_job_load_state_locked($country, $adminDir);
    } finally {
        flock($lock, LOCK_UN);
        fclose($lock);
    }
    $GLOBALS['country_job_request_snapshots'][$key] = $state;
    return $state;
}

function country_job_read_admin_jobs(string $country, string $adminDir): array
{
    return country_job_request_snapshot($country, $adminDir)['jobs'];
}

function country_job_read_pending_jobs(string $country, string $adminDir): array
{
    return country_job_request_snapshot($country, $adminDir)['pending'];
}

function country_job_read_approved_jobs(string $country, string $adminDir): array
{
    $state = country_job_request_snapshot($country, $adminDir);
    return array_values(array_filter($state['jobs'], 'cpl_approved_and_not_rejected'));
}

function country_job_atomic_json_write(string $path, array $rows, int $mode): void
{
    $directory = dirname($path);
    $json = json_encode($rows, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE);
    if (!is_string($json)) {
        throw new RuntimeException('Country job data could not be encoded.');
    }
    $temporary = @tempnam($directory, '.country-jobs-');
    if (!is_string($temporary)) {
        throw new RuntimeException('Country job data could not be staged.');
    }
    $handle = @fopen($temporary, 'wb');
    if ($handle === false || !flock($handle, LOCK_EX)) {
        if (is_resource($handle)) {
            fclose($handle);
        }
        @unlink($temporary);
        throw new RuntimeException('Country job data could not be locked.');
    }
    $offset = 0;
    $length = strlen($json);
    while ($offset < $length) {
        $written = fwrite($handle, substr($json, $offset));
        if (!is_int($written) || $written < 1) {
            flock($handle, LOCK_UN);
            fclose($handle);
            @unlink($temporary);
            throw new RuntimeException('Country job data could not be written.');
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
        throw new RuntimeException('Country job data could not be committed.');
    }
}

function country_job_write_publication(string $country, string $adminDir, string $dataDir, array $jobs): void
{
    country_job_write_publication_with_pending($country, $adminDir, $dataDir, $jobs, null);
}

function country_job_write_publication_with_pending(
    string $country,
    string $adminDir,
    string $dataDir,
    array $jobs,
    ?array $pendingJobs
): void
{
    [$country, $adminDir] = country_job_normalize_storage($country, $adminDir);
    $expectedDataDir = dirname($adminDir) . DIRECTORY_SEPARATOR . 'data-' . $country;
    if (rtrim($dataDir, DIRECTORY_SEPARATOR) !== $expectedDataDir
        || !is_dir($dataDir)) {
        throw new RuntimeException('Country job storage paths are invalid.');
    }
    foreach ($jobs as $job) {
        if (!is_array($job) || $job === [] || array_is_list($job)) {
            throw new RuntimeException('Country job data is invalid.');
        }
    }
    if ($pendingJobs !== null) {
        foreach ($pendingJobs as $job) {
            if (!is_array($job) || $job === [] || array_is_list($job)) {
                throw new RuntimeException('Protected pending country job data is invalid.');
            }
        }
    }

    $dataDir = rtrim($dataDir, DIRECTORY_SEPARATOR);
    $snapshot = $GLOBALS['country_job_request_snapshots'][$adminDir] ?? null;
    if (!is_array($snapshot) || !isset($snapshot['revision']) || !is_int($snapshot['revision'])) {
        throw new CountryJobConflictException('Read country job state before attempting to save it.');
    }
    $pendingRows = $pendingJobs === null ? $snapshot['pending'] : array_values($pendingJobs);
    $jobs = array_values($jobs);
    $lock = country_job_protection_lock($adminDir);
    try {
        $current = country_job_load_state_locked($country, $adminDir);
        if ($current['revision'] !== $snapshot['revision']) {
            throw new CountryJobConflictException();
        }
        if ($current['revision'] === PHP_INT_MAX) {
            throw new RuntimeException('Country job state revision cannot be incremented.');
        }
        $nextState = [
            'revision' => $current['revision'] + 1,
            'jobs' => $jobs,
            'pending' => $pendingRows,
        ];
        country_job_ensure_public_id_high_water_locked($adminDir, $nextState['jobs']);
        country_job_atomic_json_write(country_job_state_file($adminDir), $nextState, 0640);
        country_job_recover_projections_locked($country, $adminDir, $nextState);
    } finally {
        flock($lock, LOCK_UN);
        fclose($lock);
    }
}

function country_job_write_pending_jobs(string $country, string $adminDir, array $pendingJobs): void
{
    [$country, $adminDir] = country_job_normalize_storage($country, $adminDir);
    foreach ($pendingJobs as $job) {
        if (!is_array($job) || $job === [] || array_is_list($job)) {
            throw new RuntimeException('Protected pending country job data is invalid.');
        }
    }
    $snapshot = $GLOBALS['country_job_request_snapshots'][$adminDir] ?? null;
    if (!is_array($snapshot) || !isset($snapshot['revision']) || !is_int($snapshot['revision'])) {
        throw new CountryJobConflictException('Read country job state before attempting to save it.');
    }
    $lock = country_job_protection_lock($adminDir);
    try {
        $current = country_job_load_state_locked($country, $adminDir);
        if ($current['revision'] !== $snapshot['revision']) {
            throw new CountryJobConflictException();
        }
        if ($current['revision'] === PHP_INT_MAX) {
            throw new RuntimeException('Country job state revision cannot be incremented.');
        }
        $nextState = [
            'revision' => $current['revision'] + 1,
            'jobs' => $snapshot['jobs'],
            'pending' => array_values($pendingJobs),
        ];
        country_job_ensure_public_id_high_water_locked($adminDir, $nextState['jobs']);
        country_job_atomic_json_write(country_job_state_file($adminDir), $nextState, 0640);
        country_job_recover_projections_locked($country, $adminDir, $nextState);
    } finally {
        flock($lock, LOCK_UN);
        fclose($lock);
    }
}

function country_job_canonicalize_pending_payload_value($value)
{
    if (!is_array($value)) {
        return $value;
    }
    if (!array_is_list($value)) {
        ksort($value, SORT_STRING);
    }
    foreach ($value as $key => $nested) {
        $value[$key] = country_job_canonicalize_pending_payload_value($nested);
    }
    return $value;
}

function country_job_canonical_pending_payload(array $row): array
{
    $row['id'] = (int)($row['id'] ?? 0);
    $status = $row['status'] ?? 'pending';
    $row['status'] = is_string($status) ? strtolower(trim($status)) : $status;
    return country_job_canonicalize_pending_payload_value($row);
}

function country_job_append_pending_job(string $country, string $adminDir, array &$newPendingRow): void
{
    [$country, $adminDir] = country_job_normalize_storage($country, $adminDir);
    if ($newPendingRow === [] || array_is_list($newPendingRow)) {
        throw new RuntimeException('Protected pending country job data is invalid.');
    }
    if (($newPendingRow['approved'] ?? false) === true
        || ($newPendingRow['isApproved'] ?? false) === true
        || (is_string($newPendingRow['status'] ?? null)
            && strtolower(trim($newPendingRow['status'])) === 'approved')) {
        throw new RuntimeException('A newly submitted country job cannot already be approved.');
    }
    if (array_key_exists('status', $newPendingRow)
        && (!is_string($newPendingRow['status']) || strtolower(trim($newPendingRow['status'])) !== 'pending')) {
        throw new RuntimeException('A newly submitted country job must have pending status.');
    }
    $candidate = $newPendingRow;
    $candidate['status'] = 'pending';
    $rawId = $candidate['id'] ?? null;
    $needsId = $rawId === null || $rawId === 0 || $rawId === '0';
    if (!$needsId && !(is_int($rawId) && $rawId > 0)
        && !(is_string($rawId) && preg_match('/^[1-9][0-9]{0,17}$/D', $rawId))) {
        throw new RuntimeException('The pending country job ID is invalid.');
    }

    $lock = country_job_protection_lock($adminDir);
    try {
        $state = country_job_load_state_locked($country, $adminDir);
        $pendingHighWaterMark = country_job_ensure_pending_id_high_water_locked($adminDir, $state);
        if ($needsId) {
            if ($pendingHighWaterMark === PHP_INT_MAX) {
                throw new RuntimeException('No additional pending country job IDs are available.');
            }
            $candidate['id'] = $pendingHighWaterMark + 1;
        } else {
            $candidate['id'] = (int)$rawId;
        }
        $newPendingRow = $candidate;
        $pendingId = $candidate['id'];

        foreach ($state['pending'] as $existing) {
            $existingId = $existing['id'] ?? null;
            if ((is_int($existingId) && $existingId > 0
                    || is_string($existingId) && preg_match('/^[0-9]{1,18}$/D', $existingId))
                && (int)$existingId === $pendingId) {
                if (country_job_canonical_pending_payload($existing)
                    === country_job_canonical_pending_payload($candidate)) {
                    return;
                }
                throw new CountryJobConflictException('A different country job already uses this pending ID.');
            }
        }
        foreach ($state['jobs'] as $job) {
            if (cpl_approved_and_not_rejected($job)
                && (string)($job['submissionId'] ?? '') === (string)$pendingId) {
                throw new CountryJobConflictException('This pending country job is already published.');
            }
        }
        if ($pendingId <= $pendingHighWaterMark) {
            throw new CountryJobConflictException('This pending country job ID has already been used.');
        }
        country_job_write_pending_id_high_water_locked($adminDir, $pendingId);
        if ($state['revision'] === PHP_INT_MAX) {
            throw new RuntimeException('Country job state revision cannot be incremented.');
        }
        $nextState = [
            'revision' => $state['revision'] + 1,
            'jobs' => $state['jobs'],
            'pending' => array_merge($state['pending'], [$candidate]),
        ];
        country_job_ensure_public_id_high_water_locked($adminDir, $nextState['jobs']);
        country_job_atomic_json_write(country_job_state_file($adminDir), $nextState, 0640);
        country_job_recover_projections_locked($country, $adminDir, $nextState);
    } finally {
        flock($lock, LOCK_UN);
        fclose($lock);
    }
}