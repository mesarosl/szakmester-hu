<?php
declare(strict_types=1);
require __DIR__.'/MasterB2BSeeder.php';
use Szakmester\MasterB2B\MasterB2BSeeder as Seeder;
function check($yes, string $label): void { if (!$yes) throw new RuntimeException($label); }
$rows = Seeder::dictionary(Seeder::approved());
check(count($rows) === 60, '60 categories');
check(in_array('BRIGÁD SZÁLLÁS (10+ FŐ)', array_column($rows,'name'), true), 'Approved encoding correction');
check(in_array('HELIKOPTERES ALJZATSIMÍTÁS', array_column($rows,'name'), true), 'Approved letter correction');
check(count(array_unique(array_column($rows,'seed_key'))) === 60, 'Unique stable keys');
foreach ($rows as $row) check(preg_match('/\p{Ll}/u',$row['name']) === 0, 'Uppercase');
$bad = Seeder::approved(); $bad['blocks'][0]['categories'][0] = 'kisbetű';
try { Seeder::dictionary($bad); throw new RuntimeException('Rejected lowercase missed'); } catch (InvalidArgumentException $ok) {}

$root = sys_get_temp_dir().'/b2b-quota-'.bin2hex(random_bytes(8));
mkdir($root.'/php',0700,true);mkdir($root.'/admin-data',0700);mkdir($root.'/data',0700);
copy(__DIR__.'/../../artifacts/szakmester/public/php/master-ads-eligibility.php',$root.'/php/eligibility.php');
require $root.'/php/eligibility.php';
try {
    $packages = [['email'=>'profi@example.invalid','tier'=>'profi','startsAt'=>'2020-01-01','endsAt'=>'2099-12-31'],
        ['email'=>'max@example.invalid','tier'=>'maximalista','startsAt'=>'2020-01-01','endsAt'=>'2099-12-31']];
    file_put_contents($root.'/admin-data/master-packages.json',json_encode($packages));
    $masters = [['email'=>'profi@example.invalid','isApproved'=>true],['email'=>'max@example.invalid','isApproved'=>true]];
    file_put_contents($root.'/data/masters.json',json_encode($masters));
    check(masterAdsLimit('profi@example.invalid')===3 && masterAdsLimit('max@example.invalid')===15, '3/15');
    check(masterAdsLimit('free@example.invalid')===0, 'Basic denied');
    check(masterAdsEligible(['ownerEmail'=>'profi@example.invalid']), 'Profi now eligible');
    check(!masterAdsEligible(['ownerEmail'=>'profi@example.invalid'], []), 'Unapproved master denied public');
    $items = [];
    for ($id=1;$id<=3;$id++) $items[]=['id'=>$id,'ownerEmail'=>'profi@example.invalid','status'=>$id===3?'pending':'approved'];
    check(count(masterAdsReservations($items,'profi@example.invalid'))===3,'Pending reservation');
    try {masterAdsAssertQuota($items,'profi@example.invalid');throw new RuntimeException('Fourth insertion allowed');} catch(RuntimeException $ok) {check(str_contains($ok->getMessage(),'kerete betelt'),'Fourth rejected');}
    masterAdsAssertQuota($items,'profi@example.invalid',3);
    $items[0]['status']='rejected';masterAdsAssertQuota($items,'profi@example.invalid');
    $items[0]['status']='approved';$items[0]['expiresAt']='2020-01-01';masterAdsAssertQuota($items,'profi@example.invalid');
    $max=[];for($id=1;$id<=15;$id++)$max[]=['id'=>$id,'ownerEmail'=>'max@example.invalid','status'=>'pending'];
    try {masterAdsAssertQuota($max,'max@example.invalid');throw new RuntimeException('Sixteenth allowed');} catch(RuntimeException $ok) {check(str_contains($ok->getMessage(),'kerete betelt'),'Sixteenth rejected');}
    $revoked=$packages;$revoked[0]['endsAt']='2020-01-01';
    check(masterAdsLimit('profi@example.invalid',$revoked)===0,'Expired package denied');
    check(masterAdsLimit('profi@example.invalid',array_merge($packages,[$packages[0]]))===0,'Ambiguous package denied');
    echo "PASS: 60 uppercase categories, approved corrections, 3/15 quotas, pending reservations, expiry, editing, rejection, basic and ambiguous package guards.\n";
} finally {
    unlink($root.'/admin-data/master-packages.json');unlink($root.'/data/masters.json');unlink($root.'/php/eligibility.php');
    rmdir($root.'/admin-data');rmdir($root.'/data');rmdir($root.'/php');rmdir($root);
}
if (in_array('--development-integration',$argv,true)) {
    // Explicit disposable development schema; never the external production database.
    $url=parse_url((string)getenv('DATABASE_URL'));
    if (!$url || !isset($url['host'])) throw new RuntimeException('DEVELOPMENT_SQL_REQUIRED');
    try {$db=new PDO('pgsql:host='.$url['host'].';port='.($url['port']??5432).';dbname='.ltrim($url['path'],'/'),rawurldecode($url['user']??''),rawurldecode($url['pass']??''),[PDO::ATTR_ERRMODE=>PDO::ERRMODE_EXCEPTION]);}
    catch(Throwable $error){throw new RuntimeException('DISPOSABLE_SQL_CONNECTION_FAILED');}
    $schema='b2b_test_'.bin2hex(random_bytes(8));$db->exec('CREATE SCHEMA '.$schema);
    try {
        $db->exec('SET search_path TO '.$schema);
        $db->exec(Seeder::schema('pgsql'));
        $db->exec("INSERT INTO master_b2b_categories(seed_key,name,ad_type,main_block,sort_order) VALUES('LEGACY','Régi saját kategória','team','Régi blokk',0)");
        $before=$db->query('SELECT * FROM master_b2b_categories')->fetchAll(PDO::FETCH_ASSOC);
        $result=Seeder::seed($db,Seeder::approved(),'szakmester.hu');
        check($result['inserted']===60 && $result['verified_categories']===60,'SQL append');
        check(Seeder::seed($db,Seeder::approved(),'szakmester.hu')['inserted']===0,'Idempotence');
        check($db->query("SELECT * FROM master_b2b_categories WHERE seed_key='LEGACY'")->fetchAll(PDO::FETCH_ASSOC)===$before,'Legacy preserved');
        require __DIR__.'/../../artifacts/szakmester/public/services/MasterB2BCatalog.php';
        check(count(MasterB2BCatalog::categories($db))===60,'Runtime SQL readback');
        $db->exec("UPDATE master_b2b_categories SET name='TULAJDONOSI MÓDOSÍTÁS' WHERE seed_key='MASTERB2B_001'");
        try{Seeder::seed($db,Seeder::approved(),'szakmester.hu');throw new RuntimeException('Conflict allowed');}catch(RuntimeException $ok){check($ok->getMessage()==='SEED_KEY_CONFLICT_NO_EXISTING_VALUE_OVERWRITTEN','Conflict rollback');}
        echo "PASS: disposable PostgreSQL 60-row append/readback, repeat-zero, existing-row preservation and conflicting value rollback. No live SQL changed.\n";
    } finally {$db->exec('SET search_path TO public');$db->exec('DROP SCHEMA '.$schema.' CASCADE');}
}
