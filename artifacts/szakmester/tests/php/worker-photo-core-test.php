<?php
declare(strict_types=1);

require __DIR__ . '/../../public/php/worker-photo-core.php';

function photoCheck(bool $condition, string $message): void
{
    if (!$condition) {
        fwrite(STDERR, "FAIL: {$message}\n");
        exit(1);
    }
}

$documentRoot = realpath(__DIR__ . '/../../public');
$testStorage = sys_get_temp_dir() . '/worker-photo-profile-test-' . bin2hex(random_bytes(8));
if ($documentRoot === false || !mkdir($testStorage, 0700)) {
    fwrite(STDERR, "FAIL: Could not create isolated photo test storage.\n");
    exit(1);
}
$_SERVER['DOCUMENT_ROOT'] = $documentRoot;
putenv('WORKER_ACCOUNT_TEST_STORAGE_DIR=' . $testStorage);

$photoId = str_repeat('a', 32);
$accountId = str_repeat('b', 32);
$otherAccountId = str_repeat('c', 32);
$photoDirectory = workerPhotoPrivateDirectory();
photoCheck(is_string($photoDirectory), 'The isolated private photo directory is available.');

$bytes = 'test-only private image bytes';
$photoPath = $photoDirectory . DIRECTORY_SEPARATOR . $photoId . '.webp';
photoCheck(file_put_contents($photoPath, $bytes) === strlen($bytes), 'The test image is written only to temporary private storage.');
chmod($photoPath, 0600);
$row = [
    'photoId' => $photoId,
    'accountId' => $accountId,
    'file' => $photoId . '.webp',
    'sha256' => hash('sha256', $bytes),
    'size' => strlen($bytes),
];
$registered = workerPhotoWithManifest(static function (array &$manifest) use ($row): array {
    $manifest[] = $row;
    return [true, true];
});
photoCheck($registered === true, 'The test manifest record is saved.');
photoCheck(workerPhotoOwnedByAccount($photoId, $accountId), 'A verified photo belongs to its uploader account.');
photoCheck(!workerPhotoOwnedByAccount($photoId, $otherAccountId), 'A photo cannot be reused by another account.');
photoCheck(!workerPhotoOwnedByAccount('../outside.jpg', $accountId), 'Path-shaped photo identifiers are never accepted.');
photoCheck(!workerPhotoOwnedByAccount($photoId, 'bad'), 'Invalid account identifiers never claim a photo.');

foreach (glob($photoDirectory . DIRECTORY_SEPARATOR . '*') ?: [] as $path) {
    if (is_file($path)) unlink($path);
}
foreach (glob($photoDirectory . DIRECTORY_SEPARATOR . '.*') ?: [] as $path) {
    if (is_file($path)) unlink($path);
}
rmdir($photoDirectory);
rmdir($testStorage);

echo "PASS: worker photo ownership, integrity, and identifier guards.\n";