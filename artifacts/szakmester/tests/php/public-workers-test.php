<?php
declare(strict_types=1);

define('PUBLIC_WORKERS_TEST_MODE', true);
require __DIR__ . '/../../public/php/public-workers.php';

function check(bool $condition, string $message): void {
    if (!$condition) {
        fwrite(STDERR, "FAIL: {$message}\n");
        exit(1);
    }
}

$countries = publicWorkerAllowedCountries();
check(is_array($countries), 'The work-country allowlist loads.');
$worker = [
    'id' => 12,
    'name' => 'Private Legal Name',
    'email' => 'private@example.test',
    'phone' => '+3612345678',
    'city' => 'Private City',
    'birthYear' => 1970,
    'workHistory' => 'Private notes',
    'isApproved' => true,
    'publicSearchConsent' => true,
    'publicProfileVersion' => 2,
    'displayName' => 'Munkakereső 12',
    'categorySlugs' => ['ablakos'],
    'subcategories' => [[
        'parentSlug' => 'ablakos',
        'slug' => 'ablak-csere',
        'name' => 'Ablak csere és beépítés',
    ]],
    'county' => 'Private County',
    'workTypes' => ['part', 'side'],
    'workerStatus' => 'student',
    'workCountries' => ['HU', 'AT'],
    'workCounties' => ['Pest'],
    'bio' => 'Ablakok javítását keresem.',
    'experienceDescription' => 'Két év szakmai tapasztalat.',
];

$projected = projectPublicWorker($worker, $countries);
check(is_array($projected), 'A newly approved opt-in profile projects.');
check($projected['displayName'] === 'Munkakereső 12', 'The chosen public display name is preserved.');
check($projected['county'] === 'Pest', 'Only a selected work county is projected, not the home county.');
foreach (['name', 'email', 'phone', 'city', 'birthYear', 'workHistory', 'isApproved', 'publicSearchConsent'] as $privateField) {
    check(!array_key_exists($privateField, $projected), "Private field {$privateField} is not exposed.");
}

$legacy = $worker;
unset($legacy['publicSearchConsent'], $legacy['publicProfileVersion']);
check(projectPublicWorker($legacy, $countries) === null, 'Legacy approved records do not become public by default.');
$notApproved = $worker;
$notApproved['isApproved'] = false;
check(projectPublicWorker($notApproved, $countries) === null, 'Pending profiles are never projected.');
$notOptedIn = $worker;
$notOptedIn['publicSearchConsent'] = false;
check(projectPublicWorker($notOptedIn, $countries) === null, 'Profiles without explicit opt-in are never projected.');
$badCountry = $worker;
$badCountry['workCountries'] = ['XX'];
check(projectPublicWorker($badCountry, $countries) === null, 'Unrecognized country codes are rejected.');
$export = projectApprovedWorkerExport([$worker, $legacy, $notApproved, $notOptedIn], $countries);
check(is_array($export) && count($export) === 1, 'The approved-data worker export excludes legacy, pending, and nonconsenting profiles.');
check(!array_key_exists('email', $export[0]) && !array_key_exists('phone', $export[0]) && !array_key_exists('name', $export[0]), 'The approved-data worker export applies the public privacy allowlist.');
check(projectApprovedWorkerExport(['unexpected' => $worker], $countries) === null, 'Malformed worker export data fails closed.');
$longPublicFields = $worker;
$longPublicFields['displayName'] = str_repeat('N', 95);
$longPublicFields['bio'] = str_repeat('b', 1200);
$longPublicProjection = projectPublicWorker($longPublicFields, $countries);
check(is_array($longPublicProjection), 'Public profiles within the expanded form limits remain publishable.');
check(mb_strlen($longPublicProjection['displayName'], 'UTF-8') === 95, 'Public display names retain the accepted 100-character form limit.');
check(mb_strlen($longPublicProjection['bio'], 'UTF-8') === 1200, 'Public bios retain the accepted 1500-character form limit.');

foreach ([
    'private@example.test',
    '+36 30 123 4567',
    'https://example.test/profile',
    'example.test',
    'Budapest Fő utca 12',
    '12 Main Street',
    '12 Main St.',
    'Main St. 12',
] as $unsafeAlias) {
    $legacyUnsafeAlias = $worker;
    $legacyUnsafeAlias['displayName'] = $unsafeAlias;
    check(
        projectPublicWorker($legacyUnsafeAlias, $countries) === null,
        "Legacy approved aliases containing contact/address data are hidden: {$unsafeAlias}."
    );
}

$filtered = filterPublicWorkers([$worker, $legacy, $notApproved], [
    'category' => 'ablakos',
    'subcategory' => 'ablak-csere',
    'country' => 'AT',
    'county' => 'Pest',
    'workType' => 'part',
    'workerStatus' => 'student',
    'search' => 'Ablak csere',
], $countries);
check($filtered['total'] === 1 && count($filtered['items']) === 1, 'All public filters match only the approved opt-in profile.');
check($filtered['items'][0] === $projected, 'The search endpoint response is exactly the privacy-filtered projection.');

$wrongCounty = filterPublicWorkers([$worker], ['county' => 'Vas'], $countries);
check($wrongCounty['total'] === 0, 'County filters match selected work counties, not the private home county.');
$unlimitedCounty = $worker;
$unlimitedCounty['workCounties'] = [];
$allHungary = filterPublicWorkers([$unlimitedCounty], ['county' => 'Vas'], $countries);
check($allHungary['total'] === 1, 'An empty county selection means any county when Hungary is a work country.');
$multiWorkTypes = parsePublicWorkerWorkTypes('full, part');
check($multiWorkTypes === ['full', 'part'], 'Comma-delimited work types parse as multiple validated values.');
check(parsePublicWorkerWorkTypes('') === [], 'An empty work-type filter disables that filter.');
check(parsePublicWorkerWorkTypes('full,,part') === null, 'Empty comma-delimited work-type values are rejected.');
check(parsePublicWorkerWorkTypes('full,full') === null, 'Duplicate work-type filters are rejected.');
check(parsePublicWorkerWorkTypes('full,part,side,occasional,full') === null, 'More than four work-type filters are rejected.');
check(parsePublicWorkerWorkTypes('remote') === null, 'Unsupported work-type filters are rejected.');
$orFiltered = filterPublicWorkers([$worker], ['workTypes' => ['full', 'side']], $countries);
check($orFiltered['total'] === 1, 'Multiple work-type filters use OR semantics.');
$limited = filterPublicWorkers(array_fill(0, 55, $worker), ['limit' => 200], $countries);
check($limited['total'] === 55 && count($limited['items']) === 50, 'The public result set is capped at 50 profiles.');

$localizedWorker = $worker;
$localizedWorker['publicProfileVersion'] = 3;
$localizedWorker['displayName'] = 'Ilona';
$localizedWorker['visibilityMode'] = 'named';
$localizedWorker['age'] = 26;
$localizedWorker['originCountry'] = 'HU';
$localizedWorker['careerChange'] = true;
$localizedWorker['iconId'] = 'worker-07';
$localizedWorker['bio'] = str_repeat('Magyar bemutatkozó és szakmai tapasztalati leírás. ', 6);
$localizedWorker['workCountries'] = ['HU', 'AT', 'DE'];
$localizedWorker['approvedMarkets'] = ['HU', 'AT', 'DE'];
$localizedWorker['approvedLocalizedBios'] = [
    'AT' => str_repeat('Deutsche Beschreibung und Berufserfahrung. ', 6),
    'DE' => str_repeat('Deutsche Beschreibung und Berufserfahrung. ', 6),
];
$localizedWorker['localizedBios'] = [
    'AT' => $localizedWorker['approvedLocalizedBios']['AT'],
    'DE' => $localizedWorker['approvedLocalizedBios']['DE'],
];
$localizedWorker['experienceCategorySlugs'] = ['villanyszerelo'];
$localizedWorker['name'] = 'PRIVATE LEGAL NAME';
$localizedWorker['lastName'] = 'PRIVATE SURNAME';
$hungarianProfile = projectPublicWorker($localizedWorker, $countries, 'HU');
check(is_array($hungarianProfile), 'An approved version-3 Hungarian worker projects.');
check($hungarianProfile['age'] === 26 && $hungarianProfile['originCountry'] === 'HU', 'Public age and server-stamped origin are available.');
check($hungarianProfile['experienceCategorySlugs'] === ['villanyszerelo'], 'Previously worked categories are projected separately.');
check($hungarianProfile['iconId'] === 'worker-07'
    && !array_key_exists('photoId', $hungarianProfile)
    && !array_key_exists('avatarUrl', $hungarianProfile), 'Icon profiles expose the allowlisted icon rather than a photo reference or URL.');
foreach (['name', 'lastName', 'email', 'phone', 'city', 'photoId', 'localizedBios', 'approvedLocalizedBios', 'approvedMarkets', 'workerAccountId', 'sourceAccountId'] as $privateField) {
    check(!array_key_exists($privateField, $hungarianProfile), "Version-3 private field {$privateField} is not exposed.");
}
$austrianProfile = projectPublicWorker($localizedWorker, $countries, 'AT');
check(is_array($austrianProfile) && $austrianProfile['bio'] === trim($localizedWorker['approvedLocalizedBios']['AT']), 'Austria receives only its approved localized copy.');
check($austrianProfile['county'] === '' && $austrianProfile['workCounties'] === [], 'The Austrian projection does not show Hungarian county details.');
check(projectPublicWorker($localizedWorker, $countries, 'NL') === null, 'Unsupported publication markets fail closed.');
$unapprovedMarket = $localizedWorker;
$unapprovedMarket['approvedMarkets'] = ['HU'];
check(projectPublicWorker($unapprovedMarket, $countries, 'AT') === null, 'A market without explicit approval is not published.');
$missingTranslation = $localizedWorker;
unset($missingTranslation['approvedLocalizedBios']['DE']);
check(projectPublicWorker($missingTranslation, $countries, 'DE') === null, 'A missing German approval copy is not published.');
$changedCopy = $localizedWorker;
$changedCopy['localizedBios']['AT'] = str_repeat('Changed but unreviewed copy. ', 8);
check(projectPublicWorker($changedCopy, $countries, 'AT')['bio'] === trim($localizedWorker['approvedLocalizedBios']['AT']), 'An unreviewed edit cannot replace the approved translation.');
$unsafeTranslation = $localizedWorker;
$unsafeTranslation['approvedLocalizedBios']['AT'] = str_repeat('Kontakt: private@example.test ', 8);
check(projectPublicWorker($unsafeTranslation, $countries, 'AT') === null, 'Contact information in a public translation fails closed.');
$invalidIcon = $localizedWorker;
$invalidIcon['iconId'] = '../photo.jpg';
check(projectPublicWorker($invalidIcon, $countries, 'HU') === null, 'Arbitrary icon paths are rejected.');
foreach ([
    'private@example.test',
    '+36 30 123 4567',
    'https://example.test/profile',
    'example.test',
    'Budapest Fő utca 12',
    '12 Main Street',
    '12 Main St.',
    'Main St. 12',
] as $unsafeAlias) {
    $unsafeAliasWorker = $localizedWorker;
    $unsafeAliasWorker['displayName'] = $unsafeAlias;
    check(
        projectPublicWorker($unsafeAliasWorker, $countries, 'HU') === null,
        "Version-3 aliases containing contact/address data fail closed: {$unsafeAlias}."
    );
}
$photoWorker = $localizedWorker;
unset($photoWorker['iconId']);
$photoWorker['photoId'] = 'Abcdefghijklmnopqrstuvwxyz012345';
$photoProfile = projectPublicWorker($photoWorker, $countries, 'HU');
check(is_array($photoProfile)
    && $photoProfile['avatarUrl'] === 'https://www.szakmester.hu/php/worker-photo.php?id=Abcdefghijklmnopqrstuvwxyz012345'
    && !array_key_exists('photoId', $photoProfile)
    && !array_key_exists('iconId', $photoProfile), 'Approved photo profiles expose only the secure image endpoint URL.');
$bothAvatars = $photoWorker;
$bothAvatars['iconId'] = 'worker-07';
check(projectPublicWorker($bothAvatars, $countries, 'HU') === null, 'A profile cannot publish both a photo and an icon.');
$invalidPhoto = $photoWorker;
$invalidPhoto['photoId'] = '../private.jpg';
check(projectPublicWorker($invalidPhoto, $countries, 'HU') === null, 'Unsafe photo identifiers are rejected.');
$legacyPhoto = $worker;
$legacyPhoto['photoId'] = 'Abcdefghijklmnopqrstuvwxyz012345';
$legacyProjection = projectPublicWorker($legacyPhoto, $countries, 'HU');
check(is_array($legacyProjection) && !array_key_exists('avatarUrl', $legacyProjection)
    && !array_key_exists('photoId', $legacyProjection), 'Legacy profiles never expose new photo references.');
$unrecognizedOrigin = $localizedWorker;
$unrecognizedOrigin['originCountry'] = 'AT';
check(projectPublicWorker($unrecognizedOrigin, $countries, 'HU') === null, 'Client-selected origin countries are not accepted.');
$foreignLegacy = $worker;
check(projectPublicWorker($foreignLegacy, $countries, 'AT') === null, 'Legacy Hungarian-only profiles do not enter foreign markets.');
$marketFiltered = filterPublicWorkers([$localizedWorker], [], $countries, 'AT');
check($marketFiltered['total'] === 1 && $marketFiltered['items'][0]['bio'] === trim($localizedWorker['approvedLocalizedBios']['AT']), 'Country-market search returns the approved country-specific profile.');

echo "PASS: public worker privacy, opt-in, approval, and search filters.\n";