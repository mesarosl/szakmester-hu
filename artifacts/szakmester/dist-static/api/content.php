<?php
/**
 * SZAKMESTER.HU — Oldaltartalom API
 * Visszaadja az admin által szerkesztett site-config.json tartalmát.
 * A statikus React oldal ebből olvassa az dinamikus tartalmakat.
 */

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
header('Content-Type: application/json; charset=UTF-8');
header('Access-Control-Allow-Origin: *');
header('Cache-Control: no-cache, must-revalidate');

$configFile = __DIR__ . '/../admin-data/site-config.json';
$heroDefaultsFile = __DIR__ . '/../data/home-hero-defaults.json';
$heroDefaultsData = is_file($heroDefaultsFile)
    ? json_decode((string)@file_get_contents($heroDefaultsFile), true)
    : null;
$heroDefaultEntries = is_array($heroDefaultsData['entries'] ?? null) ? $heroDefaultsData['entries'] : [];
$storedConfig = is_file($configFile) ? json_decode((string)@file_get_contents($configFile), true) : null;
$storedConfig = is_array($storedConfig) ? $storedConfig : [];
$storedHeroEntries = $storedConfig['homeHero']['entries'] ?? [];
$storedHeroById = [];
if (is_array($storedHeroEntries)) {
    foreach ($storedHeroEntries as $entry) {
        if (is_array($entry) && is_string($entry['id'] ?? null)) $storedHeroById[$entry['id']] = $entry;
    }
}
$safeHeroPath = static function (mixed $path, string $kind): bool {
    if (!is_string($path) || strlen($path) > 220 || str_contains($path, '..')
        || !preg_match('~^images/(?:[a-zA-Z0-9_-]+/)*[a-zA-Z0-9_-]+\.(jpg|jpeg|png|webp|mp4|webm)$~iD', $path, $match)) {
        return false;
    }
    $extension = strtolower($match[1]);
    return $kind === 'video'
        ? in_array($extension, ['mp4', 'webm'], true)
        : in_array($extension, ['jpg', 'jpeg', 'png', 'webp'], true);
};
$homeHeroEntries = [];
foreach ($heroDefaultEntries as $defaultEntry) {
    if (!is_array($defaultEntry) || !is_string($defaultEntry['id'] ?? null)) continue;
    $id = $defaultEntry['id'];
    $entry = array_merge($defaultEntry, $storedHeroById[$id] ?? []);
    $safeEntry = ['id' => $id];
    foreach (['label' => 45, 'eyebrow' => 80, 'heading' => 110, 'description' => 600, 'cta' => 55] as $field => $maxLength) {
        $value = $entry[$field] ?? null;
        $length = is_string($value) && function_exists('mb_strlen') ? mb_strlen($value, 'UTF-8') : (is_string($value) ? strlen($value) : -1);
        $safeEntry[$field] = is_string($value) && preg_match('//u', $value) === 1 && $length >= 0 && $length <= $maxLength
            ? $value
            : (string)($defaultEntry[$field] ?? '');
    }
    $compact = $entry['compactLabel'] ?? null;
    if (!is_array($compact)) $compact = $defaultEntry['compactLabel'] ?? [];
    $compact = array_values(array_filter($compact, static fn($line): bool =>
        is_string($line) && preg_match('//u', $line) === 1 && strlen($line) <= 96 && trim($line) !== ''
    ));
    if (count($compact) < 1 || count($compact) > 2) $compact = $defaultEntry['compactLabel'] ?? [];
    $safeEntry['compactLabel'] = $compact;
    foreach (['tileZoom', 'mediaZoom'] as $zoomField) {
        $zoomValue = $entry[$zoomField] ?? null;
        $safeEntry[$zoomField] = is_int($zoomValue) && $zoomValue >= 50 && $zoomValue <= 200
            ? $zoomValue
            : 100;
    }
    $safeEntry['tileImage'] = $safeHeroPath($entry['tileImage'] ?? null, 'image')
        ? $entry['tileImage']
        : (string)($defaultEntry['tileImage'] ?? '');
    $mediaType = ($entry['mediaType'] ?? null) === 'video' ? 'video' : 'image';
    $safeEntry['mediaType'] = $safeHeroPath($entry['mediaUrl'] ?? null, $mediaType)
        ? $mediaType
        : (string)($defaultEntry['mediaType'] ?? 'image');
    $safeEntry['mediaUrl'] = $safeHeroPath($entry['mediaUrl'] ?? null, $mediaType)
        ? $entry['mediaUrl']
        : (string)($defaultEntry['mediaUrl'] ?? '');
    $homeHeroEntries[] = $safeEntry;
}

$defaults = [
    'homeHero' => ['entries' => $homeHeroEntries],
    'phone'           => '+36 30 654 7123',
    'phone_href'      => 'tel:+36306547123',
    'email'           => 'mesarosl@gmail.com',
    'insurance_email' => 'mesarosl@gmail.com',
    'address'         => '8101 Gratkorn',
    'sliders'         => [
        [
            'image'          => 'hero-1.png',
            'title'          => 'Magyarország szakember keresője',
            'subtitle'       => 'Villanyszerelőtől a kőművestig – minden szakma egy helyen, 24 órán belül!',
            'badge'          => '74+ szakma kategória',
            'cta'            => 'Szakembert keresek',
            'ctaLink'        => '/szakmesterek',
            'ctaSecondary'   => 'Hirdetést feladok',
            'ctaSecondaryLink' => '/hirdetes-feladasa',
        ],
        [
            'image'          => 'hero-2.png',
            'title'          => 'Adj fel munkát – kapj ajánlatokat!',
            'subtitle'       => 'A Munkabörze segítségével a szakemberek megtalálják az Ön projektjét.',
            'badge'          => 'Ingyenes regisztráció',
            'cta'            => 'Munkát adok fel',
            'ctaLink'        => '/munkaborze',
            'ctaSecondary'   => 'Megnézem a hirdetéseket',
            'ctaSecondaryLink' => '/munkaborze',
        ],
        [
            'image'          => 'hero-3.png',
            'title'          => 'Legyen Ön is látható szakmesterként!',
            'subtitle'       => 'Regisztráljon mesternek és érje el a potenciális megbízókat Magyarország-szerte.',
            'badge'          => 'Prémium megjelenés',
            'cta'            => 'Regisztrálok mesternek',
            'ctaLink'        => '/hirdetes-feladasa',
            'ctaSecondary'   => 'Tudj meg többet',
            'ctaSecondaryLink' => '/kontakt',
        ],
    ],
];

if ($storedConfig) {
        // Merge: ha van tárolt adat, az felülírja a default értékeket
        $result = array_merge($defaults, $storedConfig);
        // Az új ötpaneles tartalom a védett admin-adatból vagy a deployolt alapértelmezésekből érkezik.
        $result['homeHero'] = ['entries' => $homeHeroEntries];
        // Sliderok: ha tárolt van, azt használjuk
        if (!empty($storedConfig['sliders']) && is_array($storedConfig['sliders'])) {
            $result['sliders'] = $storedConfig['sliders'];
        }
        echo json_encode($result, JSON_UNESCAPED_UNICODE);
        exit;
}

echo json_encode($defaults, JSON_UNESCAPED_UNICODE);
