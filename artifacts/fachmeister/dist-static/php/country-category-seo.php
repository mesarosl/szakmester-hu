<?php
declare(strict_types=1);

function country_category_seo_escape(string $value): string
{
    return htmlspecialchars($value, ENT_QUOTES | ENT_SUBSTITUTE | ENT_HTML5, 'UTF-8');
}

function country_category_seo_validate_public_url(string $url): void
{
    $prefix = 'https://www.fachmeister.eu/';
    if (strncmp($url, $prefix, strlen($prefix)) !== 0 || strpos($url, '?') !== false || strpos($url, '#') !== false) {
        throw new RuntimeException('The category publication URL must use the canonical www host and a clean path.');
    }
}

function country_category_seo_is_route(string $path): bool
{
    $segments = explode('/', trim($path, '/'));
    if (count($segments) < 3 || count($segments) > 4) {
        return false;
    }
    return in_array($segments[0], ['at', 'de'], true)
        && in_array($segments[1], ['gewerke', 'categories', 'berufe'], true);
}

function country_category_seo_replace_meta(
    string $html,
    string $attribute,
    string $name,
    string $value
): string {
    $escapedValue = country_category_seo_escape($value);
    $namePattern = '/\b' . preg_quote($attribute, '/') . '\s*=\s*(["\'])' . preg_quote($name, '/') . '\1/i';
    $found = false;
    $result = preg_replace_callback('/<meta\b[^>]*>/i', static function (array $match) use (
        $namePattern,
        $escapedValue,
        &$found
    ): string {
        if (!preg_match($namePattern, $match[0])) {
            return $match[0];
        }
        $found = true;
        if (preg_match('/\bcontent\s*=\s*(["\']).*?\1/is', $match[0])) {
            return preg_replace_callback(
                '/\bcontent\s*=\s*(["\']).*?\1/is',
                static function () use ($escapedValue): string {
                    return 'content="' . $escapedValue . '"';
                },
                $match[0],
                1
            ) ?? $match[0];
        }
        return rtrim(substr($match[0], 0, -1)) . ' content="' . $escapedValue . '">';
    }, $html);
    if ($result === null) {
        throw new RuntimeException('Could not update category SEO metadata.');
    }
    if (!$found && strcasecmp($attribute, 'name') === 0 && strcasecmp($name, 'keywords') === 0) {
        $tag = '<meta name="keywords" content="' . $escapedValue . '">' . "\n";
        $result = preg_replace_callback('/<\/head>/i', static function () use ($tag): string {
            return $tag . '</head>';
        }, $result, 1, $count);
        if ($result === null || $count !== 1) {
            throw new RuntimeException('Could not add category keyword metadata.');
        }
    }
    return $result;
}

function country_category_seo_replace_link(
    string $html,
    string $attribute,
    string $name,
    string $targetAttribute,
    string $value
): string {
    $namePattern = '/\b' . preg_quote($attribute, '/') . '\s*=\s*(["\'])' . preg_quote($name, '/') . '\1/i';
    $escapedValue = country_category_seo_escape($value);
    $found = false;
    $result = preg_replace_callback('/<link\b[^>]*>/i', static function (array $match) use (
        $namePattern,
        $targetAttribute,
        $escapedValue,
        &$found
    ): string {
        if (!preg_match($namePattern, $match[0])) {
            return $match[0];
        }
        $found = true;
        $targetPattern = '/\b' . preg_quote($targetAttribute, '/') . '\s*=\s*(["\']).*?\1/is';
        if (preg_match($targetPattern, $match[0])) {
            return preg_replace_callback(
                $targetPattern,
                static function () use ($targetAttribute, $escapedValue): string {
                    return $targetAttribute . '="' . $escapedValue . '"';
                },
                $match[0],
                1
            ) ?? $match[0];
        }
        return rtrim(substr($match[0], 0, -1)) . ' ' . $targetAttribute . '="' . $escapedValue . '">';
    }, $html);
    if ($result === null || !$found) {
        throw new RuntimeException('Could not update the canonical category URL.');
    }
    return $result;
}

function country_category_seo_update_html_lang(string $html, string $lang): string
{
    $escapedLang = country_category_seo_escape($lang);
    $count = 0;
    $result = preg_replace_callback('/<html\b[^>]*>/i', static function (array $match) use ($escapedLang): string {
        if (preg_match('/\blang\s*=\s*(["\']).*?\1/is', $match[0])) {
            return preg_replace('/\blang\s*=\s*(["\']).*?\1/is', 'lang="' . $escapedLang . '"', $match[0], 1)
                ?? $match[0];
        }
        return rtrim(substr($match[0], 0, -1)) . ' lang="' . $escapedLang . '">';
    }, $html, 1, $count);
    if ($result === null || $count !== 1) {
        throw new RuntimeException('Could not update the category document language.');
    }
    return $result;
}

function country_category_seo_country_section(array $segments, string $requestUri): ?array
{
    $fach = [
        'at' => ['country' => 'Österreich', 'lang' => 'de-AT', 'ogLocale' => 'de_AT', 'host' => 'https://www.fachmeister.eu'],
        'de' => ['country' => 'Deutschland', 'lang' => 'de-DE', 'ogLocale' => 'de_DE', 'host' => 'https://www.fachmeister.eu'],
    ];
    $moj = [
        'slovenija' => ['country' => 'Slovenija', 'lang' => 'sl', 'ogLocale' => 'sl_SI', 'phrase' => 'Slovenijo'],
        'hrvatska' => ['country' => 'Hrvatska', 'lang' => 'hr', 'ogLocale' => 'hr_HR', 'phrase' => 'Hrvatsku'],
        'bosna' => ['country' => 'Bosna i Hercegovina', 'lang' => 'bs', 'ogLocale' => 'bs_BA', 'phrase' => 'Bosnu i Hercegovinu'],
        'srbija' => ['country' => 'Srbija', 'lang' => 'sr-Latn', 'ogLocale' => 'sr_RS', 'phrase' => 'Srbiju'],
        'crna-gora' => ['country' => 'Crna Gora', 'lang' => 'sr-Latn-ME', 'copyLocale' => 'bs', 'ogLocale' => 'sr_ME', 'phrase' => 'Crnu Goru'],
        'makedonija' => ['country' => 'Македонија', 'lang' => 'mk', 'ogLocale' => 'mk_MK', 'phrase' => 'Македонију'],
    ];
    $root = $segments[0] ?? '';
    if (isset($fach[$root]) && count($segments) <= 3) {
        $country = $fach[$root];
        $sectionAliases = [
            'categories' => 'categories', 'gewerke' => 'categories', 'berufe' => 'categories',
            'masters-search' => 'masters-search', 'fachbetriebssuche' => 'masters-search', 'meister' => 'masters-search', 'meistersuche' => 'masters-search',
            'jobs' => 'jobs', 'auftraege' => 'jobs', 'jobborse' => 'jobs',
            'worker-search' => 'worker-search', 'arbeitssuchende' => 'worker-search',
            'info' => 'info', 'informationen' => 'info', 'inserat-aufgeben' => 'info',
            'ads' => 'ads', 'werbung' => 'ads', 'werbematerialien' => 'ads', 'preise' => 'ads', 'master-ads' => 'ads', 'masterads' => 'ads',
            'about' => 'about', 'ueber-uns' => 'about', 'uber-uns' => 'about',
            'tips' => 'tips', 'tipps-tricks' => 'tips',
            'contact' => 'contact', 'kontakt' => 'contact',
            'legal' => 'legal', 'rechtliches' => 'legal', 'impressum' => 'legal', 'datenschutz' => 'legal', 'agb' => 'legal',
            'cookie-richtlinien' => 'legal', 'cookies' => 'legal', 'privacy' => 'legal', 'terms' => 'legal', 'imprint' => 'legal',
            'meisteranzeigen' => 'meisteranzeigen',
            'webshop' => 'webshop',
        ];
        $canonicalSections = [
            'categories' => 'gewerke', 'masters-search' => 'fachbetriebssuche', 'jobs' => 'auftraege',
            'worker-search' => 'arbeitssuchende', 'info' => 'informationen', 'ads' => 'werbung',
            'about' => 'ueber-uns', 'tips' => 'tipps-tricks', 'contact' => 'kontakt', 'legal' => 'rechtliches',
            'meisteranzeigen' => 'meisteranzeigen', 'webshop' => 'webshop',
        ];
        $rawSection = $segments[1] ?? '';
        $key = $rawSection === '' ? 'home' : ($sectionAliases[$rawSection] ?? null);
        if ($key === null) {
            return null;
        }
        $detailKey = null;
        if (count($segments) === 3) {
            if ($key !== 'legal') {
                return null;
            }
            $detailAliases = [
                'privacy' => 'privacy', 'datenschutz' => 'privacy',
                'terms' => 'terms', 'agb' => 'terms', 'nutzungsbedingungen' => 'terms',
                'cookies' => 'cookies', 'cookie-richtlinien' => 'cookies',
                'imprint' => 'imprint', 'impressum' => 'imprint', 'impressum-und-anbieterangaben' => 'imprint',
            ];
            $detailKey = $detailAliases[$segments[2]] ?? null;
            if ($detailKey === null) {
                return null;
            }
        }
        $labels = [
            'home' => 'Fachbetriebe und Gewerke',
            'categories' => 'Gewerke und Kategorien',
            'masters-search' => 'Fachbetriebssuche',
            'jobs' => 'Aufträge und Stellenangebote',
            'worker-search' => 'Arbeitssuchende',
            'info' => 'Informationen',
            'ads' => 'Werbung und Informationen',
            'about' => 'Über Fachmeister',
            'tips' => 'Tipps und Tricks',
            'contact' => 'Kontakt',
            'legal' => 'Rechtliche Informationen',
            'meisteranzeigen' => 'Meisteranzeigen',
            'webshop' => 'Webshop',
        ];
        $descriptions = [
            'home' => 'Entdecken Sie den öffentlich lesbaren Gewerke-Katalog und Informationen zur vorbereiteten Plattform in %s.',
            'categories' => 'Durchsuchen Sie den redaktionell vorbereiteten Katalog mit Gewerken und Unterkategorien für %s.',
            'masters-search' => 'Informationen zur Fachbetriebssuche und zum öffentlichen Gewerke-Katalog für %s.',
            'jobs' => 'Informationen zu Aufträgen und Stellenangeboten für %s. Öffentliche Einträge erscheinen nur nach redaktioneller Freigabe.',
            'worker-search' => 'Informationen zu Arbeitssuchenden und zum öffentlichen Katalog für %s. Einträge erscheinen nur nach redaktioneller Freigabe.',
            'info' => 'Informationen zum öffentlich lesbaren Gewerke-Katalog und zum Vorbereitungsstand in %s.',
            'ads' => 'Informationen zu Werbung und Werbemöglichkeiten auf der vorbereiteten Fachmeister-Plattform für %s.',
            'about' => 'Informationen über Fachmeister und den öffentlich lesbaren Gewerke-Katalog für %s.',
            'tips' => 'Tipps und Informationen rund um Gewerke und Arbeiten in %s.',
            'contact' => 'Kontaktinformationen für allgemeine Fragen zur vorbereiteten Fachmeister-Plattform in %s.',
            'legal' => 'Rechtliche Hinweise und Länderinformationen zum öffentlich lesbaren Gewerke-Katalog in %s.',
            'meisteranzeigen' => 'Informationen zu Meisteranzeigen auf der vorbereiteten Fachmeister-Plattform für %s.',
            'webshop' => 'Informationen zum Fachmeister-Webshop für %s.',
        ];
        $legalDetails = [
            'privacy' => ['slug' => 'datenschutz', 'title' => 'Datenschutzhinweise', 'description' => 'Datenschutzhinweise zum öffentlich lesbaren Gewerke-Katalog und dessen Vorbereitungsstand in %s.'],
            'terms' => ['slug' => 'nutzungsbedingungen', 'title' => 'Nutzungshinweise', 'description' => 'Nutzungshinweise zum öffentlich lesbaren Gewerke-Katalog und dessen Vorbereitungsstand in %s.'],
            'cookies' => ['slug' => 'cookies', 'title' => 'Cookie- und Speicherhinweise', 'description' => 'Hinweise zu Cookies und Speichertechnologien auf dem öffentlich lesbaren Gewerke-Katalog in %s.'],
            'imprint' => ['slug' => 'impressum', 'title' => 'Impressum und Anbieterangaben', 'description' => 'Impressum und Anbieterinformationen für die vorbereitete Fachmeister-Plattform in %s.'],
        ];
        $canonicalPath = '/' . $root . ($key === 'home' ? '' : '/' . ($canonicalSections[$key] ?? $rawSection));
        if ($detailKey !== null) {
            $canonicalPath = '/' . $root . '/rechtliches/' . $legalDetails[$detailKey]['slug'];
            $title = $legalDetails[$detailKey]['title'] . ' für ' . $country['country'] . ' | Fachmeister';
            $description = sprintf($legalDetails[$detailKey]['description'], $country['country']);
        } else {
            $label = $labels[$key];
            $title = $label . ' in ' . $country['country'] . ' | Fachmeister';
            $description = sprintf($descriptions[$key], $country['country']);
        }
        return [
            'title' => $title,
            'description' => $description,
            'canonical' => $country['host'] . $canonicalPath,
            'lang' => $country['lang'],
            'ogLocale' => $country['ogLocale'],
        ];
    }

    return null;

    if (!isset($moj[$root]) || count($segments) > 2) {
        return null;
    }
    $country = $moj[$root];
    $locale = $country['lang'];
    $contentLocale = $country['copyLocale'] ?? $locale;
    $query = parse_url($requestUri, PHP_URL_QUERY);
    $queryValues = [];
    if (is_string($query)) {
        parse_str($query, $queryValues);
    }
    $script = $root === 'srbija' && isset($queryValues['script']) && is_string($queryValues['script'])
        ? $queryValues['script']
        : '';
    if ($root === 'srbija' && $script === 'cyr') {
        $locale = 'sr-Cyrl';
        $contentLocale = $locale;
        $country['country'] = 'Србија';
        $country['ogLocale'] = 'sr_RS';
        $country['phrase'] = 'Србију';
    } elseif ($root === 'srbija' && $script !== '' && $script !== 'lat') {
        $script = '';
    }
    $aliases = [
        'categories' => 'categories', 'kategorije' => 'categories', 'zanati' => 'categories',
        'masters' => 'masters', 'mojstri' => 'masters', 'majstori' => 'masters',
        'jobs' => 'jobs', 'prosta-delovna-mesta' => 'jobs', 'burza-rada' => 'jobs', 'oglasi-za-posao' => 'jobs',
        'seeking' => 'seeking', 'workers' => 'seeking', 'iscem-delo' => 'seeking', 'trazim-posao' => 'seeking', 'baram-rabota' => 'seeking',
        'tips' => 'tips', 'nasveti' => 'tips', 'savjeti' => 'tips', 'saveti' => 'tips', 'soveti' => 'tips',
        'about' => 'about', 'o-nas' => 'about', 'o-nama' => 'about', 'za-nas' => 'about',
        'contact' => 'contact', 'kontakt' => 'contact',
        'pricing' => 'pricing', 'cenik' => 'pricing', 'cjenik' => 'pricing', 'cenovnik' => 'pricing',
        'info' => 'info', 'informacije' => 'info', 'informacii' => 'info',
        'ads' => 'ads', 'oglasavanje' => 'ads', 'reklamni-materijali' => 'ads', 'master-ads' => 'ads', 'masterads' => 'ads',
        'legal' => 'legal', 'terms' => 'terms', 'pravne-informacije' => 'legal', 'pravni-informacii' => 'legal',
        'uvjeti-koristenja' => 'terms', 'uslovi-koriscenja' => 'terms', 'uslovi-za-koristenje' => 'terms', 'pogoji-uporabe' => 'terms',
        'privacy' => 'privacy', 'privatnost' => 'privacy', 'zasebnost' => 'privacy',
        'cookies' => 'cookies', 'kolacici' => 'cookies', 'kolacinja' => 'cookies', 'piskotki' => 'cookies',
        'rules' => 'rules', 'pravila' => 'rules',
        'impressum' => 'impressum', 'impresum' => 'impressum',
        'login' => 'login', 'prijava' => 'login',
        'register' => 'register', 'registracija' => 'register',
        'post' => 'post', 'objavi-oglas' => 'post',
        'webshop' => 'webshop', 'trgovina' => 'webshop',
    ];
    $canonicalSections = [
        'categories' => $root === 'slovenija' ? 'kategorije' : ($root === 'makedonija' ? 'zanati' : 'zanati'),
        'masters' => 'majstori',
        'jobs' => $root === 'slovenija' ? 'prosta-delovna-mesta' : ($root === 'hrvatska' ? 'burza-rada' : ($root === 'srbija' ? 'oglasi-za-posao' : 'burza-rada')),
        'seeking' => $root === 'slovenija' ? 'iscem-delo' : ($root === 'makedonija' ? 'baram-rabota' : 'trazim-posao'),
        'tips' => $root === 'slovenija' ? 'nasveti' : ($root === 'hrvatska' ? 'savjeti' : ($root === 'srbija' ? 'saveti' : 'savjeti')),
        'about' => $root === 'slovenija' ? 'o-nas' : ($root === 'makedonija' ? 'za-nas' : 'o-nama'),
        'contact' => 'kontakt',
        'pricing' => $root === 'hrvatska' || $root === 'bosna' || $root === 'crna-gora' ? 'cjenik' : ($root === 'srbija' || $root === 'makedonija' ? 'cenovnik' : 'cenik'),
        'info' => $root === 'makedonija' ? 'informacii' : 'informacije',
        'ads' => $root === 'slovenija' ? 'oglasavanje' : 'reklamni-materijali',
        'legal' => $root === 'makedonija' ? 'pravni-informacii' : 'pravne-informacije',
        'terms' => $root === 'slovenija' ? 'pogoji-uporabe' : ($root === 'hrvatska' ? 'uvjeti-koristenja' : ($root === 'makedonija' ? 'uslovi-za-koristenje' : 'uslovi-koriscenja')),
        'privacy' => $root === 'slovenija' ? 'zasebnost' : 'privatnost',
        'cookies' => $root === 'slovenija' ? 'piskotki' : ($root === 'makedonija' ? 'kolacinja' : 'kolacici'),
        'rules' => 'pravila',
        'impressum' => 'impresum',
        'login' => 'prijava',
        'register' => 'registracija',
        'post' => 'objavi-oglas',
        'webshop' => $root === 'slovenija' ? 'trgovina' : 'webshop',
    ];
    $labels = [
        'sl' => ['home' => 'Storitve in mojstri', 'categories' => 'Kategorije storitev', 'masters' => 'Mojstri', 'jobs' => 'Oglasi za delo', 'seeking' => 'Iščem delo', 'tips' => 'Nasveti', 'about' => 'O nas', 'contact' => 'Kontakt', 'pricing' => 'Cenik', 'info' => 'Informacije', 'ads' => 'Oglaševanje', 'legal' => 'Pravne informacije', 'terms' => 'Pogoji uporabe', 'privacy' => 'Zasebnost', 'cookies' => 'Piškotki', 'rules' => 'Pravila', 'impressum' => 'Impresum', 'login' => 'Prijava', 'register' => 'Registracija', 'post' => 'Objava oglasa', 'webshop' => 'Spletna trgovina'],
        'hr' => ['home' => 'Usluge i majstori', 'categories' => 'Kategorije usluga', 'masters' => 'Majstori', 'jobs' => 'Oglasi za posao', 'seeking' => 'Tražim posao', 'tips' => 'Savjeti', 'about' => 'O nama', 'contact' => 'Kontakt', 'pricing' => 'Cjenik', 'info' => 'Informacije', 'ads' => 'Oglašavanje', 'legal' => 'Pravne informacije', 'terms' => 'Uvjeti korištenja', 'privacy' => 'Privatnost', 'cookies' => 'Kolačići', 'rules' => 'Pravila', 'impressum' => 'Impresum', 'login' => 'Prijava', 'register' => 'Registracija', 'post' => 'Objava oglasa', 'webshop' => 'Web-trgovina'],
        'bs' => ['home' => 'Usluge i majstori', 'categories' => 'Kategorije usluga', 'masters' => 'Majstori', 'jobs' => 'Oglasi za posao', 'seeking' => 'Tražim posao', 'tips' => 'Savjeti', 'about' => 'O nama', 'contact' => 'Kontakt', 'pricing' => 'Cjenovnik', 'info' => 'Informacije', 'ads' => 'Oglašavanje', 'legal' => 'Pravne informacije', 'terms' => 'Uslovi korištenja', 'privacy' => 'Privatnost', 'cookies' => 'Kolačići', 'rules' => 'Pravila', 'impressum' => 'Impresum', 'login' => 'Prijava', 'register' => 'Registracija', 'post' => 'Objava oglasa', 'webshop' => 'Web-trgovina'],
        'sr-Latn' => ['home' => 'Usluge i majstori', 'categories' => 'Kategorije usluga', 'masters' => 'Majstori', 'jobs' => 'Oglasi za posao', 'seeking' => 'Tražim posao', 'tips' => 'Saveti', 'about' => 'O nama', 'contact' => 'Kontakt', 'pricing' => 'Cenovnik', 'info' => 'Informacije', 'ads' => 'Oglašavanje', 'legal' => 'Pravne informacije', 'terms' => 'Uslovi korišćenja', 'privacy' => 'Privatnost', 'cookies' => 'Kolačići', 'rules' => 'Pravila', 'impressum' => 'Impresum', 'login' => 'Prijava', 'register' => 'Registracija', 'post' => 'Objava oglasa', 'webshop' => 'Veb-prodavnica'],
        'sr-Cyrl' => ['home' => 'Услуге и мајстори', 'categories' => 'Категорије услуга', 'masters' => 'Мајстори', 'jobs' => 'Огласи за посао', 'seeking' => 'Тражим посао', 'tips' => 'Савети', 'about' => 'О нама', 'contact' => 'Контакт', 'pricing' => 'Ценовник', 'info' => 'Информације', 'ads' => 'Оглашавање', 'legal' => 'Правне информације', 'terms' => 'Услови коришћења', 'privacy' => 'Приватност', 'cookies' => 'Колачићи', 'rules' => 'Правила', 'impressum' => 'Импресум', 'login' => 'Пријава', 'register' => 'Регистрација', 'post' => 'Објава огласа', 'webshop' => 'Веб-продавница'],
        'mk' => ['home' => 'Услуги и мајстори', 'categories' => 'Категории на услуги', 'masters' => 'Мајстори', 'jobs' => 'Огласи за работа', 'seeking' => 'Барам работа', 'tips' => 'Совети', 'about' => 'За нас', 'contact' => 'Контакт', 'pricing' => 'Ценовник', 'info' => 'Информации', 'ads' => 'Огласување', 'legal' => 'Правни информации', 'terms' => 'Услови за користење', 'privacy' => 'Приватност', 'cookies' => 'Колачиња', 'rules' => 'Правила', 'impressum' => 'Импресум', 'login' => 'Најава', 'register' => 'Регистрација', 'post' => 'Објава на оглас', 'webshop' => 'Веб-продавница'],
    ];
    $descriptions = [
        'sl' => ['home' => 'Oglejte si javni katalog storitev in informacije o pripravi platforme.', 'categories' => 'Raziščite javni katalog kategorij storitev in podkategorij.', 'masters' => 'Informacije o mojstrih in javnem katalogu storitev; profili so v pripravi.', 'jobs' => 'Informacije o oglasih za delo; javni oglasi so v pripravi.', 'seeking' => 'Informacije za iskalce dela; javni profili so v pripravi.', 'contact' => 'Kontaktne informacije za splošna vprašanja o javnem katalogu storitev.', 'legal' => 'Pravne informacije in obvestila za javni katalog storitev.', 'terms' => 'Pogoji uporabe za javni katalog storitev.', 'privacy' => 'Obvestila o zasebnosti za javni katalog storitev.'],
        'hr' => ['home' => 'Pregledajte javni katalog usluga i informacije o pripremi platforme.', 'categories' => 'Istražite javni katalog kategorija usluga i podkategorija.', 'masters' => 'Informacije o majstorima i javnom katalogu usluga; profili su u pripremi.', 'jobs' => 'Informacije o oglasima za posao; javni oglasi su u pripremi.', 'seeking' => 'Informacije za osobe koje traže posao; javni profili su u pripremi.', 'contact' => 'Kontaktne informacije za opća pitanja o javnom katalogu usluga.', 'legal' => 'Pravne informacije i obavijesti za javni katalog usluga.', 'terms' => 'Uvjeti korištenja javnog kataloga usluga.', 'privacy' => 'Obavijesti o privatnosti za javni katalog usluga.'],
        'bs' => ['home' => 'Pregledajte javni katalog usluga i informacije o pripremi platforme.', 'categories' => 'Istražite javni katalog kategorija usluga i podkategorija.', 'masters' => 'Informacije o majstorima i javnom katalogu usluga; profili su u pripremi.', 'jobs' => 'Informacije o oglasima za posao; javni oglasi su u pripremi.', 'seeking' => 'Informacije za osobe koje traže posao; javni profili su u pripremi.', 'contact' => 'Kontaktne informacije za opća pitanja o javnom katalogu usluga.', 'legal' => 'Pravne informacije i obavještenja za javni katalog usluga.', 'terms' => 'Uslovi korištenja javnog kataloga usluga.', 'privacy' => 'Obavještenja o privatnosti za javni katalog usluga.'],
        'sr-Latn' => ['home' => 'Pregledajte javni katalog usluga i informacije o pripremi platforme.', 'categories' => 'Istražite javni katalog kategorija usluga i potkategorija.', 'masters' => 'Informacije o majstorima i javnom katalogu usluga; profili su u pripremi.', 'jobs' => 'Informacije o oglasima za posao; javni oglasi su u pripremi.', 'seeking' => 'Informacije za osobe koje traže posao; javni profili su u pripremi.', 'contact' => 'Kontakt informacije za opšta pitanja o javnom katalogu usluga.', 'legal' => 'Pravne informacije i obaveštenja za javni katalog usluga.', 'terms' => 'Uslovi korišćenja javnog kataloga usluga.', 'privacy' => 'Obaveštenja o privatnosti za javni katalog usluga.'],
        'sr-Cyrl' => ['home' => 'Прегледајте јавни каталог услуга и информације о припреми платформе.', 'categories' => 'Истражите јавни каталог категорија услуга и поткатегорија.', 'masters' => 'Информације о мајсторима и јавном каталогу услуга; профили су у припреми.', 'jobs' => 'Информације о огласима за посао; јавни огласи су у припреми.', 'seeking' => 'Информације за особе које траже посао; јавни профили су у припреми.', 'contact' => 'Контакт информације за општа питања о јавном каталогу услуга.', 'legal' => 'Правне информације и обавештења за јавни каталог услуга.', 'terms' => 'Услови коришћења јавног каталога услуга.', 'privacy' => 'Обавештења о приватности за јавни каталог услуга.'],
        'mk' => ['home' => 'Разгледајте го јавниот каталог на услуги и информации за подготовката на платформата.', 'categories' => 'Истражете го јавниот каталог на категории на услуги и подкатегории.', 'masters' => 'Информации за мајстори и јавниот каталог на услуги; профилите се подготвуваат.', 'jobs' => 'Информации за огласи за работа; јавните огласи се подготвуваат.', 'seeking' => 'Информации за баратели на работа; јавните профили се подготвуваат.', 'contact' => 'Контакт информации за општи прашања за јавниот каталог на услуги.', 'legal' => 'Правни информации и известувања за јавниот каталог на услуги.', 'terms' => 'Услови за користење на јавниот каталог на услуги.', 'privacy' => 'Известувања за приватност за јавниот каталог на услуги.'],
    ];
    $genericDescriptions = [
        'sl' => 'Informacije na strani »%s« in o javnem katalogu storitev',
        'hr' => 'Informacije na stranici „%s” i o javnom katalogu usluga',
        'bs' => 'Informacije na stranici „%s” i o javnom katalogu usluga',
        'sr-Latn' => 'Informacije na stranici „%s” i o javnom katalogu usluga',
        'sr-Cyrl' => 'Информације на страници „%s“ и о јавном каталогу услуга',
        'mk' => 'Информации за страницата „%s“ и јавниот каталог на услуги',
    ];
    $default = ['title' => 'Javne informacije', 'description' => 'Informacije o javnom katalogu usluga.'];
    $rawSection = $segments[1] ?? '';
    $key = $rawSection === '' ? 'home' : ($aliases[$rawSection] ?? null);
    if ($key === null) {
        return null;
    }
    if (in_array($key, ['terms', 'rules', 'impressum'], true)) {
        $descriptionKey = 'terms';
    } elseif (in_array($key, ['privacy', 'cookies'], true)) {
        $descriptionKey = 'privacy';
    } else {
        $descriptionKey = $key;
    }
    $label = $labels[$contentLocale][$key] ?? $default['title'];
    $description = $descriptions[$contentLocale][$descriptionKey]
        ?? sprintf($genericDescriptions[$contentLocale] ?? 'Informacije o javnem katalogu usluga', $label);
    $canonicalSegment = $canonicalSections[$key] ?? ($rawSection === '' ? '' : $rawSection);
    $canonicalPath = '/' . $root . ($canonicalSegment === '' ? '' : '/' . $canonicalSegment);
    if (count($segments) === 2 && in_array($rawSection, ['legal', 'terms', 'privacy', 'cookies', 'rules', 'impressum', 'impresum'], true)) {
        // Root-level legacy aliases are normalized to the legal page family by the client router.
        $canonicalPath = '/' . $root . '/' . $canonicalSections[$key];
    }
    $canonical = 'https://www.mojmajstor.eu' . $canonicalPath;
    if ($root === 'srbija' && ($script === 'lat' || $script === 'cyr')) {
        $canonical .= '?script=' . $script;
    }
    return [
        'title' => $label . ' — ' . $country['country'] . ' | MojMajstor',
        'description' => rtrim($description, ". ") . (in_array($locale, ['mk', 'sr-Cyrl'], true) ? ' за ' : ' za ')
            . $country['phrase'] . '.',
        'canonical' => $canonical,
        'lang' => $locale,
        'ogLocale' => $country['ogLocale'],
    ];
}

function country_category_seo_apply_section_metadata(string $html, array $page): string
{
    foreach (['title', 'description', 'canonical', 'lang', 'ogLocale'] as $key) {
        if (!isset($page[$key]) || !is_string($page[$key])) {
            throw new RuntimeException('The country section SEO publication entry is incomplete.');
        }
    }
    $title = country_category_seo_escape($page['title']);
    $html = preg_replace_callback('/<title\b[^>]*>.*?<\/title>/is', static function () use ($title): string {
        return '<title>' . $title . '</title>';
    }, $html, 1, $titleCount);
    if ($html === null || $titleCount !== 1) {
        throw new RuntimeException('Could not update the country section page title.');
    }
    $html = country_category_seo_update_html_lang($html, $page['lang']);
    $html = country_category_seo_replace_meta($html, 'name', 'description', $page['description']);
    $html = country_category_seo_replace_meta($html, 'property', 'og:url', $page['canonical']);
    $html = country_category_seo_replace_meta($html, 'property', 'og:title', $page['title']);
    $html = country_category_seo_replace_meta($html, 'property', 'og:description', $page['description']);
    $html = country_category_seo_replace_meta($html, 'name', 'twitter:title', $page['title']);
    $html = country_category_seo_replace_meta($html, 'name', 'twitter:description', $page['description']);
    $html = country_category_seo_replace_meta($html, 'property', 'og:locale', $page['ogLocale']);
    $html = country_category_seo_replace_meta($html, 'name', 'language', $page['lang']);
    return country_category_seo_replace_link($html, 'rel', 'canonical', 'href', $page['canonical']);
}

function country_category_seo_paragraphs(string $text): string
{
    $blocks = preg_split('/(?:\r\n|\r|\n){2,}/u', trim($text), -1, PREG_SPLIT_NO_EMPTY);
    if ($blocks === false || count($blocks) === 0) {
        $blocks = [trim($text)];
    }
    $paragraphs = [];
    foreach ($blocks as $block) {
        $paragraphs[] = '<p>' . nl2br(country_category_seo_escape(trim($block)), false) . '</p>';
    }
    return implode("\n", $paragraphs);
}

function country_category_seo_breadcrumbs(array $breadcrumbs): string
{
    if (!$breadcrumbs) {
        throw new RuntimeException('The category breadcrumb data is missing.');
    }
    $items = [];
    $lastIndex = count($breadcrumbs) - 1;
    foreach ($breadcrumbs as $index => $breadcrumb) {
        if (!is_array($breadcrumb) || !isset($breadcrumb['name'], $breadcrumb['url'])) {
            throw new RuntimeException('The category breadcrumb data is invalid.');
        }
        $name = country_category_seo_escape((string) $breadcrumb['name']);
        if ($index === $lastIndex) {
            $items[] = '<li aria-current="page"><span>' . $name . '</span></li>';
        } else {
            $items[] = '<li><a href="' . country_category_seo_escape((string) $breadcrumb['url']) . '">' . $name . '</a></li>';
        }
    }
    return '<nav aria-label="Brotkrumennavigation"><ol>' . implode('', $items) . '</ol></nav>';
}

function country_category_seo_no_js_content(array $page): string
{
    foreach (['itemName', 'parentName', 'shortDescription', 'fullDescription', 'lang'] as $key) {
        if (!isset($page[$key]) || !is_string($page[$key])) {
            throw new RuntimeException('The category publication content is incomplete.');
        }
    }
    $short = trim($page['shortDescription']);
    $full = trim($page['fullDescription']);
    $lead = $short !== '' ? '<p class="country-category-seo-lead">' . country_category_seo_escape($short) . '</p>' : '';
    $parent = '';
    if ($page['itemName'] !== $page['parentName'] && isset($page['parentPath'])) {
        $parent = '<p>Teil des Gewerks <a href="' . country_category_seo_escape(
            (string) $page['parentPath']
        ) . '">' . country_category_seo_escape($page['parentName']) . '</a>.</p>';
    }
    return '<main class="country-category-seo-fallback" lang="' . country_category_seo_escape($page['lang']) . '">'
        . country_category_seo_breadcrumbs($page['breadcrumbs'] ?? [])
        . '<h1>' . country_category_seo_escape($page['itemName']) . '</h1>'
        . $lead
        . $parent
        . '<section aria-label="Beschreibung">'
        . country_category_seo_paragraphs($full)
        . '</section></main>';
}

function country_category_seo_json_ld(array $breadcrumbs): string
{
    $items = [];
    foreach ($breadcrumbs as $index => $breadcrumb) {
        $items[] = [
            '@type' => 'ListItem',
            'position' => $index + 1,
            'name' => (string) $breadcrumb['name'],
            'item' => (string) $breadcrumb['url'],
        ];
    }
    $json = json_encode(
        [
            '@context' => 'https://schema.org',
            '@type' => 'BreadcrumbList',
            'itemListElement' => $items,
        ],
        JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT | JSON_INVALID_UTF8_SUBSTITUTE
    );
    if ($json === false) {
        throw new RuntimeException('Could not serialize category breadcrumb schema.');
    }
    return '<script type="application/ld+json">' . $json . '</script>';
}

function country_category_seo_render(string $html): ?string
{
    $requestUri = (string) ($_SERVER['REQUEST_URI'] ?? '/');
    $requestPath = parse_url($requestUri, PHP_URL_PATH);
    if (!is_string($requestPath) || $requestPath === '/') {
        return $html;
    }
    $rawSegments = explode('/', trim($requestPath, '/'));
    $segments = [];
    foreach ($rawSegments as $segment) {
        $decoded = rawurldecode($segment);
        if (strpos($decoded, '/') !== false || strpos($decoded, '\\') !== false || preg_match('/[\x00-\x1f\x7f]/', $decoded)) {
            return $html;
        }
        $segments[] = $decoded;
    }
    $routePath = '/' . implode('/', $segments);
    if (count($segments) >= 3 && in_array($segments[0], ['at', 'de'], true)
        && in_array($segments[1], ['categories', 'berufe'], true)) {
        $segments[1] = 'gewerke';
        $routePath = '/' . implode('/', $segments);
    }
    if (!country_category_seo_is_route($routePath)) {
        $sectionPage = country_category_seo_country_section($segments, $requestUri);
        return $sectionPage === null ? $html : country_category_seo_apply_section_metadata($html, $sectionPage);
    }

    $manifestPath = __DIR__ . '/country-category-seo-manifest.json';
    $manifestJson = @file_get_contents($manifestPath);
    if ($manifestJson === false) {
        throw new RuntimeException('The country category SEO publication manifest is unavailable.');
    }
    $manifest = json_decode($manifestJson, true, 512, JSON_THROW_ON_ERROR);
    if (!is_array($manifest) || !isset($manifest['routes']) || !is_array($manifest['routes'])) {
        throw new RuntimeException('The country category SEO publication manifest is invalid.');
    }
    require_once __DIR__ . '/category-extension/route.php';
    $manifest['routes'] += category_extension_routes();
    $route = $manifest['routes'][$routePath] ?? null;
    if (!is_array($route)) {
        return $html;
    }
    $locale = (string) ($route['defaultLocale'] ?? 'de');
    $page = $route['variants'][$locale] ?? null;
    if (!is_array($page) || !isset($page['title'], $page['description'], $page['canonical'], $page['lang'])) {
        throw new RuntimeException('The requested country category publication entry is incomplete.');
    }
    country_category_seo_validate_public_url((string) $page['canonical']);
    if (parse_url((string) $page['canonical'], PHP_URL_PATH) !== $routePath) {
        throw new RuntimeException('The category canonical URL does not match its clean route.');
    }
    $query = parse_url($requestUri, PHP_URL_QUERY);
    $queryValues = [];
    if (is_string($query)) {
        parse_str($query, $queryValues);
    }
    if (substr($routePath, 0, 8) === '/srbija/' && isset($queryValues['script'])
        && is_string($queryValues['script']) && in_array($queryValues['script'], ['lat', 'cyr'], true)) {
        $page['canonical'] .= '?script=' . $queryValues['script'];
    }
    $breadcrumbs = $page['breadcrumbs'] ?? null;
    if (!is_array($breadcrumbs)) {
        throw new RuntimeException('The category breadcrumb data is missing.');
    }
    foreach ($breadcrumbs as $breadcrumb) {
        if (!is_array($breadcrumb) || !isset($breadcrumb['url'])) {
            throw new RuntimeException('The category breadcrumb data is invalid.');
        }
        country_category_seo_validate_public_url((string) $breadcrumb['url']);
    }

    $title = country_category_seo_escape((string) $page['title']);
    $html = preg_replace_callback('/<title\b[^>]*>.*?<\/title>/is', static function () use ($title): string {
        return '<title>' . $title . '</title>';
    }, $html, 1, $titleCount);
    if ($html === null || $titleCount !== 1) {
        throw new RuntimeException('Could not update the category page title.');
    }
    $html = country_category_seo_update_html_lang($html, (string) $page['lang']);
    $html = country_category_seo_replace_meta($html, 'name', 'description', (string) $page['description']);
    $html = country_category_seo_replace_meta($html, 'property', 'og:url', (string) $page['canonical']);
    $html = country_category_seo_replace_meta($html, 'property', 'og:title', (string) $page['title']);
    $html = country_category_seo_replace_meta($html, 'property', 'og:description', (string) $page['description']);
    $html = country_category_seo_replace_meta($html, 'name', 'twitter:title', (string) $page['title']);
    $html = country_category_seo_replace_meta($html, 'name', 'twitter:description', (string) $page['description']);
    $html = country_category_seo_replace_meta($html, 'name', 'language', (string) $page['lang']);
    $html = country_category_seo_replace_meta(
        $html,
        'property',
        'og:locale',
        (string) ($page['ogLocale'] ?? str_replace('-', '_', (string) $page['lang']))
    );
    if (!empty($page['keywords']) && is_array($page['keywords'])) {
        $html = country_category_seo_replace_meta($html, 'name', 'keywords', implode(', ', $page['keywords']));
    }
    $html = country_category_seo_replace_link($html, 'rel', 'canonical', 'href', (string) $page['canonical']);

    $fallback = country_category_seo_no_js_content($page);
    $schema = country_category_seo_json_ld($page['breadcrumbs'] ?? []);
    $style = '<style>.country-category-seo-fallback{max-width:980px;margin:0 auto;padding:36px 22px 64px;color:#253744;font:16px/1.75 Inter,Arial,sans-serif}.country-category-seo-fallback h1{margin:25px 0 12px;color:#0f1f4a;font-size:clamp(30px,5vw,46px);line-height:1.15}.country-category-seo-fallback nav ol{display:flex;flex-wrap:wrap;gap:8px;list-style:none;margin:0;padding:0;font-size:14px}.country-category-seo-fallback nav li+li:before{content:"/";margin-right:8px;color:#718096}.country-category-seo-fallback a{color:#1e3a8a;text-underline-offset:3px}.country-category-seo-fallback p{max-width:78ch}.country-category-seo-fallback .country-category-seo-lead{font-size:18px;font-weight:600}</style>';
    $html = preg_replace_callback('/<\/head>/i', static function () use ($style, $schema): string {
        return $style . $schema . '</head>';
    }, $html, 1, $headCount);
    if ($html === null || $headCount !== 1) {
        throw new RuntimeException('Could not add category fallback and breadcrumb schema.');
    }
    $rootPattern = '/<div\b[^>]*\bid\s*=\s*(["\'])root\1[^>]*>\s*<\/div>/i';
    $html = preg_replace_callback($rootPattern, static function (array $match) use ($fallback): string {
        $openingEnd = strpos($match[0], '>');
        if ($openingEnd === false) {
            return $match[0];
        }
        return substr($match[0], 0, $openingEnd + 1) . $fallback . '</div>';
    }, $html, 1, $rootCount);
    if ($html === null || $rootCount !== 1) {
        throw new RuntimeException('Could not add readable server-rendered category content.');
    }
    return $html;
}