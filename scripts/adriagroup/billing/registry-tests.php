<?php
declare(strict_types=1);
require_once __DIR__.'/registry.php';
function registry_test(bool $ok, string $label): void { if (!$ok) throw new RuntimeException($label); }
$u = parse_url(getenv('DATABASE_URL'));
$schema = 'registry_test_'.bin2hex(random_bytes(8));
try {
    $db = new PDO('pgsql:host='.$u['host'].';port='.($u['port']??5432).';dbname='.ltrim($u['path'],'/'),
        rawurldecode($u['user']??''), rawurldecode($u['pass']??''), [PDO::ATTR_ERRMODE=>PDO::ERRMODE_EXCEPTION]);
    $db->exec('CREATE SCHEMA '.$schema);
    $db->exec('SET search_path TO '.$schema);
    adr_invoice_registry_schema($db);
    adr_invoice_registry_schema($db);
    $engine = new AdriaInvoiceEngine($db, adr_invoice_registry_maps(['hu','ro']));
    registry_test($engine->profiles('hu')===[], 'Actual empty SQL list');
    $q = $db->prepare("INSERT INTO adria_invoice_profiles
        (country_code,profile_id,billing_type,is_approved,company_name,tax_number,business_registration_number,billing_address,secondary_email,approved_at,contract_days)
        VALUES (?,?,?,?,'TEST ONLY','TEST-TAX','TEST-REG','TEST ADDRESS','test@example.invalid',?,365)");
    foreach ([
        ['hu','same-id','paid',1,'2026-10-18T10:00:00Z'],
        ['ro','same-id','paid',1,'2026-10-18T11:00:00Z'],
        ['hu','gift-profi','not_billable',1,null],
        ['hu','unapproved','paid',0,null],
        ['hu','historical','paid',1,null],
    ] as $row) $q->execute($row);
    $profiles = $engine->profiles('hu');
    registry_test(count($profiles)===3, 'Gift/free entries excluded');
    $indexed = array_column($profiles,null,'id');
    registry_test($indexed['same-id']['can_send'] && !$indexed['unapproved']['can_send'] && !$indexed['historical']['can_send'], 'Approval and historical date guards');
    registry_test($indexed['historical']['approved_at']===null, 'No invented approval date');
    $sent = 0;
    $sender = static function() use (&$sent): void { ++$sent; }; // No SMTP instantiated.
    $engine->issue('hu','same-id',$sender);
    $engine->issue('hu','same-id',$sender);
    registry_test($sent===1, 'Idempotent dispatch');
    registry_test($engine->profiles('ro')[0]['invoice_status']==='red', 'Same ID in other country unchanged');
    try { $engine->issue('hu','gift-profi',$sender); throw new RuntimeException('Gift accepted'); }
    catch (InvalidArgumentException) {}
    registry_test($sent===1, 'Gift never reaches sender');
    try { adr_invoice_registry_maps(['hu','hu; DROP TABLE']); throw new RuntimeException('Bad country accepted'); }
    catch (InvalidArgumentException) {}
    echo "PASS: real isolated SQL ledger, repeatable provisioning, paid-only filtering, country isolation, approval/date guards and dispatch idempotency. No real mail.\n";
} catch (Throwable $e) {
    fwrite(STDERR, isset($db) ? 'Registry test failed: '.$e->getMessage()."\n" : "SQL test connection unavailable.\n");
    $failed = true;
} finally {
    if (isset($db)) $db->exec('DROP SCHEMA IF EXISTS '.$schema.' CASCADE');
}
if (!empty($failed)) exit(1);
