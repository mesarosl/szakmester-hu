<?php
declare(strict_types=1);

// Pure in-memory contract checks: never open a user store or submit a live form.
require_once __DIR__ . '/../../artifacts/fachmeister/public/php/at-employment-core.php';

$checks = 0;
function expectAt(bool $condition, string $message): void
{
    global $checks;
    $checks++;
    if (!$condition) throw new RuntimeException($message);
}
function rejectsAt(callable $callback, string $message): void
{
    try {
        $callback();
    } catch (InvalidArgumentException | DomainException $e) {
        expectAt(true, $message);
        return;
    }
    expectAt(false, $message);
}

$now = (new DateTimeImmutable('2026-10-23 12:00:00', new DateTimeZone('Europe/Vienna')))->getTimestamp();
$catalog = [
    'categories' => [['slug' => 'elektriker', 'name' => 'Elektriker']],
    'subcategories' => [['parentSlug' => 'elektriker', 'slug' => 'installation', 'name' => 'Installation']],
];
$input = [
    'country' => 'AT', 'title' => 'Elektriker gesucht', 'company' => 'Vertragstest',
    'description' => str_repeat('In-memory Prüfung ohne Speicherung. ', 3),
    'city' => 'Wien', 'county' => 'Wien', 'category' => 'elektriker',
    'subcategory' => 'elektriker/installation', 'workType' => 'full', 'positions' => 2,
    'phone' => '', 'email' => 'test@example.invalid', 'consent' => true, 'expiresAt' => '2026-11-10',
];
$draft = atEmploymentValidateOffer($input, $now, $catalog);
expectAt($draft['country'] === 'AT' && $draft['positions'] === 2, 'Validated AT draft contract');
foreach ([
    ['country' => 'DE'], ['county' => 'Berlin'], ['category' => 'unknown'],
    ['subcategory' => 'unknown/installation'], ['consent' => false],
    ['positions' => 0], ['positions' => 1001], ['positions' => true],
    ['phone' => '', 'email' => ''], ['email' => 'invalid'], ['expiresAt' => '2026-10-22'],
    ['expiresAt' => '2027-03-01'], ['expiresAt' => '2026-11-31'],
] as $invalid) {
    rejectsAt(fn() => atEmploymentValidateOffer(array_replace($input, $invalid), $now, $catalog),
        'Reject invalid draft: ' . implode(',', array_keys($invalid)));
}

$public = $draft + [
    'id' => 'e_' . str_repeat('a', 32), 'status' => 'approved',
    'approvedAt' => gmdate('c', $now - 60), 'ownerId' => 'private-owner',
    'reviewedBy' => 'private-reviewer', 'privateNotes' => 'never public',
];
$projection = atEmploymentOfferPublic($public, $now);
expectAt(is_array($projection) && $projection['country'] === 'AT', 'Approved consenting offer is public');
expectAt(!array_intersect(['ownerId', 'reviewedBy', 'privateNotes'], array_keys($projection ?? [])),
    'Public projection does not leak ownership or review notes');
foreach ([
    ['country' => 'DE'], ['status' => 'pending'], ['status' => 'withdrawn'],
    ['status' => 'rejected'], ['consent' => false], ['county' => 'Berlin'],
    ['expiresAt' => '2026-10-22'], ['approvedAt' => gmdate('c', $now + 60)], ['id' => 'invalid'],
] as $hidden) {
    expectAt(atEmploymentOfferPublic(array_replace($public, $hidden), $now) === null,
        'Reject nonpublic record: ' . implode(',', array_keys($hidden)));
}

$state = ['version' => 1, 'country' => 'AT', 'offers' => []];
$submitted = atEmploymentSubmit($state, $draft, 'owner', $now);
expectAt(count($state['offers']) === 1 && $submitted['status'] === 'pending',
    'Submitting an offer never publishes without approval');
expectAt($submitted['ownerId'] === 'owner' && $submitted['country'] === 'AT',
    'Identity and storage country are assigned on the server');
expectAt(atEmploymentOfferPublic($submitted, $now) === null, 'Pending submissions remain private');
$unchanged = serialize($state);
rejectsAt(function () use (&$state, $submitted, $now): void {
    atEmploymentWithdraw($state, $submitted['id'], 'another-owner', $now + 1);
}, 'A different account cannot withdraw the offer');
expectAt(serialize($state) === $unchanged, 'A rejected cross-account mutation changes nothing');
$withdrawn = atEmploymentWithdraw($state, $submitted['id'], 'owner', $now + 2);
expectAt($withdrawn['status'] === 'withdrawn' && count($state['offers']) === 1,
    'Withdrawal retains the record rather than deleting another account record');
expectAt(atEmploymentOfferPublic($withdrawn, $now + 2) === null, 'Withdrawn offers are not public');

$account = [
    'id' => 'owner', 'sessionVersion' => 4, 'verified' => true, 'country' => 'at',
    'originDomain' => 'fachmeister.eu', 'role' => 'master',
];
expectAt(atEmploymentAccountMatches($account, 'owner', 4), 'Verified AT employer account');
foreach ([
    ['country' => 'de'], ['verified' => false], ['originDomain' => 'szakmester.hu'],
    ['id' => 'other-owner'], ['sessionVersion' => 3], ['role' => 'worker'],
] as $denied) {
    expectAt(!atEmploymentAccountMatches(array_replace($account, $denied), 'owner', 4),
        'Reject ineligible identity: ' . implode(',', array_keys($denied)));
}
$_SERVER['HTTP_HOST'] = 'www.fachmeister.eu';
$_GET = ['market' => 'at', 'country' => 'DE'];
expectAt(atEmploymentHost() === 'www.fachmeister.eu', 'Desired work-country does not change AT storage scope');
$_GET = ['market' => 'de'];
rejectsAt(fn() => atEmploymentHost(), 'Cannot select DE employer storage');
$_GET = [];
$_SERVER['HTTP_HOST'] = 'www.szakmester.hu';
rejectsAt(fn() => atEmploymentHost(), 'Cannot use AT employer service from another market host');

echo "PASS: $checks Austrian validation, country isolation, consent and public-projection checks; no persistent writes.\n";
