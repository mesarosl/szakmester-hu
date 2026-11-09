<?php
declare(strict_types=1);


/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
require_once __DIR__ . '/worker-photo-core.php';
require_once __DIR__ . '/hu-live-launch.php';
require_once __DIR__ . '/image-upload-context.php';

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
        $account = huLiveLaunchEnabled() ? huLiveLaunchAccount(['master','worker','megrendelo']) : workerCurrentAccount();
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
    header('X-Robots-Tag: '.($preview?'noindex, nofollow':'index, follow, max-image-preview:large'));
    header('Content-Disposition: inline; filename="' . basename($row['file']) . '"');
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
    if (isset($_GET['references'])) {
        if (!workerAccountStartSession() || !($owner = huLiveLaunchEnabled() ? huLiveLaunchAccount(['master','worker','megrendelo']) : workerCurrentAccount('worker')) || ($owner['verified']??false)!==true) {
            workerPhotoJson(401, ['error'=>'A privát referenciaképekhez be kell jelentkezni.']);
        }
        $items = workerPhotoWithManifest(static function(array &$rows)use($owner):array{
            $out=[];
            foreach ($rows as $row) if (hash_equals($row['accountId'],$owner['id']) && ($row['purpose']??'profile')==='reference') {
                $out[]=['photoId'=>$row['photoId'],'filename'=>basename($row['file']),
                    'url'=>'/php/worker-photo.php?preview='.rawurlencode($row['photoId'])];
            }
            return [$out,false];
        });
        if (!is_array($items)) workerPhotoJson(503,['error'=>'A privát képtár nem érhető el.']);
        workerPhotoJson(200,['items'=>$items]);
    }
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
$account = huLiveLaunchEnabled() ? huLiveLaunchAccount(['master','worker','megrendelo']) : workerCurrentAccount();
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
if (($_GET['action']??'')==='remove-reference') {
    $id = is_string($_POST['photoId']??null)?$_POST['photoId']:'';
    if (!workerPhotoOpaqueIdValid($id)) workerPhotoJson(404,['error'=>'A referenciakép nem található.']);
    $removed = workerPhotoWithManifest(static function(array &$rows)use($id,$account):array{
        foreach($rows as $key=>$row) if($row['photoId']===$id&&hash_equals($row['accountId'],$account['id'])
            &&($row['purpose']??'profile')==='reference') {
            unset($rows[$key]);$rows=array_values($rows);return [$row,true];
        }
        return [null,false];
    });
    if (!is_array($removed)) workerPhotoJson(404,['error'=>'A referenciakép nem található.']);
    $root=workerPhotoPrivateDirectory();
    if($root!==null) {
        @unlink($root.'/'.$id.'.webp');
        if(!is_link($root.'/'.$id)) {
            foreach(glob($root.'/'.$id.'/*.webp')?:[]as$file)@unlink($file);
            @rmdir($root.'/'.$id);
        }
    }
    workerPhotoJson(200,['ok'=>true]);
}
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
    $relativeFile = $photoId . '.webp';
    $metadata = json_decode((string)($_POST['imageMetadata'] ?? '{}'), true);
    if (!is_array($metadata)) throw new InvalidArgumentException('Invalid image metadata.');
    $context = imageUploadContext($metadata, 'worker');
    if ($context !== null) {
        if (!mkdir($directory . '/' . $photoId, 0700)) throw new RuntimeException('Private image directory unavailable.');
        $relativeFile = $photoId . '/' . ImageOptimizer::filename('worker', $context);
    }
    $finalPath = $directory . DIRECTORY_SEPARATOR . $relativeFile;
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
        'file' => $relativeFile,
        'sha256' => hash('sha256', $webp),
        'size' => strlen($webp),
        'createdAt' => gmdate('c'),
        'purpose' => ($_GET['kind'] ?? '') === 'reference' ? 'reference' : 'profile',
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
        if ($context !== null) @rmdir($directory.'/'.$photoId);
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
    if (isset($photoId, $context) && $context !== null) @rmdir($directory.'/'.$photoId);
    workerPhotoJson(503, ['error' => 'A privát képtárhely nem érhető el. A képet nem mentettük el.']);
}

workerPhotoJson(201, ['ok' => true, 'photoId' => $photoId,
    'filename'=>basename($relativeFile), 'filenamePending'=>$context===null]);