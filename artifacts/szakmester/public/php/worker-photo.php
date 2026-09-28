<?php
declare(strict_types=1);

require_once __DIR__ . '/worker-photo-core.php';

function workerPhotoJson(int $status, array $payload): never
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE);
    exit;
}

function workerPhotoRequestIsHttps(): bool
{
    $https = strtolower(trim((string)($_SERVER['HTTPS'] ?? '')));
    return $https !== '' && $https !== 'off' && $https !== '0';
}

function workerPhotoServe(string $photoId, bool $preview): never
{
    if (!workerPhotoOpaqueIdValid($photoId)) {
        http_response_code(404);
        exit;
    }
    if ($preview) {
        if (!function_exists('workerAccountStartSession')
            || !workerAccountStartSession()
            || !function_exists('workerCurrentAccount')) {
            http_response_code(404);
            exit;
        }
        $account = workerCurrentAccount();
        if (!is_array($account) || ($account['verified'] ?? null) !== true
            || !workerPhotoOwnedByAccount($photoId, (string)($account['id'] ?? ''))) {
            http_response_code(404);
            exit;
        }
    } elseif (!workerPhotoApprovedReference($photoId)) {
        http_response_code(404);
        exit;
    }

    $row = workerPhotoManifestRow($photoId);
    $path = is_array($row) ? workerPhotoFilePath($row) : null;
    if ($path === null) {
        http_response_code(404);
        exit;
    }
    $contents = @file_get_contents($path);
    if (!is_string($contents) || strlen($contents) !== $row['size']
        || !hash_equals($row['sha256'], hash('sha256', $contents))) {
        http_response_code(404);
        exit;
    }
    header('Content-Type: image/webp');
    header('Content-Length: ' . strlen($contents));
    header('X-Content-Type-Options: nosniff');
    header('Content-Disposition: inline; filename="worker-profile.webp"');
    header('Cache-Control: ' . ($preview ? 'private, no-store' : 'public, max-age=60, must-revalidate'));
    echo $contents;
    exit;
}

header('X-Content-Type-Options: nosniff');
header('Referrer-Policy: no-referrer');
header('X-Frame-Options: DENY');
header('Cache-Control: no-store');

if (!workerPhotoRequestIsHttps()) {
    workerPhotoJson(503, ['error' => 'A biztonságos képszolgáltatás jelenleg nem érhető el.']);
}

$method = strtoupper((string)($_SERVER['REQUEST_METHOD'] ?? 'GET'));
if ($method === 'GET') {
    $hasId = isset($_GET['id']) && is_string($_GET['id']);
    $hasPreview = isset($_GET['preview']) && is_string($_GET['preview']);
    if ($hasId === $hasPreview || count($_GET) !== 1) {
        http_response_code(404);
        exit;
    }
    workerPhotoServe(
        $hasPreview ? $_GET['preview'] : $_GET['id'],
        $hasPreview
    );
}

if ($method !== 'POST') {
    header('Allow: GET, POST');
    workerPhotoJson(405, ['error' => 'Ehhez a művelethez POST kérés szükséges.']);
}

if (!function_exists('workerAccountStartSession')
    || !workerAccountStartSession()
    || !function_exists('workerCurrentAccount')
    || !function_exists('workerValidCsrf')) {
    workerPhotoJson(503, ['error' => 'A biztonságos munkakeresői fiókszolgáltatás jelenleg nem érhető el.']);
}
$account = workerCurrentAccount();
if (!is_array($account) || ($account['verified'] ?? null) !== true
    || !is_string($account['id'] ?? null)) {
    workerPhotoJson(401, ['error' => 'Képet csak igazolt, bejelentkezett munkakeresői fiókból tölthet fel.']);
}
if (!function_exists('workerAccountSameOriginRequest')
    || !workerAccountSameOriginRequest()) {
    workerPhotoJson(403, ['error' => 'A képfeltöltés csak a Szakmester biztonságos oldaláról indítható.']);
}
$csrfToken = (string)($_SERVER['HTTP_X_CSRF_TOKEN'] ?? '');
if (!workerValidCsrf($csrfToken)) {
    workerPhotoJson(403, ['error' => 'A munkamenet lejárt vagy érvénytelen. Frissítse az oldalt, majd próbálja újra.']);
}

$contentLength = (int)($_SERVER['CONTENT_LENGTH'] ?? 0);
if ($contentLength > WORKER_PHOTO_MAX_BYTES + 65536) {
    workerPhotoJson(413, ['error' => 'A feltöltött kép legfeljebb 2 MB lehet.']);
}
if (count($_FILES) !== 1 || !isset($_FILES['photo']) || !is_array($_FILES['photo'])
    || is_array($_FILES['photo']['tmp_name'] ?? null)
    || is_array($_FILES['photo']['error'] ?? null)) {
    workerPhotoJson(422, ['error' => 'Válasszon ki egy JPG, PNG vagy WebP képfájlt.']);
}
$upload = $_FILES['photo'];
$uploadError = $upload['error'] ?? null;
if (!is_int($uploadError) || $uploadError !== UPLOAD_ERR_OK) {
    $status = $uploadError === UPLOAD_ERR_INI_SIZE || $uploadError === UPLOAD_ERR_FORM_SIZE ? 413 : 422;
    workerPhotoJson($status, [
        'error' => $status === 413
            ? 'A feltöltött kép legfeljebb 2 MB lehet.'
            : 'A képfeltöltés nem sikerült. Válassza ki újra a képfájlt.',
    ]);
}
$temporaryFile = $upload['tmp_name'] ?? null;
if (!is_string($temporaryFile) || $temporaryFile === '' || !is_uploaded_file($temporaryFile)) {
    workerPhotoJson(422, ['error' => 'A feltöltött fájl nem érvényes képfájl.']);
}
$sourceSize = $upload['size'] ?? null;
if (!is_int($sourceSize) || $sourceSize < 1 || $sourceSize > WORKER_PHOTO_MAX_BYTES) {
    workerPhotoJson(413, ['error' => 'A feltöltött kép legfeljebb 2 MB lehet.']);
}

$directory = workerPhotoPrivateDirectory();
if ($directory === null) {
    workerPhotoJson(503, ['error' => 'A privát képtárhely nincs biztonságosan beállítva; a képet nem mentettük el.']);
}
$webp = workerPhotoEncodeWebp($temporaryFile);
if (!is_string($webp)) {
    workerPhotoJson(422, [
        'error' => 'A kép nem dolgozható fel. Válasszon 2 MB alatti JPG, PNG vagy WebP képet legfeljebb 6 megapixeles méretben.',
    ]);
}

try {
    $photoId = rtrim(strtr(base64_encode(random_bytes(24)), '+/', '-_'), '=');
    $finalPath = $directory . DIRECTORY_SEPARATOR . $photoId . '.webp';
    $temporaryPath = $directory . DIRECTORY_SEPARATOR . '.upload-' . bin2hex(random_bytes(12)) . '.tmp';
    $bytesWritten = @file_put_contents($temporaryPath, $webp, LOCK_EX);
    if (!is_int($bytesWritten) || $bytesWritten !== strlen($webp)) {
        @unlink($temporaryPath);
        workerPhotoJson(503, ['error' => 'A privát képtárhelyre most nem sikerült menteni.']);
    }
    @chmod($temporaryPath, 0600);
    if (!@rename($temporaryPath, $finalPath)) {
        @unlink($temporaryPath);
        workerPhotoJson(503, ['error' => 'A privát képtárhelyre most nem sikerült menteni.']);
    }
    @chmod($finalPath, 0600);
    $row = [
        'photoId' => $photoId,
        'accountId' => $account['id'],
        'file' => $photoId . '.webp',
        'sha256' => hash('sha256', $webp),
        'size' => strlen($webp),
        'createdAt' => gmdate('c'),
    ];
    $registered = workerPhotoWithManifest(static function (array &$manifest) use ($row): array {
        $ownedCount = 0;
        foreach ($manifest as $entry) {
            if (hash_equals($entry['accountId'], $row['accountId'])) {
                $ownedCount++;
            }
            if (hash_equals($entry['photoId'], $row['photoId'])) {
                return [false, false];
            }
        }
        if ($ownedCount >= 10) {
            return [false, false];
        }
        $manifest[] = $row;
        return [true, true];
    });
    if ($registered !== true) {
        @unlink($finalPath);
        workerPhotoJson(
            $registered === null ? 503 : 429,
            ['error' => $registered === null
                ? 'A privát képtár nem érhető el. A képet nem mentettük el.'
                : 'Legfeljebb 10 képet tárolhat egy fiók. Törölje a korábbi képeket, vagy válasszon ikont.']
        );
    }
} catch (Throwable) {
    if (isset($temporaryPath) && is_string($temporaryPath)) {
        @unlink($temporaryPath);
    }
    if (isset($finalPath) && is_string($finalPath)) {
        @unlink($finalPath);
    }
    workerPhotoJson(503, ['error' => 'A privát képtárhely nem érhető el. A képet nem mentettük el.']);
}

workerPhotoJson(201, ['ok' => true, 'photoId' => $photoId]);