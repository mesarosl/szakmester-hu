<?php
declare(strict_types=1);
require_once __DIR__.'/ShopProductGroupSeeder.php';
use Szakmester\ShopCatalog\ShopProductGroupSeeder as Seeder;

function check(bool $condition, string $message): void {
    if (!$condition) throw new RuntimeException($message);
}
function rejected(callable $operation): void {
    try { $operation(); } catch (InvalidArgumentException|RuntimeException $error) { return; }
    throw new RuntimeException('INVALID_INPUT_WAS_ACCEPTED');
}
$payload = Seeder::approved();
$dictionary = Seeder::dictionary($payload);
check(count($dictionary)===210, 'COUNT');
check(count(array_unique(array_column($dictionary,'seed_key')))===210,'KEYS');
check($dictionary[0]['name']==='GURULÓÁLLVÁNYOK','FIRST');
check($dictionary[99]['name']==='FALHORONYMARÓK','RENTAL_LAST');
check($dictionary[100]['name']==='ALKALMI VIRÁGCSOKROK','SALE_FIRST');
check($dictionary[209]['name']==='POP SZEGECS FOGÓK','LAST');
check($dictionary[85]['name']==='SVEJCI SZIIVATTYÚK','SOURCE_SPELLING');
check($dictionary[125]['name']==='REPTÉR CSÖVEK','SOURCE_SPELLING');
$lowercase=$payload; $lowercase['blocks'][0]['categories'][0]='Gurulóállványok';
rejected(fn()=>Seeder::dictionary($lowercase));
$missing=$payload; array_pop($missing['blocks'][9]['categories']);
rejected(fn()=>Seeder::dictionary($missing));
$mixed=$payload; $mixed['blocks'][6]['transaction_type']='RENTAL';
rejected(fn()=>Seeder::dictionary($mixed));
$duplicate=$payload; $duplicate['blocks'][0]['categories'][1]=$duplicate['blocks'][0]['categories'][0];
rejected(fn()=>Seeder::dictionary($duplicate));
echo "Payload: exact counts, branch boundaries, uppercase, source spelling and invalid-input checks passed.\n";

if (($argv[1] ?? '') !== '--development-integration') exit;
// Uses an isolated disposable schema in development, never a production connection.
if (getenv('REPLIT_DEPLOYMENT') || getenv('NODE_ENV')==='production') {
    throw new RuntimeException('DEVELOPMENT_ONLY_TEST');
}
$url=parse_url((string)getenv('DATABASE_URL'));
if (!is_array($url) || !in_array($url['scheme'] ?? '',['postgres','postgresql'],true)) {
    throw new RuntimeException('DEVELOPMENT_POSTGRES_REQUIRED');
}
$host=$url['host'] ?? '';
$database=rawurldecode(ltrim($url['path'] ?? '', '/'));
if (!$host || !$database || preg_match('/[;\s]/',$host.$database)) {
    throw new RuntimeException('INVALID_TEST_CONNECTION');
}
parse_str($url['query'] ?? '',$options);
$ssl=$options['sslmode'] ?? 'prefer';
if (!in_array($ssl,['disable','allow','prefer','require','verify-ca','verify-full'],true)) {
    throw new RuntimeException('INVALID_SSL_MODE');
}
$schema='shop_catalog_test_'.bin2hex(random_bytes(8));
$db=null;
try {
    $db=new PDO('pgsql:host='.$host.';port='.(int)($url['port'] ?? 5432).';dbname='.$database.';sslmode='.$ssl,
        rawurldecode($url['user'] ?? ''),rawurldecode($url['pass'] ?? ''),
        [PDO::ATTR_ERRMODE=>PDO::ERRMODE_EXCEPTION,PDO::ATTR_EMULATE_PREPARES=>false]);
    $db->exec('CREATE SCHEMA '.$schema);
    $db->exec('SET search_path TO '.$schema);
    $db->exec(Seeder::schema('pgsql'));
    $db->exec("INSERT INTO shop_product_groups(seed_key,name,transaction_type,main_block,sort_order) VALUES ('EXISTING_OWNER_CATEGORY','MEGLÉVŐ KATEGÓRIA','SALE','MEGLÉVŐ FŐCSOPORT',500)");
    $legacy=$db->query("SELECT * FROM shop_product_groups WHERE seed_key='EXISTING_OWNER_CATEGORY'")->fetch(PDO::FETCH_ASSOC);
    $first=Seeder::seed($db,$payload,'szakmester.hu');
    check($first['inserted']===210 && $first['already_present']===0,'FIRST_INSERT');
    $again=Seeder::seed($db,$payload,'szakmester.hu');
    check($again['inserted']===0 && $again['already_present']===210,'IDEMPOTENCE');
    $persisted=$db->query("SELECT name,transaction_type,main_block,sort_order FROM shop_product_groups WHERE seed_key <> 'EXISTING_OWNER_CATEGORY' ORDER BY seed_key")->fetchAll(PDO::FETCH_ASSOC);
    foreach ($dictionary as $index=>$expected) {
        foreach (['name','transaction_type','main_block','sort_order'] as $field) {
            check((string)$persisted[$index][$field]===(string)$expected[$field],'ROUND_TRIP_'.$field);
        }
    }
    check($db->query("SELECT * FROM shop_product_groups WHERE seed_key='EXISTING_OWNER_CATEGORY'")->fetch(PDO::FETCH_ASSOC)===$legacy,'LEGACY_PRESERVED');
    rejected(fn()=>Seeder::seed($db,$payload,'fachmeister.eu'));
    $db->exec("DELETE FROM shop_product_groups WHERE seed_key IN ('SHOP210_001','SHOP210_002','SHOP210_003')");
    $db->exec("UPDATE shop_product_groups SET name='OWNER_EDITED' WHERE seed_key='SHOP210_210'");
    $before=$db->query('SELECT * FROM shop_product_groups ORDER BY id')->fetchAll(PDO::FETCH_ASSOC);
    rejected(fn()=>Seeder::seed($db,$payload,'szakmester.hu'));
    $after=$db->query('SELECT * FROM shop_product_groups ORDER BY id')->fetchAll(PDO::FETCH_ASSOC);
    check($before===$after,'LATE_CONFLICT_FULL_ROLLBACK');
    echo "Development SQL: 210 inserts, idempotent rerun, full UTF-8 round trip, existing-row preservation, satellite rejection and late-conflict rollback passed.\n";
} catch (PDOException $error) {
    // Never print a DSN, user, password or PDO diagnostic string.
    fwrite(STDERR,"Development integration test failed: SQL error.\n");
    exit(1);
} finally {
    if ($db instanceof PDO) {
        if ($db->inTransaction()) $db->rollBack();
        $db->exec('SET search_path TO public');
        $db->exec('DROP SCHEMA IF EXISTS '.$schema.' CASCADE');
        echo "Disposable development test schema removed.\n";
    }
}
