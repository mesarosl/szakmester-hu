<?php
declare(strict_types=1);
// CLI only. Never deploy a web-accessible database mutation endpoint.
if (PHP_SAPI!=='cli') { http_response_code(404); exit; }
require_once __DIR__.'/CategorySeeder.php';
try {
    if ($argc!==3 || $argv[1]!=='--apply' || $argv[2]!=='szakmester.hu') throw new RuntimeException('Use --apply szakmester.hu for the central database only.');
    $connection=parse_url((string)getenv('DATABASE_URL'));
    if (!is_array($connection) || !in_array($connection['scheme'] ?? '',['postgres','postgresql'],true)) throw new RuntimeException('Central PostgreSQL configuration is required.');
    $host=$connection['host'] ?? ''; $database=rawurldecode(ltrim($connection['path'] ?? '', '/'));
    if (!$host || !$database || preg_match('/[;\s]/',$host.$database)) throw new RuntimeException('Invalid central connection configuration.');
    parse_str($connection['query'] ?? '',$options);
    $ssl=$options['sslmode'] ?? 'prefer';
    if (!in_array($ssl,['disable','allow','prefer','require','verify-ca','verify-full'],true)) throw new RuntimeException('Invalid SSL mode.');
    $db=new PDO('pgsql:host='.$host.';port='.(int)($connection['port'] ?? 5432).';dbname='.$database.';sslmode='.$ssl,
        rawurldecode($connection['user'] ?? ''),rawurldecode($connection['pass'] ?? ''),
        [PDO::ATTR_ERRMODE=>PDO::ERRMODE_EXCEPTION,PDO::ATTR_EMULATE_PREPARES=>false]);
    $payload=json_decode((string)file_get_contents(__DIR__.'/payload.json'),true,512,JSON_THROW_ON_ERROR);
    echo json_encode(\Szakmester\CategoryExtension\CategorySeeder::seed($db,$payload,$argv[2]),JSON_THROW_ON_ERROR)."\n";
} catch (Throwable $error) {
    // Never emit the connection URI, credentials or PDO diagnostic parameters.
    fwrite(STDERR,'Central seed failed ('.get_class($error)."); transaction rolled back.\n");
    exit(1);
}
