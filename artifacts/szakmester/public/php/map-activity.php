<?php
declare(strict_types=1);


/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, private');
header('X-Content-Type-Options: nosniff');
header('X-Robots-Tag: noindex');
if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'GET') {
    http_response_code(405);
    header('Allow: GET');
    echo '{"error":"GET szükséges."}';
    exit;
}
$host = strtolower(explode(':', $_SERVER['HTTP_HOST'] ?? '', 2)[0]);
if (!in_array($host, ['szakmester.hu','www.szakmester.hu'], true)) {
    http_response_code(404);
    echo '{"error":"COUNTRY_SCOPE"}';
    exit;
}

/** Shared locks prevent counting a partially replaced or currently written store. */
function huMapReadRows(string $path, bool $missingIsEmpty): array {
    if (!is_file($path)) {
        if ($missingIsEmpty) return [];
        throw new RuntimeException('PUBLIC_STORE_UNAVAILABLE');
    }
    $handle = @fopen($path, 'rb');
    if (!$handle || !flock($handle, LOCK_SH | LOCK_NB)) {
        if ($handle) fclose($handle);
        throw new RuntimeException('PROFILE_READ_BUSY');
    }
    try {
        ProfileReadGuard::budget((int)(fstat($handle)['size'] ?? 0));
        $raw = stream_get_contents($handle, 5 * 1024 * 1024 + 1);
    } finally {
        flock($handle, LOCK_UN);
        fclose($handle);
    }
    if (!is_string($raw) || strlen($raw) > 5 * 1024 * 1024) throw new RuntimeException('PUBLIC_STORE_SIZE');
    $rows = json_decode($raw, true, 512, JSON_THROW_ON_ERROR);
    if (!is_array($rows) || !array_is_list($rows)) throw new RuntimeException('PUBLIC_STORE_INVALID');
    return $rows;
}

$slot = null;
try {
    define('HU_PUBLIC_MASTERS_LIBRARY_ONLY', true);
    define('PUBLIC_WORKERS_TEST_MODE', true);
    require_once __DIR__.'/hu-public-masters.php';
    require_once __DIR__.'/public-workers.php';
    require_once __DIR__.'/hu-public-jobs.php';
    require_once __DIR__.'/map-activity-core.php';
    require_once __DIR__.'/map-activity-demos.php';
    require_once __DIR__.'/master-map-statistics.php';
    $directory = workerAccountStorageDirectory();
    if ($directory !== null) $slot = ProfileReadGuard::admit($directory);
    $masters = huPublicPublishedRecords();
    $population = ProfileReadGuard::json(dirname(__DIR__).'/data/hu-largest-settlements.json', 128*1024);
    $demos = huMapPublicDemoRows(dirname(__DIR__));
    $masterStats = huMasterMapStatistics(array_merge($masters,$demos['masters']), publicWorkerCountyNames(), $population, time());
    if (($_GET['view']??'') === 'master-stats') {
        echo json_encode(['masterStats'=>$masterStats], JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR);
        return;
    }
    $countries = publicWorkerAllowedCountries();
    if ($countries === null) throw new RuntimeException('COUNTRY_CATALOG_UNAVAILABLE');
    $workers = [];
    foreach (huMapReadRows(dirname(__DIR__).'/admin-data/approved-workers.json', true) as $row) {
        if (!is_array($row)) continue;
        $public = projectPublicWorker($row, $countries, 'HU', false);
        if ($public !== null) $workers[] = $public;
    }
    // Public map counts never disclose first-day, private or local-only jobs.
    $jobs = huPublicJobProjection(
        huMapReadRows(dirname(__DIR__).'/data/jobs-munkaborze.json', false),
        time(), false, null
    );
    $demos=huMapPublicDemoRows(dirname(__DIR__));
    $summary = huMapActivitySummary(array_merge($masters,$demos['masters']), array_merge($workers,$demos['workers']), $jobs, publicWorkerCountyNames());
    $summary['masterStats'] = $masterStats;
    http_response_code(200);
    header('Cache-Control: no-store, private');
    echo json_encode($summary, JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR);
} catch (Throwable $error) {
    http_response_code(503);
    header('Cache-Control: no-store, private');
    echo '{"error":"A térképes összesítés átmenetileg nem érhető el. Kérjük, próbálja újra."}';
} finally {
    if (is_resource($slot)) {
        flock($slot, LOCK_UN);
        fclose($slot);
    }
}
