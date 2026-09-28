<?php
declare(strict_types=1);

define('WORKER_PROFILE_SUBMIT_V1_TEST_MODE', true);
require __DIR__ . '/../../public/php/worker-profile-submit-v1.php';

function workerProfileSubmitV1Check(bool $condition, string $message): void
{
    if (!$condition) {
        fwrite(STDERR, "FAIL: {$message}\n");
        exit(1);
    }
}

function workerProfileSubmitV1Fixture(): array
{
    return [
        'firstName' => 'Maria',
        'lastName' => 'Kovacs',
        'displayName' => 'Mara',
        'visibilityMode' => 'named',
        'email' => 'maria@example.test',
        'phone' => '+36 30 123 4567',
        'county' => 'Pest',
        'city' => 'Budapest',
        'age' => 34,
        'categorySlugs' => ['ablakcsere-es-nyilaszaro-beepites'],
        'experienceCategorySlugs' => [],
        'subcategories' => [],
        'workTypes' => ['full'],
        'workerStatus' => 'other',
        'workCountries' => ['HU'],
        'workCounties' => ['Pest'],
        'bio' => str_repeat('Megbízható, pontos és önálló munkavégzést vállalok különböző helyszíneken. ', 4),
        'localizedBios' => [],
        'careerChange' => false,
        'iconId' => 'worker-03',
        'publicSearchConsent' => true,
    ];
}

$account = [
    'id' => str_repeat('b', 32),
    'verified' => true,
    'firstName' => 'Maria',
    'lastName' => 'Kovacs',
    'email' => 'maria@example.test',
];

$valid = workerProfileSubmitV1Fixture();
workerProfileSubmitV1Check(workerProfileSubmitV1Validate($valid, $account) === null, 'A client-shaped profile with one allowlisted icon validates.');
workerProfileSubmitV1Check($valid['workerAccountId'] === $account['id'], 'The account ID comes from the verified account.');
workerProfileSubmitV1Check($valid['publicProfileVersion'] === 3 && $valid['originCountry'] === 'HU', 'Server-owned public profile metadata is assigned.');
workerProfileSubmitV1Check(workerProfileSubmitV1PublicTextSafe('Munkakereső 12'), 'A normal display alias with a numeric suffix remains allowed.');
$categoryData = workerProfileSubmitV1CategoryData($valid);
workerProfileSubmitV1Check(isset($categoryData['ablakcsere-es-nyilaszaro-beepites']), 'Selected categories resolve against the current active catalogue.');

$missingAvatar = workerProfileSubmitV1Fixture();
unset($missingAvatar['iconId']);
workerProfileSubmitV1Check(workerProfileSubmitV1Validate($missingAvatar, $account) !== null, 'A profile without either avatar is rejected.');

$mixedAvatar = workerProfileSubmitV1Fixture();
$mixedAvatar['photoId'] = str_repeat('a', 32);
workerProfileSubmitV1Check(
    str_contains((string)workerProfileSubmitV1Validate($mixedAvatar, $account), 'pontosan egy'),
    'A profile cannot submit both photoId and iconId.'
);

$forgedEmail = workerProfileSubmitV1Fixture();
$forgedEmail['email'] = 'other@example.test';
workerProfileSubmitV1Check(workerProfileSubmitV1Validate($forgedEmail, $account) !== null, 'A submitted email cannot override the verified account email.');

$invalidCountry = workerProfileSubmitV1Fixture();
$invalidCountry['workCountries'] = ['US'];
workerProfileSubmitV1Check(workerProfileSubmitV1Validate($invalidCountry, $account) !== null, 'Unallowlisted work countries are rejected.');

$longAlias = workerProfileSubmitV1Fixture();
$longAlias['displayName'] = str_repeat('x', 61);
workerProfileSubmitV1Check(workerProfileSubmitV1Validate($longAlias, $account) !== null, 'A display alias above the client limit is rejected.');

foreach ([
    'private@example.test',
    '+36 30 123 4567',
    'https://example.test/profile',
    'example.test',
    'Budapest Fő utca 12',
    '12 Main Street',
    '12 Main St.',
    'Main St. 12',
] as $unsafeAlias) {
    $profile = workerProfileSubmitV1Fixture();
    $profile['displayName'] = $unsafeAlias;
    $error = workerProfileSubmitV1Validate($profile, $account);
    workerProfileSubmitV1Check(
        is_string($error) && str_contains($error, 'nyilvános név'),
        "The public alias rejects contact/address data: {$unsafeAlias}."
    );
}

$storage = sys_get_temp_dir() . '/worker-profile-submit-v1-' . bin2hex(random_bytes(8));
workerProfileSubmitV1Check(mkdir($storage, 0700), 'An isolated pending-store directory is created.');
$seed = [[
    'id' => 41,
    'workerAccountId' => $account['id'],
    'pendingType' => 'munkas',
    'status' => 'pending',
    'createdAt' => '2025-01-02 03:04:05',
    'name' => 'Old profile',
]];
workerProfileSubmitV1Check(
    file_put_contents($storage . '/pending-munkas.json', json_encode($seed, JSON_PRETTY_PRINT)) !== false,
    'The isolated pending store is seeded.'
);
$pending = workerProfileSubmitV1Fixture();
$pending['workerAccountId'] = $account['id'];
$pending['name'] = 'Maria Kovacs';
workerProfileSubmitV1Check(workerProfileSubmitV1SavePending($pending, $storage), 'A valid pending worker record is saved with the existing lock-based store.');
$saved = json_decode((string)file_get_contents($storage . '/pending-munkas.json'), true);
workerProfileSubmitV1Check(is_array($saved) && count($saved) === 1, 'A same-account pending application is upserted instead of duplicated.');
workerProfileSubmitV1Check(($saved[0]['id'] ?? null) === 41 && ($saved[0]['createdAt'] ?? null) === '2025-01-02 03:04:05', 'Pending upsert preserves its approval-workflow ID and creation timestamp.');
workerProfileSubmitV1Check(($saved[0]['pendingType'] ?? null) === 'munkas' && ($saved[0]['status'] ?? null) === 'pending', 'Pending data keeps the PHP-admin munkas record format.');
workerProfileSubmitV1Check(($saved[0]['iconId'] ?? null) === 'worker-03' && !array_key_exists('photoId', $saved[0]), 'Only the selected avatar reference is stored.');

$newAccountPending = $pending;
$newAccountPending['workerAccountId'] = str_repeat('c', 32);
workerProfileSubmitV1Check(workerProfileSubmitV1SavePending($newAccountPending, $storage), 'A second account can add its own pending profile.');
$saved = json_decode((string)file_get_contents($storage . '/pending-munkas.json'), true);
workerProfileSubmitV1Check(is_array($saved) && count($saved) === 2 && ($saved[1]['id'] ?? null) === 42, 'New pending profiles receive the next numeric admin ID.');

$rateStorage = $storage . '/rate';
workerProfileSubmitV1Check(workerProfileSubmitV1AllowSubmission('192.0.2.44', $rateStorage), 'The first request from an IP is rate-limited and recorded.');
workerProfileSubmitV1Check(workerProfileSubmitV1AllowSubmission('192.0.2.44', $rateStorage), 'The second request remains within the limit.');
workerProfileSubmitV1Check(workerProfileSubmitV1AllowSubmission('192.0.2.44', $rateStorage), 'The third request remains within the limit.');
workerProfileSubmitV1Check(!workerProfileSubmitV1AllowSubmission('192.0.2.44', $rateStorage), 'The fourth request in an hour is rejected.');

workerProfileSubmitV1Check(
    file_put_contents($storage . '/pending-munkas.json', '{}') !== false,
    'The isolated queue can be replaced with malformed test data.'
);
workerProfileSubmitV1Check(!workerProfileSubmitV1SavePending($pending, $storage), 'Malformed pending data fails closed instead of being overwritten.');
workerProfileSubmitV1Check(
    file_get_contents($storage . '/pending-munkas.json') === '{}',
    'The malformed pending store is preserved for recovery.'
);

foreach (array_merge(
    glob($rateStorage . DIRECTORY_SEPARATOR . '*') ?: [],
    glob($rateStorage . DIRECTORY_SEPARATOR . '.*') ?: []
) as $path) {
    if (is_file($path)) {
        unlink($path);
    }
}
rmdir($rateStorage);
foreach (array_merge(
    glob($storage . DIRECTORY_SEPARATOR . '*') ?: [],
    glob($storage . DIRECTORY_SEPARATOR . '.*') ?: []
) as $path) {
    if (is_file($path)) {
        unlink($path);
    }
}
rmdir($storage);

echo "PASS: worker profile validation, pending upsert, and rate limiting.\n";