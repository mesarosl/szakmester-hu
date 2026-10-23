<?php
declare(strict_types=1);
define('AT_MAP_ACTIVITY_LIBRARY_ONLY', true);
require_once __DIR__ . '/../../artifacts/fachmeister/public/php/at-map-activity.php';

function at_activity_assert(bool $condition, string $message): void {
    if (!$condition) throw new RuntimeException($message);
}
$called = [];
$reader = static function (string $type) use (&$called): array {
    $called[] = $type;
    return ['status' => 200, 'body' => ['country' => 'AT', 'type' => $type, 'items' => [
        ['id' => '1', 'county' => 'Wien', 'title' => 'Public example'],
        ['id' => '1', 'county' => 'Wien', 'title' => 'Duplicate public ID'],
        ['id' => '2', 'county' => 'Niederosterreich'],
        ['id' => '3', 'county' => 'Unknown'],
    ]]];
};
$response = at_map_activity_response('GET', [], $reader);
at_activity_assert($called === ['masters', 'workers', 'jobs'], 'All three existing public listing projections are required.');
at_activity_assert($response['status'] === 200, 'Valid public response.');
at_activity_assert($response['body']['totals'] === ['masters' => 3, 'workers' => 3, 'jobs' => 3], 'Deduplicate IDs within each listing kind.');
at_activity_assert(count($response['body']['counties']) === 9, 'All nine Austrian states.');
$byName = array_column($response['body']['counties'], null, 'county');
at_activity_assert($byName['Wien']['masters'] === 1, 'State totals use the same projection.');
at_activity_assert($byName['Niederösterreich']['workers'] === 1, 'Accent-compatible stored state names.');
at_activity_assert($byName['Burgenland']['jobs'] === 0, 'Empty states remain selectable.');
at_activity_assert(!str_contains(json_encode($response), 'Public example'), 'Aggregates expose no profile fields.');
at_activity_assert(at_map_activity_response('POST', [], $reader)['status'] === 405, 'Read-only endpoint.');
at_activity_assert(at_map_activity_response('GET', ['country' => 'DE'], $reader)['status'] === 400, 'Austria only.');
foreach ([429, 503] as $status) {
    $failure = at_map_activity_response('GET', [], static fn(string $type): array => ['status' => $status]);
    at_activity_assert($failure['status'] === $status && !isset($failure['body']['totals']), 'Failures must never become fictional zero counts.');
}
$foreign = at_map_activity_response('GET', [], static fn(string $type): array =>
    ['status' => 200, 'body' => ['country' => 'DE', 'type' => $type, 'items' => []]]);
at_activity_assert($foreign['status'] === 503, 'Reject a foreign projection.');
echo "PASS: Austria-only public overview, region aggregation, duplicate protection, privacy, and explicit failure states.\n";
