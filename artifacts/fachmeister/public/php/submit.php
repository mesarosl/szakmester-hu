<?php
declare(strict_types=1);
require_once __DIR__ . '/registration-access-gate.php';

require_once __DIR__ . '/master-video-preferences.php';

const FM_MAX_BODY_BYTES = 24576;
const FM_MAX_PENDING_BYTES = 16777216;

require_once __DIR__ . '/country-job-publication.php';

function fm_json_response(array $body, int $status = 200): never
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store, max-age=0');
    header('X-Content-Type-Options: nosniff');
    echo json_encode($body, JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE);
    exit;
}

function fm_config(): array
{
    $raw = file_get_contents(__DIR__ . '/submission-config.json');
    $config = is_string($raw) ? json_decode($raw, true) : null;
    if (!is_array($config) || !is_array($config['groups'] ?? null) || !is_array($config['bundeslaender'] ?? null)) {
        throw new RuntimeException('Submission taxonomy is unavailable.');
    }
    return $config;
}

function fm_text(array $input, string $key, int $max, bool $required = false): string
{
    $value = $input[$key] ?? '';
    if (!is_string($value)) {
        throw new InvalidArgumentException("Invalid {$key}.");
    }
    $value = trim($value);
    if ($required && $value === '') {
        throw new InvalidArgumentException("{$key} is required.");
    }
    if (mb_strlen($value, 'UTF-8') > $max || preg_match('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/u', $value)) {
        throw new InvalidArgumentException("Invalid {$key} length or characters.");
    }
    return $value;
}

function fm_find_published_subcategory(
    string $publicRoot,
    string $country,
    string $categoryGroupSlug,
    string $specialtySlug,
    int $subcategoryId
): ?array {
    $file = rtrim($publicRoot, DIRECTORY_SEPARATOR) . DIRECTORY_SEPARATOR .
        'admin-data-' . strtolower($country) . DIRECTORY_SEPARATOR . 'subcategories.json';
    if (!is_file($file)) {
        return null;
    }
    $raw = @file_get_contents($file);
    $items = is_string($raw) ? json_decode($raw, true) : null;
    if (!is_array($items) || ($items !== [] && !array_is_list($items))) {
        throw new RuntimeException('The country subcategory catalog is invalid.');
    }
    foreach ($items as $item) {
        if (!is_array($item)) {
            throw new RuntimeException('The country subcategory catalog is invalid.');
        }
        if ((int)($item['id'] ?? 0) === $subcategoryId &&
            ($item['status'] ?? '') === 'published' &&
            strtoupper((string)($item['countryCode'] ?? '')) === strtoupper($country) &&
            ($item['categoryGroupSlug'] ?? '') === $categoryGroupSlug &&
            ($item['specialtySlug'] ?? '') === $specialtySlug &&
            trim((string)($item['name'] ?? '')) !== '') {
            return $item;
        }
    }
    return null;
}

function fm_validate_submission(string $type, array $input, array $config, string $publicRoot): array
{
    if (!in_array($type, ['job', 'seeker'], true)) {
        throw new InvalidArgumentException('Unsupported submission type.');
    }

    $allowed = $type === 'job'
        ? ['country', 'county', 'city', 'categoryGroupSlug', 'specialtySlug', 'subcategoryId', 'title', 'description', 'workConstraints', 'startDate', 'deadline', 'posterName', 'phone', 'email', 'publicContactConsent']
        : ['country', 'county', 'city', 'categoryGroupSlug', 'specialtySlug', 'subcategoryId', 'name', 'birthYear', 'workHistory', 'workConstraints', 'phone', 'email'];
    foreach (array_keys($input) as $key) {
        if (!in_array($key, $allowed, true)) {
            throw new InvalidArgumentException('Unexpected submission field.');
        }
    }

    $country = $input['country'] ?? '';
    if (!is_string($country) || !in_array($country, ['AT', 'DE'], true)) {
        throw new InvalidArgumentException('Select Austria or Germany.');
    }
    $county = fm_text($input, 'county', 80, true);
    if (!in_array($county, $config['bundeslaender'][$country] ?? [], true)) {
        throw new InvalidArgumentException('The selected region does not belong to that country.');
    }
    $groupSlug = fm_text($input, 'categoryGroupSlug', 40, true);
    $group = $config['groups'][$groupSlug] ?? null;
    if (!is_array($group)) {
        throw new InvalidArgumentException('Select an existing category.');
    }
    $specialtySlug = fm_text($input, 'specialtySlug', 80, true);
    $specialty = $group['children'][$specialtySlug] ?? null;
    if (!is_string($specialty) || $specialty === '') {
        throw new InvalidArgumentException('Select an existing specialty within the category.');
    }
    $rawSubcategoryId = $input['subcategoryId'] ?? '';
    $subcategory = null;
    if ($rawSubcategoryId !== '' && $rawSubcategoryId !== null) {
        if (!is_string($rawSubcategoryId) && !is_int($rawSubcategoryId)) {
            throw new InvalidArgumentException('Select a valid published subcategory.');
        }
        $subcategoryId = filter_var($rawSubcategoryId, FILTER_VALIDATE_INT);
        if ($subcategoryId === false || $subcategoryId < 1) {
            throw new InvalidArgumentException('Select a valid published subcategory.');
        }
        $subcategory = fm_find_published_subcategory($publicRoot, $country, $groupSlug, $specialtySlug, $subcategoryId);
        if ($subcategory === null) {
            throw new InvalidArgumentException('The selected subcategory is not currently published for this country and category.');
        }
    }

    $city = fm_text($input, 'city', 100, true);
    if (mb_strlen($city, 'UTF-8') < 2) {
        throw new InvalidArgumentException('City must contain at least 2 characters.');
    }
    $constraints = fm_text($input, 'workConstraints', 1500);
    $phone = fm_text($input, 'phone', 50);
    $email = strtolower(fm_text($input, 'email', 254));
    if ($email !== '' && !filter_var($email, FILTER_VALIDATE_EMAIL)) {
        throw new InvalidArgumentException('Enter a valid email address.');
    }
    if ($phone !== '' && !preg_match('/^[0-9+().\/\-\s]{6,50}$/u', $phone)) {
        throw new InvalidArgumentException('Enter a valid phone number.');
    }
    if ($phone === '' && $email === '') {
        throw new InvalidArgumentException('Provide a phone number or email address.');
    }

    $common = [
        'id' => 0,
        'status' => 'pending',
        'countryCode' => $country,
        'country' => $country === 'AT' ? 'Österreich' : 'Deutschland',
        'county' => $county,
        'city' => $city,
        'categoryGroupSlug' => $groupSlug,
        'category' => $group['label'],
        'categoryGroup' => $group['label'],
        'specialtySlug' => $specialtySlug,
        'specificSpecialty' => $specialty,
        'subcategoryId' => $subcategory['id'] ?? null,
        'subcategory' => $subcategory['name'] ?? '',
        'workConstraints' => $constraints,
        'phone' => $phone,
        'email' => $email,
        'createdAt' => gmdate('c'),
        'source' => 'fachmeister-public-form',
    ];

    if ($type === 'job') {
        if (($input['publicContactConsent'] ?? false) !== true) {
            throw new InvalidArgumentException('Consent to displaying contact details publicly after approval is required.');
        }
        $jobCommon = $common;
        $jobCommon['category'] = $specialty;
        $jobCommon['publicContactConsent'] = true;
        $title = fm_text($input, 'title', 120, true);
        $description = fm_text($input, 'description', 5000, true);
        if (mb_strlen($title, 'UTF-8') < 5 || mb_strlen($description, 'UTF-8') < 20) {
            throw new InvalidArgumentException('The title needs 5 characters and the concrete work description 20 characters.');
        }
        $posterName = fm_text($input, 'posterName', 100, true);
        if (mb_strlen($posterName, 'UTF-8') < 2) {
            throw new InvalidArgumentException('Name must contain at least 2 characters.');
        }
        $startDate = fm_date($input, 'startDate', false);
        $deadline = fm_date($input, 'deadline', true);
        if ($startDate !== '' && $deadline !== '' && $startDate > $deadline) {
            throw new InvalidArgumentException('Deadline must not precede the start date.');
        }
        return $jobCommon + [
            'title' => $title,
            'description' => $description,
            'posterName' => $posterName,
            'startDate' => $startDate,
            'deadline' => $deadline,
        ];
    }

    $name = fm_text($input, 'name', 120, true);
    $history = fm_text($input, 'workHistory', 5000, true);
    $birthYear = filter_var($input['birthYear'] ?? null, FILTER_VALIDATE_INT);
    $currentYear = (int)gmdate('Y');
    if (mb_strlen($name, 'UTF-8') < 2 || $birthYear === false || $birthYear < 1940 || $birthYear > $currentYear - 16 || mb_strlen($history, 'UTF-8') < 20) {
        throw new InvalidArgumentException('Enter a valid name and birth year, and at least 20 characters of concrete experience.');
    }
    return $common + [
        'name' => $name,
        'birthYear' => $birthYear,
        'specialty' => $specialty,
        'workHistory' => $history,
        'workType' => 'full',
    ];
}

function fm_date(array $input, string $key, bool $required): string
{
    $date = fm_text($input, $key, 10, $required);
    if ($date === '' && !$required) {
        return '';
    }
    $parsed = DateTimeImmutable::createFromFormat('!Y-m-d', $date);
    if (!$parsed || $parsed->format('Y-m-d') !== $date) {
        throw new InvalidArgumentException("Enter a valid {$key}.");
    }
    return $date;
}

function fm_ensure_protected_storage_dir(string $publicRoot, string $country): string
{
    if (!in_array($country, ['AT', 'DE'], true)) {
        throw new RuntimeException('The private pending country is invalid.');
    }

    $storageDir = rtrim($publicRoot, DIRECTORY_SEPARATOR) . DIRECTORY_SEPARATOR . 'admin-data-' . strtolower($country);
    if (!is_dir($storageDir) && !@mkdir($storageDir, 0750, true) && !is_dir($storageDir)) {
        throw new RuntimeException('The protected pending directory could not be created.');
    }

    $htaccess = $storageDir . DIRECTORY_SEPARATOR . '.htaccess';
    if (!file_exists($htaccess)) {
        $handle = @fopen($htaccess, 'x');
        if ($handle !== false) {
            $contents = "RewriteEngine On\nRewriteRule ^ - [F,L]\n";
            $written = fwrite($handle, $contents);
            $flushed = fflush($handle);
            fclose($handle);
            if ($written !== strlen($contents) || !$flushed) {
                throw new RuntimeException('The pending directory protection could not be written.');
            }
        } elseif (!file_exists($htaccess)) {
            throw new RuntimeException('The pending directory protection could not be created.');
        }
    }

    country_job_assert_protected_dir($storageDir);
    return $storageDir;
}

function fm_store_pending(string $publicRoot, string $type, array $record): array
{
    $country = $record['countryCode'];
    $privateDir = fm_ensure_protected_storage_dir($publicRoot, $country);

    $file = $privateDir . DIRECTORY_SEPARATOR . ($type === 'job' ? 'pending-jobs.json' : 'pending-munkas.json');
    $lock = fopen($file . '.lock', 'c');
    if ($lock === false || !flock($lock, LOCK_EX)) {
        if (is_resource($lock)) fclose($lock);
        throw new RuntimeException('Pending submissions are temporarily unavailable.');
    }

    try {
        $records = [];
        if (is_file($file)) {
            $size = filesize($file);
            if ($size === false || $size > FM_MAX_PENDING_BYTES) {
                throw new RuntimeException('The pending queue exceeds its safe size limit.');
            }
            $raw = file_get_contents($file);
            $decoded = is_string($raw) ? json_decode($raw, true) : null;
            if (!is_array($decoded) || ($decoded !== [] && !array_is_list($decoded))) {
                throw new RuntimeException('The pending queue is damaged and cannot be safely updated.');
            }
            $records = $decoded;
        }
        if (count($records) >= 50000) {
            throw new RuntimeException('The pending queue is full.');
        }
        $maxId = 0;
        foreach ($records as $item) {
            $maxId = max($maxId, (int)($item['id'] ?? 0));
        }
        $record['id'] = $maxId + 1;
        $records[] = $record;
        $json = json_encode($records, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE);
        if (!is_string($json) || strlen($json) > FM_MAX_PENDING_BYTES) {
            throw new RuntimeException('The pending queue exceeds its safe size limit.');
        }
        $temp = tempnam($privateDir, '.pending-');
        if ($temp === false) {
            throw new RuntimeException('The pending queue could not be written.');
        }
        $written = file_put_contents($temp, $json, LOCK_EX);
        @chmod($temp, 0600);
        if ($written !== strlen($json) || !rename($temp, $file)) {
            @unlink($temp);
            throw new RuntimeException('The pending queue could not be committed safely.');
        }
        @chmod($file, 0600);
        return $record;
    } finally {
        flock($lock, LOCK_UN);
        fclose($lock);
    }
}

function fm_process_submission(string $type, array $input, string $publicRoot): array
{
    $record = fm_validate_submission($type, $input, fm_config(), $publicRoot);
    if ($type === 'job') {
        $adminDir = fm_ensure_protected_storage_dir($publicRoot, $record['countryCode']);
        country_job_append_pending_job(strtolower($record['countryCode']), $adminDir, $record);
        return $record;
    }
    return fm_store_pending($publicRoot, $type, $record);
}

function fm_handle_http_request(): never
{
    if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
        fm_json_response(['status' => 'error', 'error' => 'POST required.'], 405);
    }
    $contentType = strtolower(trim(explode(';', $_SERVER['CONTENT_TYPE'] ?? '')[0]));
    if ($contentType !== 'application/json') {
        fm_json_response(['status' => 'error', 'error' => 'Send JSON with Content-Type: application/json.'], 415);
    }
    if (isset($_SERVER['CONTENT_LENGTH']) && (int)$_SERVER['CONTENT_LENGTH'] > FM_MAX_BODY_BYTES) {
        fm_json_response(['status' => 'error', 'error' => 'Submission is too large.'], 413);
    }
    $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
    if ($origin !== '') {
        $originHost = parse_url($origin, PHP_URL_HOST);
        $requestHost = explode(':', $_SERVER['HTTP_HOST'] ?? '', 2)[0];
        if (!is_string($originHost) || strcasecmp($originHost, $requestHost) !== 0) {
            fm_json_response(['status' => 'error', 'error' => 'Cross-origin submissions are not allowed.'], 403);
        }
    }
    if (($_SERVER['HTTP_SEC_FETCH_SITE'] ?? '') === 'cross-site') {
        fm_json_response(['status' => 'error', 'error' => 'Cross-origin submissions are not allowed.'], 403);
    }
    $raw = file_get_contents('php://input', false, null, 0, FM_MAX_BODY_BYTES + 1);
    if (!is_string($raw) || strlen($raw) > FM_MAX_BODY_BYTES) {
        fm_json_response(['status' => 'error', 'error' => 'Submission is too large.'], 413);
    }
    $input = json_decode($raw, true);
    if (!is_array($input) || array_is_list($input)) {
        fm_json_response(['status' => 'error', 'error' => 'A JSON object is required.'], 400);
    }
    $type = $_GET['type'] ?? '';
    try {
        $record = fm_process_submission((string)$type, $input, dirname(__DIR__));
        fm_json_response(['success' => true, 'status' => 'pending', 'id' => $record['id'], 'message' => 'Zur Moderation eingereicht. Noch nicht veröffentlicht.'], 201);
    } catch (InvalidArgumentException $e) {
        fm_json_response(['status' => 'error', 'error' => $e->getMessage()], 422);
    } catch (CountryJobConflictException $e) {
        fm_json_response(['status' => 'error', 'error' => $e->getMessage()], 409);
    } catch (Throwable $e) {
        error_log('Fachmeister submission failed: ' . $e->getMessage());
        fm_json_response(['status' => 'error', 'error' => 'Submission could not be safely stored.'], 503);
    }
}

if (PHP_SAPI !== 'cli') {
    fm_handle_http_request();
}