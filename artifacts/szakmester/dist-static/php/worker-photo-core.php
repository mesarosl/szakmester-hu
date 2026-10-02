<?php
declare(strict_types=1);

require_once __DIR__ . '/worker-account-core.php';

const WORKER_PHOTO_MAX_BYTES = 2097152;
const WORKER_PHOTO_MAX_PIXELS = 6000000;
const WORKER_PHOTO_ID_PATTERN = '/^[A-Za-z0-9_-]{32}$/';

/**
 * Photos share the account's already-verified private storage root. A missing
 * or unsafe root is an error: image bytes are never written under public/.
 */
function workerPhotoPrivateDirectory(): ?string
{
    if (!function_exists('workerAccountStorageDirectory')
        || !function_exists('workerAccountResolvePrivateDirectory')) {
        return null;
    }

    $accountDirectory = workerAccountStorageDirectory();
    if (!is_string($accountDirectory) || $accountDirectory === '') {
        return null;
    }
    $candidate = rtrim($accountDirectory, DIRECTORY_SEPARATOR)
        . DIRECTORY_SEPARATOR . 'worker-profile-photos';
    $documentRoot = realpath((string)($_SERVER['DOCUMENT_ROOT'] ?? ''));
    $publicParent = realpath(dirname(__DIR__));
    if ($documentRoot === false || $publicParent === false) {
        return null;
    }
    $directory = workerAccountResolvePrivateDirectory($candidate, $documentRoot, $publicParent);
    if ($directory === null || is_link($directory)) {
        return null;
    }

    $permissions = @fileperms($directory);
    if (!is_int($permissions) || ($permissions & 0077) !== 0) {
        return null;
    }
    return $directory;
}

function workerPhotoManifestValidRow(mixed $row): bool
{
    return is_array($row)
        && isset($row['photoId'], $row['accountId'], $row['file'], $row['sha256'], $row['size'])
        && is_string($row['photoId'])
        && preg_match(WORKER_PHOTO_ID_PATTERN, $row['photoId']) === 1
        && is_string($row['accountId'])
        && preg_match('/^[A-Za-z0-9_-]{16,128}$/', $row['accountId']) === 1
        && $row['file'] === $row['photoId'] . '.webp'
        && is_string($row['sha256'])
        && preg_match('/^[a-f0-9]{64}$/', $row['sha256']) === 1
        && is_int($row['size'])
        && $row['size'] > 0
        && $row['size'] <= WORKER_PHOTO_MAX_BYTES;
}

/**
 * Run a small metadata operation while holding the manifest lock. Manifest
 * updates are atomic; corrupt state and lock failures fail closed.
 *
 * The callback receives the manifest rows and returns [result, changed].
 */
function workerPhotoWithManifest(callable $callback): mixed
{
    $directory = workerPhotoPrivateDirectory();
    if ($directory === null) {
        return null;
    }
    $lockPath = $directory . DIRECTORY_SEPARATOR . 'manifest.lock';
    $manifestPath = $directory . DIRECTORY_SEPARATOR . 'manifest.json';
    $lock = @fopen($lockPath, 'c');
    if (!is_resource($lock)) {
        return null;
    }
    @chmod($lockPath, 0600);
    if (!flock($lock, LOCK_EX)) {
        fclose($lock);
        return null;
    }

    try {
        $manifest = [];
        if (is_link($manifestPath) || (file_exists($manifestPath) && !is_file($manifestPath))) {
            return null;
        }
        if (is_file($manifestPath)) {
            $handle = @fopen($manifestPath, 'rb');
            if (!is_resource($handle)) {
                return null;
            }
            $bytes = stream_get_contents($handle, 4 * 1024 * 1024 + 1);
            fclose($handle);
            if (!is_string($bytes) || strlen($bytes) > 4 * 1024 * 1024) {
                return null;
            }
            $decoded = json_decode($bytes, true);
            if (!is_array($decoded) || ($decoded !== [] && array_keys($decoded) !== range(0, count($decoded) - 1))) {
                return null;
            }
            foreach ($decoded as $row) {
                if (!workerPhotoManifestValidRow($row)) {
                    return null;
                }
            }
            $manifest = $decoded;
        }

        $result = $callback($manifest);
        if (!is_array($result) || !array_key_exists(0, $result) || !is_bool($result[1] ?? null)) {
            return null;
        }
        if (!$result[1]) {
            return $result[0];
        }

        $json = json_encode($manifest, JSON_UNESCAPED_SLASHES);
        if (!is_string($json) || strlen($json) > 4 * 1024 * 1024) {
            return null;
        }
        $temporaryPath = $directory . DIRECTORY_SEPARATOR . '.manifest-' . bin2hex(random_bytes(12)) . '.tmp';
        $written = @file_put_contents($temporaryPath, $json, LOCK_EX);
        if (!is_int($written) || $written !== strlen($json)) {
            @unlink($temporaryPath);
            return null;
        }
        @chmod($temporaryPath, 0600);
        if (!@rename($temporaryPath, $manifestPath)) {
            @unlink($temporaryPath);
            return null;
        }
        @chmod($manifestPath, 0600);
        return $result[0];
    } catch (Throwable) {
        return null;
    } finally {
        flock($lock, LOCK_UN);
        fclose($lock);
    }
}

function workerPhotoOpaqueIdValid(string $photoId): bool
{
    return preg_match(WORKER_PHOTO_ID_PATTERN, $photoId) === 1;
}

function workerPhotoManifestRow(string $photoId): ?array
{
    if (!workerPhotoOpaqueIdValid($photoId)) {
        return null;
    }
    $row = workerPhotoWithManifest(static function (array &$manifest) use ($photoId): array {
        foreach ($manifest as $entry) {
            if (hash_equals($entry['photoId'], $photoId)) {
                return [$entry, false];
            }
        }
        return [null, false];
    });
    return is_array($row) ? $row : null;
}

function workerPhotoFilePath(array $row): ?string
{
    if (!workerPhotoManifestValidRow($row)) {
        return null;
    }
    $directory = workerPhotoPrivateDirectory();
    if ($directory === null) {
        return null;
    }
    $path = $directory . DIRECTORY_SEPARATOR . $row['file'];
    $real = realpath($path);
    if ($real === false || is_link($path) || !is_file($real)
        || dirname($real) !== $directory
        || (int)@filesize($real) !== $row['size']) {
        return null;
    }
    $hash = @hash_file('sha256', $real);
    if (!is_string($hash) || !hash_equals($row['sha256'], $hash)) {
        return null;
    }
    return $real;
}

/**
 * Confirms that the selected photo is owned by this verified account and that
 * its private, integrity-checked file is still present.
 */
function workerPhotoOwnedByAccount(string $photoId, string $accountId): bool
{
    if (!workerPhotoOpaqueIdValid($photoId)
        || preg_match('/^[A-Za-z0-9_-]{16,128}$/', $accountId) !== 1) {
        return false;
    }
    $row = workerPhotoManifestRow($photoId);
    return $row !== null
        && hash_equals($row['accountId'], $accountId)
        && workerPhotoFilePath($row) !== null;
}

function workerPhotoApprovedReference(string $photoId): bool
{
    if (!workerPhotoOpaqueIdValid($photoId)) {
        return false;
    }
    $path = __DIR__ . '/../admin-data/approved-workers.json';
    if (is_link($path) || !is_file($path)) {
        return false;
    }
    $handle = @fopen($path, 'rb');
    if (!is_resource($handle)) {
        return false;
    }
    if (!flock($handle, LOCK_SH)) {
        fclose($handle);
        return false;
    }
    try {
        $contents = stream_get_contents($handle, 5 * 1024 * 1024 + 1);
    } finally {
        flock($handle, LOCK_UN);
        fclose($handle);
    }
    if (!is_string($contents) || strlen($contents) > 5 * 1024 * 1024) {
        return false;
    }
    $workers = json_decode($contents, true);
    if (!is_array($workers) || ($workers !== [] && array_keys($workers) !== range(0, count($workers) - 1))) {
        return false;
    }
    foreach ($workers as $worker) {
        if (is_array($worker)
            && ($worker['isApproved'] ?? null) === true
            && ($worker['publicSearchConsent'] ?? null) === true
            && in_array($worker['publicProfileVersion'] ?? null, [2, 3], true)
            && is_string($worker['photoId'] ?? null)
            && hash_equals($worker['photoId'], $photoId)) {
            return true;
        }
    }
    return false;
}

/**
 * Decode and re-encode an accepted raster image. Re-encoding strips EXIF,
 * embedded metadata and ancillary chunks before the photo can be published.
 */
function workerPhotoEncodeWebp(string $temporaryFile): ?string
{
    if (!is_file($temporaryFile) || is_link($temporaryFile)
        || !function_exists('imagecreatefromstring')
        || !function_exists('imagewebp')
        || !class_exists('finfo')) {
        return null;
    }
    $inputSize = @filesize($temporaryFile);
    if (!is_int($inputSize) || $inputSize < 1 || $inputSize > WORKER_PHOTO_MAX_BYTES) {
        return null;
    }
    $finfo = new finfo(FILEINFO_MIME_TYPE);
    $mime = $finfo->file($temporaryFile);
    if (!in_array($mime, ['image/jpeg', 'image/png', 'image/webp'], true)) {
        return null;
    }
    $dimensions = @getimagesize($temporaryFile);
    if (!is_array($dimensions)
        || !isset($dimensions[0], $dimensions[1], $dimensions['mime'])
        || !in_array($dimensions['mime'], ['image/jpeg', 'image/png', 'image/webp'], true)) {
        return null;
    }
    $width = (int)$dimensions[0];
    $height = (int)$dimensions[1];
    if ($width < 32 || $height < 32 || $width > 4096 || $height > 4096
        || $width * $height > WORKER_PHOTO_MAX_PIXELS
        || max($width / $height, $height / $width) > 20
        || $mime !== $dimensions['mime']) {
        return null;
    }

    $memoryLimit = trim((string)ini_get('memory_limit'));
    if ($memoryLimit !== '' && $memoryLimit !== '-1') {
        $suffix = strtolower(substr($memoryLimit, -1));
        $value = (int)$memoryLimit;
        $limitBytes = match ($suffix) {
            'g' => $value * 1024 * 1024 * 1024,
            'm' => $value * 1024 * 1024,
            'k' => $value * 1024,
            default => $value,
        };
        $requiredBytes = $width * $height * 12 + 24 * 1024 * 1024;
        if ($limitBytes > 0 && memory_get_usage(true) + $requiredBytes > $limitBytes) {
            return null;
        }
    }

    $bytes = @file_get_contents($temporaryFile);
    if (!is_string($bytes) || strlen($bytes) > WORKER_PHOTO_MAX_BYTES) {
        return null;
    }
    $source = @imagecreatefromstring($bytes);
    unset($bytes);
    if (!$source instanceof GdImage
        || imagesx($source) !== $width
        || imagesy($source) !== $height) {
        if ($source instanceof GdImage) {
            imagedestroy($source);
        }
        return null;
    }

    $scale = min(1, 2048 / max($width, $height));
    $outputWidth = max(1, (int)round($width * $scale));
    $outputHeight = max(1, (int)round($height * $scale));
    $output = @imagecreatetruecolor($outputWidth, $outputHeight);
    if (!$output instanceof GdImage) {
        imagedestroy($source);
        return null;
    }
    imagealphablending($output, false);
    imagesavealpha($output, true);
    $transparent = imagecolorallocatealpha($output, 0, 0, 0, 127);
    imagefill($output, 0, 0, $transparent);
    $resampled = imagecopyresampled(
        $output,
        $source,
        0,
        0,
        0,
        0,
        $outputWidth,
        $outputHeight,
        $width,
        $height
    );
    imagedestroy($source);
    if (!$resampled) {
        imagedestroy($output);
        return null;
    }

    ob_start();
    $encoded = @imagewebp($output, null, 82);
    imagedestroy($output);
    $webp = ob_get_clean();
    if (!$encoded || !is_string($webp) || strlen($webp) < 12
        || strlen($webp) > WORKER_PHOTO_MAX_BYTES
        || substr($webp, 0, 4) !== 'RIFF'
        || substr($webp, 8, 4) !== 'WEBP') {
        return null;
    }
    return $webp;
}
