<?php
declare(strict_types=1);
// CLI only: no public mutation endpoint and no implicit connection to development SQL.
if (PHP_SAPI !== 'cli') { http_response_code(404); exit; }
require_once __DIR__.'/ShopProductGroupSeeder.php';
try {
    $payload = \Szakmester\ShopCatalog\ShopProductGroupSeeder::approved();
    if ($argc === 2 && $argv[1] === '--validate') {
        $rows = \Szakmester\ShopCatalog\ShopProductGroupSeeder::dictionary($payload);
        echo json_encode(['ok'=>true,'categories'=>count($rows),'rental'=>100,'sale'=>110,'blocks'=>10])."\n";
        exit;
    }
    if ($argc !== 5 || $argv[1] !== '--apply' || $argv[2] !== 'szakmester.hu'
        || $argv[3] !== '--connection-file' || !is_file($argv[4])
        || !str_starts_with($argv[4], '/') || is_link($argv[4])) {
        throw new RuntimeException('EXPLICIT_PRIMARY_CONNECTION_REQUIRED');
    }
    // Owner-controlled private bootstrap must return the existing primary PDO connection.
    // Never read a Replit DATABASE_URL implicitly or select a satellite database.
    $db = require $argv[4];
    if (!$db instanceof PDO) throw new RuntimeException('VERIFIED_CENTRAL_PDO_REQUIRED');
    echo json_encode(\Szakmester\ShopCatalog\ShopProductGroupSeeder::seed($db,$payload,$argv[2]),JSON_THROW_ON_ERROR)."\n";
} catch (Throwable $error) {
    // PDO messages may contain connection details: never emit them.
    $reason = $error instanceof PDOException ? 'SQL_OPERATION_FAILED' : 'CONFIG_OR_CATALOG_VALIDATION_FAILED';
    fwrite(STDERR,json_encode(['ok'=>false,'reason'=>$reason])."\n");
    exit(1);
}
