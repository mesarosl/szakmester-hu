<?php
declare(strict_types=1);
require_once __DIR__.'/schema.php';
function invoice_test(bool $ok, string $label): void { if (!$ok) throw new RuntimeException($label); }
$u = parse_url(getenv('DATABASE_URL'));
$schema = 'invoice_test_'.bin2hex(random_bytes(8));
try {
    $db = new PDO('pgsql:host='.$u['host'].';port='.($u['port'] ?? 5432).';dbname='.ltrim($u['path'], '/'),
        rawurldecode($u['user'] ?? ''), rawurldecode($u['pass'] ?? ''), [PDO::ATTR_ERRMODE=>PDO::ERRMODE_EXCEPTION]);
    $db->exec('CREATE SCHEMA '.$schema);
    $db->exec('SET search_path TO '.$schema);
    $db->exec("CREATE TABLE regional_masters (
        id VARCHAR(30) PRIMARY KEY, country_code VARCHAR(2), package VARCHAR(30), is_approved INTEGER DEFAULT 0,
        company_name TEXT, tax_number TEXT, registration_number TEXT, billing_address TEXT, secondary_email TEXT,
        contract_end TIMESTAMP WITH TIME ZONE, contract_days INTEGER, existing_note TEXT
    )");
    $map = ['table'=>'regional_masters', 'paid_column'=>'package', 'paid_values'=>['profi','maximalista'],
        'approval_column'=>'is_approved', 'country_column'=>'country_code',
        'fields'=>['id'=>'id', 'company_name'=>'company_name', 'tax_number'=>'tax_number',
            'business_registration_number'=>'registration_number', 'billing_address'=>'billing_address',
            'secondary_email'=>'secondary_email', 'contract_end'=>'contract_end', 'contract_days'=>'contract_days']];
    $maps = ['hu'=>$map, 'ro'=>$map];
    // Existing historical rows keep their NULL approval date and their original content.
    $db->exec("INSERT INTO regional_masters (id,country_code,package,is_approved,existing_note) VALUES ('historical','hu','profi',1,'keep')");
    adr_invoice_schema($db, $maps);
    adr_invoice_schema($db, $maps);
    invoice_test($db->query("SELECT existing_note FROM regional_masters WHERE id='historical'")->fetchColumn() === 'keep', 'Existing rows preserved');
    invoice_test($db->query("SELECT approved_at FROM regional_masters WHERE id='historical'")->fetchColumn() === null, 'No fabricated historical date');
    $s = $db->prepare("INSERT INTO regional_masters (id,country_code,package,is_approved,company_name,tax_number,registration_number,billing_address,secondary_email,contract_days)
        VALUES (?,? ,?,0,'Árvíztűrő Mester Kft.','TEST-TAX','TEST-REG','Test-only billing address','secondary@example.invalid',365)");
    foreach ([['hu-paid','hu','profi'],['ro-paid','ro','maximalista'],['hu-free','hu','free'],['hu-failed','hu','profi'],['hu-uncertain','hu','profi'],['hu-change','hu','profi']] as $row) $s->execute($row);
    $db->exec("UPDATE regional_masters SET is_approved=1 WHERE id <> 'historical'");
    invoice_test($db->query("SELECT approved_at FROM regional_masters WHERE id='hu-free'")->fetchColumn() === null, 'Free profile has no automated billing timestamp');
    invoice_test(is_string($db->query("SELECT approved_at FROM regional_masters WHERE id='hu-paid'")->fetchColumn()), 'Approval transition stamped automatically');
    $engine = new AdriaInvoiceEngine($db, $maps);
    $profiles = $engine->profiles('hu');
    invoice_test(count($profiles) === 5 && !in_array('hu-free', array_column($profiles,'id')), 'Paid master profiles only; country isolated');
    $count = 0;
    $sender = function(array $m) use (&$count): void {
        $count++;
        invoice_test($m['to'] === 'szamla@szakmester.hu' && $m['cc'] === 'secondary@example.invalid', 'Fixed To and real secondary CC');
        invoice_test($m['subject'] === 'ADRIA GROUP BILLING - HIVATALOS REKLÁM SZÁMLA ADATOK - HU - ÁRVÍZTŰRŐ MESTER KFT.', 'Exact uppercase Unicode subject');
        foreach (['REKLÁM KEZDETE:', 'REKLÁM VÉGE:', 'CÉG HIVATALOS ADATAI', 'TEST-TAX', 'TEST-REG', 'Test-only billing address'] as $text) invoice_test(str_contains($m['body'],$text),'Exact company and contract data');
    };
    $first = $engine->issue('hu','hu-paid',$sender);
    $second = $engine->issue('hu','hu-paid',$sender);
    invoice_test($first['invoice_status'] === 'green' && $second['already_sent'] && $count === 1,'One SMTP acceptance; double-click/reload never resends');
    foreach ([['ro','hu-paid'],['hu','hu-free'],['hu','historical']] as [$country,$id]) {
        try { $engine->issue($country,$id,$sender); throw new RuntimeException('Forbidden invoice accepted'); }
        catch (InvalidArgumentException) {}
    }
    invoice_test($count === 1,'Foreign/free/incomplete profiles never reach SMTP');
    try { $engine->issue('hu','hu-failed',fn() => throw new AdriaInvoiceNotSent('No connection')); }
    catch (RuntimeException) {}
    invoice_test($db->query("SELECT invoice_status FROM regional_masters WHERE id='hu-failed'")->fetchColumn() === 'red','Known SMTP failure stays red');
    $engine->issue('hu','hu-failed',static fn() => null);
    try { $engine->issue('hu','hu-uncertain',fn() => throw new RuntimeException('Acceptance uncertain')); }
    catch (RuntimeException) {}
    try { $engine->issue('hu','hu-uncertain',$sender); throw new RuntimeException('Ambiguous message resent'); }
    catch (InvalidArgumentException) {}
    invoice_test($count === 1,'Ambiguous send blocks repeats');
    $record = array_values(array_filter($engine->profiles('hu'),fn($r) => $r['id']==='hu-uncertain'))[0];
    invoice_test(!$record['can_send'] && $record['invoice_status'] === 'red','UI reflects uncertain dispatch');
    // Concurrent contract changes cannot turn the new contract green using the old accepted e-mail.
    try { $engine->issue('hu','hu-change',function() use ($db): void { $db->exec("UPDATE regional_masters SET contract_days=730 WHERE id='hu-change'"); }); }
    catch (RuntimeException) {}
    invoice_test($db->query("SELECT invoice_status FROM regional_masters WHERE id='hu-change'")->fetchColumn() === 'red','Changed contract remains red');
    $before = $db->query("SELECT approved_at FROM regional_masters WHERE id='hu-paid'")->fetchColumn();
    $db->exec("UPDATE regional_masters SET existing_note='edited' WHERE id='hu-paid'");
    invoice_test($db->query("SELECT approved_at FROM regional_masters WHERE id='hu-paid'")->fetchColumn() === $before,'Ordinary edits preserve original approval');
    $db->exec("UPDATE regional_masters SET is_approved=0 WHERE id='hu-paid'");
    $db->exec("UPDATE regional_masters SET is_approved=1 WHERE id='hu-paid'");
    invoice_test($db->query("SELECT invoice_status FROM regional_masters WHERE id='hu-paid'")->fetchColumn() === 'red','Reapproval resets new billing cycle');
    $bad = $map; $bad['table']='worker_profiles';
    try { new AdriaInvoiceEngine($db,['hu'=>$bad]); throw new RuntimeException('Worker table accepted'); }
    catch (InvalidArgumentException) {}
    $db->exec("UPDATE regional_masters SET secondary_email=E'bad\\r\\nBcc: injected' WHERE id='ro-paid'");
    try { $engine->issue('ro','ro-paid',$sender); throw new RuntimeException('Header injection accepted'); }
    catch (InvalidArgumentException) {}
    echo "PASS: actual disposable SQL migrations, paid-only country isolation, automatic approval timestamps, original data preservation, exact To/CC/Unicode subject, contract dates, green-after-acceptance, idempotency, SMTP failure/uncertainty, reapproval and injection guards. No real e-mail sent.\n";
} catch (Throwable $e) {
    fwrite(STDERR, 'Invoice fixture failed: '.(isset($db) ? $e->getMessage() : 'SQL fixture unavailable')."\n"); exit(1);
} finally {
    if (isset($db)) $db->exec('DROP SCHEMA IF EXISTS '.$schema.' CASCADE');
}
