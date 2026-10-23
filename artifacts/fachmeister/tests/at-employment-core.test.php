<?php
declare(strict_types=1);
require_once dirname(__DIR__) . '/public/php/at-employment-core.php';

function check(bool $ok, string $message): void {
    if (!$ok) throw new RuntimeException($message);
}
function rejects(callable $run, string $message): void {
    try { $run(); } catch (DomainException | InvalidArgumentException $e) { return; }
    throw new RuntimeException($message);
}

$_SERVER['HTTP_HOST'] = 'www.fachmeister.eu';
$_GET = [];
check(atEmploymentHost() === 'www.fachmeister.eu', 'AT host');
check(count(atEmploymentCounties()) === 9 && in_array('Wien', atEmploymentCounties(), true), 'Nine Austrian states');
$_GET['market'] = 'de';
rejects(fn() => atEmploymentHost(), 'DE must not select the AT service');
$_GET = ['country' => 'DE'];
check(atEmploymentHost() === 'www.fachmeister.eu', 'Desired employment country must not change the fixed store');
$_GET = [];
foreach (['www.szakmester.hu', 'www.fachmeister.eu.evil.test', 'www.fachmeister.eu:443', 'localhost'] as $host) {
    $_SERVER['HTTP_HOST'] = $host;
    rejects(fn() => atEmploymentHost(), 'Untrusted host accepted');
}
$_SERVER['HTTP_HOST'] = 'www.fachmeister.eu';
$_SERVER['HTTPS'] = 'on';
$_SERVER['HTTP_ORIGIN'] = 'https://www.fachmeister.eu';
$_SERVER['HTTP_SEC_FETCH_SITE'] = 'same-origin';
check(atEmploymentSameOrigin(), 'Same origin');
foreach (['http://www.fachmeister.eu', 'https://fachmeister.eu', 'https://www.fachmeister.eu:444', 'https://www.fachmeister.eu/path',
    'https://www.fachmeister.eu/?x=1', 'https://user@www.fachmeister.eu', 'https://evil.test'] as $origin) {
    $_SERVER['HTTP_ORIGIN'] = $origin;
    check(!atEmploymentSameOrigin(), 'Bad origin accepted: ' . $origin);
}
$_SERVER['HTTP_ORIGIN'] = 'https://www.fachmeister.eu';
$_SERVER['HTTP_SEC_FETCH_SITE'] = 'cross-site';
check(!atEmploymentSameOrigin(), 'Cross-site request accepted');

$account = ['id' => 'test-account', 'sessionVersion' => 3, 'verified' => true,
    'country' => 'at', 'originDomain' => 'fachmeister.eu', 'role' => 'megrendelo'];
check(atEmploymentAccountMatches($account, 'test-account', 3), 'AT customer account must work');
foreach ([
    ['country' => 'de'], ['country' => 'hu'], ['originDomain' => 'szakmester.hu'], ['verified' => false],
    ['sessionVersion' => 4], ['id' => 'other-account'], ['role' => 'worker'],
] as $patch) check(!atEmploymentAccountMatches(array_merge($account, $patch), 'test-account', 3), 'Account boundary bypassed');
unset($account['country']);
check(!atEmploymentAccountMatches($account, 'test-account', 3), 'Unscoped legacy account accepted');

$now = (new DateTimeImmutable('2026-10-23T12:00:00+02:00'))->getTimestamp();
$catalog = ['categories' => [['slug' => 'tischler', 'name' => 'Tischler']],
    'subcategories' => [['parentSlug' => 'tischler', 'slug' => 'moebel', 'name' => 'Möbelbau']]];
$input = ['title' => 'Tischler gesucht', 'company' => 'Prüfbetrieb', 'description' => str_repeat('Tischlerarbeiten im Betrieb. ', 3),
    'city' => 'Wien', 'county' => 'Wien', 'category' => 'tischler', 'subcategory' => 'tischler/moebel',
    'workType' => 'full', 'positions' => '3', 'phone' => '+43 123 456789', 'email' => '',
    'consent' => true, 'expiresAt' => '2026-11-15'];
$draft = atEmploymentValidateOffer($input, $now, $catalog);
check($draft['country'] === 'AT' && $draft['positions'] === 3, 'Server-owned AT country, numeric positions');
foreach ([
    ['country' => 'DE'], ['county' => 'Budapest'], ['county' => 'Bayern'], ['positions' => 0], ['positions' => 1001],
    ['category' => 'unapproved'], ['subcategory' => 'tischler/missing'], ['subcategory' => 'other/moebel'],
    ['consent' => 'true'], ['phone' => '', 'email' => ''], ['email' => 'not-an-email'], ['workType' => 'side'],
    ['expiresAt' => '2026-02-31'], ['expiresAt' => '2026-10-22'], ['expiresAt' => '2027-10-23'],
    ['description' => '<script>invalid</script>'], ['title' => ['bad']],
] as $patch) rejects(fn() => atEmploymentValidateOffer(array_merge($input, $patch), $now, $catalog), 'Invalid offer accepted');

$state = ['version' => 1, 'country' => 'AT', 'offers' => []];
$row = atEmploymentSubmit($state, $draft + ['status' => 'approved', 'id' => 'injected', 'ownerId' => 'attacker'], 'owner', $now);
check($row['status'] === 'pending' && $row['ownerId'] === 'owner' && $row['id'] !== 'injected', 'Server fields overridden');
check(atEmploymentOfferPublic($row, $now) === null, 'Pending offer became public');
rejects(fn() => atEmploymentWithdraw($state, $row['id'], 'other-owner', $now), 'Wrong owner withdrew offer');
rejects(function () use (&$state, $row, $now, $catalog) {
    atEmploymentModerate($state, $row['id'], 'approve', str_repeat('0', 64), 'admin-at', $now, $catalog);
}, 'Stale moderation accepted');
atEmploymentModerate($state, $row['id'], 'approve', atEmploymentVersion($row), 'admin-at', $now, $catalog);
$approved = $state['offers'][$row['id']];
$public = atEmploymentOfferPublic($approved, $now);
check($public !== null && $public['country'] === 'AT', 'Approved offer not public');
check(!isset($public['ownerId'], $public['reviewedBy'], $public['createdTs']), 'Private metadata leaked');
check(atEmploymentOfferPublic(array_merge($approved, ['country' => 'DE']), $now) === null, 'Foreign offer public');
check(atEmploymentOfferPublic(array_merge($approved, ['consent' => false]), $now) === null, 'Consent bypass');
check(atEmploymentOfferPublic(array_merge($approved, ['expiresAt' => '2026-02-31']), $now) === null, 'Invalid date public');
check(atEmploymentOfferPublic($approved, $now + 100 * 86400) === null, 'Expired offer public');

$filters = atEmploymentFilters(['mode' => 'offers']);
$records = [];
for ($i = 0; $i < 25; $i++) {
    $records[] = array_merge($public, ['id' => 'row-' . str_pad((string)$i, 3, '0', STR_PAD_LEFT)]);
}
$records[] = array_merge($public, ['id' => 'demo', 'isTest' => true, 'positions' => 1000]);
$records[] = array_merge($public, ['id' => 'foreign', 'country' => 'DE', 'positions' => 1000]);
$result = atEmploymentSearch($records, $filters, $catalog, $now);
check($result['total'] === 26 && count($result['items']) === 20 && $result['hasMore'], '20-per-page contract');
check($result['stats']['total'] === 75 && $result['stats']['demoCount'] === 1, 'Position weighting/demo separation');
check($result['stats']['countyCounts']['Wien'] === 75 && $result['stats']['newCount'] === 75, 'Map statistics');
$next = atEmploymentSearch($records, atEmploymentFilters(['mode' => 'offers', 'offset' => 20]), $catalog, $now);
check(count($next['items']) === 6 && !$next['hasMore'], 'Final page');
check(!array_intersect(array_column($result['items'], 'id'), array_column($next['items'], 'id')), 'Overlapping pages');
$filtered = atEmploymentSearch($records, atEmploymentFilters(['mode' => 'offers', 'county' => 'Tirol']), $catalog, $now);
check($filtered['total'] === 0 && $filtered['stats']['total'] === 0, 'Map and list filter mismatch');
$filtered = atEmploymentSearch($records, atEmploymentFilters(['mode' => 'offers', 'search' => 'Wien Tischler', 'subcategory' => 'tischler/moebel']), $catalog, $now);
check($filtered['total'] === 26, 'Combined search/specialization');
foreach ([['county' => 'Budapest'], ['mode' => 'unknown'], ['offset' => -1], ['limit' => 50],
    ['country' => ['AT']], ['workType' => 'full,full']] as $bad) {
    rejects(fn() => atEmploymentFilters($bad), 'Invalid search filter accepted');
}
atEmploymentWithdraw($state, $row['id'], 'owner', $now);
check(atEmploymentOfferPublic($state['offers'][$row['id']], $now) === null, 'Withdrawn offer public');

require_once dirname(__DIR__) . '/public/php/at-employment-public-workers.php';
$worker = ['id' => 123, 'displayName' => 'Prüfbewerber', 'countryCode' => 'AT', 'status' => 'approved',
    'approved' => true, 'publicSearchConsent' => true, 'city' => 'Wien', 'county' => 'Wien',
    'categorySlugs' => ['tischler'], 'experienceCategorySlugs' => ['tischler'],
    'subcategories' => [['parentSlug' => 'tischler', 'slug' => 'moebel', 'name' => 'private injected name']],
    'workCountries' => ['AT', 'DE', 'invalid'], 'workCounties' => ['Wien', 'Budapest'],
    'workTypes' => ['full', 'side', 'invalid'], 'publicFields' => ['workTypes', 'workerStatus'],
    'workerStatus' => 'student', 'email' => 'private-account@example.test', 'phone' => '+43 999999999',
    'bio' => 'Private biography', 'birthDate' => '1990-01-01',
    'advertiserDetails' => ['contacts' => [
        ['country' => 'DE', 'consent' => true, 'email' => 'german-contact@example.test'],
        ['country' => 'AT', 'consent' => true, 'email' => 'public-contact@example.test'],
    ]]];
$workerPublic = atEmploymentPublicWorker($worker, $catalog);
check($workerPublic !== null, 'Approved AT worker projection');
$serialized = json_encode($workerPublic);
foreach (['private-account', '+43 999999999', 'Private biography', '1990-01-01', 'german-contact', 'private injected name'] as $private) {
    check(!str_contains($serialized, $private), 'Private/unapproved worker field exposed: ' . $private);
}
check($workerPublic['subcategories'][0]['name'] === 'Möbelbau', 'Specialty must use catalogue name');
check($workerPublic['publicContacts']['email'] === 'public-contact@example.test', 'AT public contact consent');
check($workerPublic['workCountries'] === ['AT', 'DE'] && $workerPublic['workCounties'] === ['Wien'], 'Work geography normalization');
check($workerPublic['workTypes'] === ['full', 'side'], 'Work type normalization');
foreach ([['countryCode' => 'DE'], ['publicSearchConsent' => false], ['status' => 'rejected', 'rejected' => true],
    ['status' => 'pending', 'approved' => false]] as $patch) {
    check(atEmploymentPublicWorker(array_merge($worker, $patch), $catalog) === null, 'Unapproved/foreign worker published');
}
$withoutConsent = $worker;
$withoutConsent['advertiserDetails']['contacts'][1]['consent'] = false;
check(atEmploymentPublicWorker($withoutConsent, $catalog)['publicContacts'] === ['phone' => '', 'email' => ''], 'Private AT contact exposed');
$seekers = atEmploymentSearch([$workerPublic], atEmploymentFilters(['professionMode' => 'experience',
    'category' => 'tischler', 'subcategory' => 'tischler/moebel', 'country' => 'AT', 'workCounty' => 'Wien',
    'workerStatus' => 'student', 'workType' => 'side']), $catalog, $now);
check($seekers['total'] === 1, 'Combined real worker metadata filters');

// Temporary CLI-only persistence exercise; no workspace or live account/profile files are touched.
$testRoot = sys_get_temp_dir() . '/at-employment-test-' . bin2hex(random_bytes(8));
mkdir($testRoot, 0700);
mkdir($testRoot . '/public', 0700);
$oldDocumentRoot = $_SERVER['DOCUMENT_ROOT'] ?? null;
$oldOverride = getenv('WORKER_ACCOUNT_TEST_STORAGE_DIR');
$_SERVER['DOCUMENT_ROOT'] = $testRoot . '/public';
putenv('WORKER_ACCOUNT_TEST_STORAGE_DIR=' . $testRoot . '/accounts');
try {
    atEmploymentStore(static function (&$stored) use ($draft, $now): void {
        atEmploymentSubmit($stored, $draft, 'owner', $now);
    }, true);
    $storedRows = atEmploymentStore(static fn(&$stored) => $stored['offers']);
    check(count($storedRows) === 1, 'AT offer not persisted');
    $offerPath = $testRoot . '/employment-at-data/offers.json';
    check(is_file($offerPath) && !is_dir($testRoot . '/employment-data'), 'HU storage must not be selected');
    check((fileperms($offerPath) & 0077) === 0, 'Private file permissions');
    $corrupt = '{"version":1,"country":"DE","offers":[]}';
    file_put_contents($offerPath, $corrupt);
    $failedClosed = false;
    try { atEmploymentStore(static function (&$stored): void { $stored['offers'] = []; }, true); }
    catch (RuntimeException $e) { $failedClosed = true; }
    check($failedClosed && file_get_contents($offerPath) === $corrupt, 'Corrupt/foreign store overwritten');
} finally {
    putenv($oldOverride === false ? 'WORKER_ACCOUNT_TEST_STORAGE_DIR' : 'WORKER_ACCOUNT_TEST_STORAGE_DIR=' . $oldOverride);
    if ($oldDocumentRoot === null) unset($_SERVER['DOCUMENT_ROOT']); else $_SERVER['DOCUMENT_ROOT'] = $oldDocumentRoot;
    foreach (glob($testRoot . '/employment-at-data/{*,.*}', GLOB_BRACE) ?: [] as $file) {
        if (is_file($file)) unlink($file);
    }
    foreach (['employment-at-data', 'accounts', 'public'] as $dir) {
        if (is_dir($testRoot . '/' . $dir)) rmdir($testRoot . '/' . $dir);
    }
    rmdir($testRoot);
}
echo "AT employment core: country/account/origin boundaries, validation, moderation, consent-safe public projection, expiry, filters, map statistics, pagination and isolated persistence passed.\n";
