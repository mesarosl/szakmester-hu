<?php
declare(strict_types=1);
require_once __DIR__ . '/registration-access-gate.php';

require_once __DIR__ . '/master-video-preferences.php';

header('Content-Type: application/json; charset=UTF-8');
header('Cache-Control: no-store');
const MAX_SUBMISSION_BYTES = 65536;
require_once __DIR__ . '/taxonomy-validation.php';
require_once __DIR__ . '/country-job-publication.php';

function respond(int $status, array $payload): void
{
    http_response_code($status);
    echo json_encode($payload, JSON_UNESCAPED_UNICODE);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Allow: POST');
    respond(405, ['error' => 'Only POST submissions are supported.']);
}

$type = (string)($_GET['type'] ?? '');
if ($type === 'register-worker') {
    respond(501, ['error' => 'Worker account registration is not supported by this endpoint. No account was created.']);
}

$contentType = strtolower(trim(explode(';', (string)($_SERVER['CONTENT_TYPE'] ?? ''))[0]));
if ($contentType !== 'application/json') {
    respond(415, ['error' => 'Send the submission as a JSON object.']);
}
$inputStream = fopen('php://input', 'rb');
if ($inputStream === false) respond(400, ['error' => 'Invalid submission data.']);
$rawBody = stream_get_contents($inputStream, MAX_SUBMISSION_BYTES + 1);
fclose($inputStream);
if ($rawBody === false) respond(400, ['error' => 'Invalid submission data.']);
if (strlen($rawBody) > MAX_SUBMISSION_BYTES) {
    respond(413, ['error' => 'Submission exceeds the 64 KB request limit.']);
}
$decoded = json_decode($rawBody);
if (json_last_error() !== JSON_ERROR_NONE || !is_object($decoded)) {
    respond(400, ['error' => 'Submission data must be a JSON object.']);
}
$input = (array)$decoded;
foreach ($input as $key => $value) {
    if (is_array($value) || is_object($value)) {
        respond(422, ['error' => 'Nested arrays and objects are not accepted in submissions.']);
    }
    if ($value !== null && !is_string($value) && !($key === 'birthYear' && is_int($value))) {
        respond(422, ['error' => 'Text fields must be strings.']);
    }
}

$countryValue = $input['country'] ?? '';
if (!is_string($countryValue)) respond(400, ['error' => 'Choose a valid country before submitting.']);
$country = strtolower(trim($countryValue));
$countries = ['si', 'hr', 'rs', 'me', 'ba', 'mk'];
if (!in_array($country, $countries, true)) {
    respond(400, ['error' => 'Choose a valid country before submitting.']);
}

$root = dirname(__DIR__);
$adminDataDir = $root . '/admin-data-' . $country;

function value(array $input, string $key, int $max = 5000): string
{
    $value = trim((string)($input[$key] ?? ''));
    if (function_exists('mb_substr')) return mb_substr($value, 0, $max);
    preg_match_all('/./us', $value, $characters);
    return implode('', array_slice($characters[0] ?? str_split($value), 0, $max));
}

function textLength(string $value): int
{
    if (function_exists('mb_strlen')) return mb_strlen($value);
    preg_match_all('/./us', $value, $characters);
    return count($characters[0] ?? str_split($value));
}

function ensureProtectedAdminDataDirectory(string $adminDataDir): void
{
    if (!is_dir($adminDataDir) && !mkdir($adminDataDir, 0755, true) && !is_dir($adminDataDir)) {
        throw new RuntimeException('Could not create the country moderation directory.');
    }
    $protectFile = $adminDataDir . '/.htaccess';
    if (!file_exists($protectFile)) {
        $handle = @fopen($protectFile, 'x');
        if ($handle !== false) {
            $contents = "RewriteEngine On\nRewriteRule ^ - [F,L]\n";
            $written = fwrite($handle, $contents);
            $flushed = fflush($handle);
            fclose($handle);
            if ($written !== strlen($contents) || !$flushed) {
                throw new RuntimeException('Could not protect the country moderation directory.');
            }
        } elseif (!file_exists($protectFile)) {
            throw new RuntimeException('Could not protect the country moderation directory.');
        }
    }
    country_job_assert_protected_dir($adminDataDir);
}

function appendPending(string $file, array $record, int $idFloor = 0): int
{
    $handle = fopen($file, 'c+');
    if ($handle === false) throw new RuntimeException('Could not open the country submission store.');
    try {
        if (!flock($handle, LOCK_EX)) throw new RuntimeException('Could not lock the country submission store.');
        $contents = stream_get_contents($handle);
        $items = $contents ? json_decode($contents, true) : [];
        if (!is_array($items)) throw new RuntimeException('The country submission store contains invalid JSON.');
        $ids = array_map(static fn($row) => is_array($row) ? (int)($row['id'] ?? 0) : 0, $items);
        $id = max($idFloor, $ids ? max($ids) : 0) + 1;
        $record['id'] = $id;
        $items[] = $record;
        $json = json_encode($items, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE);
        if ($json === false) throw new RuntimeException('Could not encode the submission.');
        rewind($handle);
        if (!ftruncate($handle, 0) || fwrite($handle, $json) === false || !fflush($handle)) {
            throw new RuntimeException('Could not save the submission.');
        }
        flock($handle, LOCK_UN);
        return $id;
    } finally {
        fclose($handle);
    }
}

try {
    if ($type === 'job') {
        $required = ['title' => 5, 'description' => 30, 'category' => 2, 'parentCategory' => 2, 'specialty' => 2, 'city' => 2, 'county' => 2, 'posterName' => 2, 'phone' => 6];
        $record = [];
        foreach ($required as $field => $minLength) {
            $record[$field] = value($input, $field, $field === 'description' ? 10000 : 300);
            if (textLength($record[$field]) < $minLength) {
                respond(422, ['error' => 'Please complete all required fields with valid information.']);
            }
        }
        if ($record['category'] !== $record['specialty']) {
            respond(422, ['error' => 'The selected category and specialty do not match.']);
        }
        if (!mojIsActiveCategoryPair($country, $record['parentCategory'], $record['specialty'])) {
            respond(422, ['error' => 'The selected parent category and specialty are not active in this country.']);
        }
        $subcategory = value($input, 'subcategory', 200);
        if ($subcategory !== '' && !mojHasPublishedSubcategory($country, $record['parentCategory'], $record['specialty'], $subcategory)) {
            respond(422, ['error' => 'That child category is not currently published for the selected category.']);
        }
        $email = value($input, 'email', 254);
        if ($email !== '' && !filter_var($email, FILTER_VALIDATE_EMAIL)) {
            respond(422, ['error' => 'Enter a valid email address.']);
        }
        $record += [
            'email' => $email ?: null,
            'subcategory' => $subcategory ?: null,
            'startDate' => value($input, 'startDate', 10),
            'deadline' => value($input, 'deadline', 10),
            'constraints' => value($input, 'constraints', 3000),
            'images' => [],
            'approved' => false,
            'rejected' => false,
            'status' => 'pending',
            'createdAt' => date('Y-m-d H:i:s'),
            'submissionCountry' => $country,
            'source' => 'public-form',
        ];
        ensureProtectedAdminDataDirectory($adminDataDir);
        country_job_append_pending_job($country, $adminDataDir, $record);
        if (!is_int($record['id'] ?? null)) {
            throw new RuntimeException('The country job queue did not assign a valid pending ID.');
        }
        $id = $record['id'];
    } elseif ($type === 'seeker') {
        $required = ['name' => 2, 'county' => 2, 'city' => 2, 'parentCategory' => 2, 'specialty' => 2, 'workHistory' => 30];
        $record = [];
        foreach ($required as $field => $minLength) {
            $record[$field] = value($input, $field, $field === 'workHistory' ? 10000 : 300);
            if (textLength($record[$field]) < $minLength) {
                respond(422, ['error' => 'Please complete all required fields with valid information.']);
            }
        }
        if (!mojIsActiveCategoryPair($country, $record['parentCategory'], $record['specialty'])) {
            respond(422, ['error' => 'The selected parent category and specialty are not active in this country.']);
        }
        $subcategory = value($input, 'subcategory', 200);
        if ($subcategory !== '' && !mojHasPublishedSubcategory($country, $record['parentCategory'], $record['specialty'], $subcategory)) {
            respond(422, ['error' => 'That child category is not currently published for the selected category.']);
        }
        $birthYear = filter_var($input['birthYear'] ?? null, FILTER_VALIDATE_INT);
        if ($birthYear === false || $birthYear < 1940 || $birthYear > ((int)date('Y') - 16)) {
            respond(422, ['error' => 'Enter a valid year of birth.']);
        }
        $email = value($input, 'email', 254);
        if ($email !== '' && !filter_var($email, FILTER_VALIDATE_EMAIL)) {
            respond(422, ['error' => 'Enter a valid email address.']);
        }
        $record += [
            'birthYear' => $birthYear,
            'subcategory' => $subcategory ?: null,
            'workType' => '',
            'phone' => value($input, 'phone', 80),
            'email' => $email ?: null,
            'status' => 'pending',
            'createdAt' => date('Y-m-d H:i:s'),
            'submissionCountry' => $country,
            'source' => 'public-form',
        ];
        if ($record['phone'] === '' && !$record['email']) {
            respond(422, ['error' => 'Provide a phone number or email address.']);
        }
        ensureProtectedAdminDataDirectory($adminDataDir);
        $id = appendPending($adminDataDir . '/pending-munkas.json', $record);
    } else {
        respond(400, ['error' => 'Unsupported submission type.']);
    }

    respond(201, [
        'ok' => true,
        'id' => $id,
        'status' => 'pending',
        'message' => 'Submission received and waiting for moderation.',
    ]);
} catch (CountryJobConflictException $error) {
    respond(409, ['error' => $error->getMessage()]);
} catch (Throwable $error) {
    error_log('MojMajstor pending submission failed: ' . $error->getMessage());
    respond(500, ['error' => 'We could not save your submission. Please try again later.']);
}