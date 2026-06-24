<?php
/**
 * SZAKMESTER.HU — Oldaltartalom API
 * Visszaadja az admin által szerkesztett site-config.json tartalmát.
 * A statikus React oldal ebből olvassa az dinamikus tartalmakat.
 */
header('Content-Type: application/json; charset=UTF-8');
header('Access-Control-Allow-Origin: *');
header('Cache-Control: no-cache, must-revalidate');

$configFile = __DIR__ . '/../admin-data/site-config.json';

$defaults = [
    'phone'           => '+36 30 654 7123',
    'phone_href'      => 'tel:+36306547123',
    'email'           => 'amesarosl@gmail.com',
    'insurance_email' => 'amesarosl@gmail.com',
    'address'         => '1111 Budapest, Szakmester utca 1.',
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

if (file_exists($configFile)) {
    $stored = json_decode(file_get_contents($configFile), true);
    if (is_array($stored)) {
        // Merge: ha van tárolt adat, az felülírja a default értékeket
        $result = array_merge($defaults, $stored);
        // Sliderok: ha tárolt van, azt használjuk
        if (!empty($stored['sliders']) && is_array($stored['sliders'])) {
            $result['sliders'] = $stored['sliders'];
        }
        echo json_encode($result, JSON_UNESCAPED_UNICODE);
        exit;
    }
}

echo json_encode($defaults, JSON_UNESCAPED_UNICODE);
