<?php
declare(strict_types=1);

if ($argc !== 2 || !in_array($argv[1], ['fach', 'moj'], true)) {
    fwrite(STDERR, "Usage: php scripts/src/test-country-section-seo.php fach|moj\n");
    exit(2);
}

$artifact = $argv[1] === 'fach' ? 'fachmeister' : 'mojmajstor';
$public = dirname(__DIR__, 2) . '/artifacts/' . $artifact . '/public';
require $public . '/php/country-category-seo.php';

$fixture = '<!doctype html><html lang="default"><head><title>Default title</title>'
    . '<meta name="description" content="Default description">'
    . '<meta property="og:url" content="https://default.invalid/">'
    . '<meta property="og:title" content="Default title">'
    . '<meta property="og:description" content="Default description">'
    . '<meta property="og:locale" content="default">'
    . '<meta name="twitter:title" content="Default title">'
    . '<meta name="twitter:description" content="Default description">'
    . '<link rel="canonical" href="https://default.invalid/">'
    . '</head><body><div id="root"></div></body></html>';

function check(bool $condition, string $message): void
{
    if (!$condition) {
        throw new RuntimeException($message);
    }
}

function renderUri(string $uri, string $fixture): string
{
    $_SERVER['REQUEST_URI'] = $uri;
    return country_category_seo_render($fixture) ?? '';
}

function element(string $html, string $pattern): string
{
    if (!preg_match($pattern, $html, $match)) {
        throw new RuntimeException('Expected rendered SEO element was not found: ' . $pattern);
    }
    return html_entity_decode($match[1], ENT_QUOTES | ENT_HTML5, 'UTF-8');
}

function checkHub(string $uri, string $fixture, string $lang, string $canonical, string $titleNeedle): string
{
    $html = renderUri($uri, $fixture);
    check(element($html, '/<html\b[^>]*\blang="([^"]+)"/i') === $lang, $uri . ' has the wrong language.');
    check(element($html, '/<title\b[^>]*>(.*?)<\/title>/is') !== 'Default title', $uri . ' kept the default title.');
    check(str_contains(element($html, '/<title\b[^>]*>(.*?)<\/title>/is'), $titleNeedle), $uri . ' title is not localized.');
    check(element($html, '/<link\b[^>]*\brel="canonical"[^>]*\bhref="([^"]+)"/i') === $canonical, $uri . ' has the wrong canonical URL.');
    check(element($html, '/<meta\b[^>]*\bname="description"[^>]*\bcontent="([^"]*)"/i') !== 'Default description', $uri . ' kept the default description.');
    check(element($html, '/<meta\b[^>]*\bproperty="og:url"[^>]*\bcontent="([^"]*)"/i') === $canonical, $uri . ' has the wrong og:url.');
    return $html;
}

try {
    if ($artifact === 'fachmeister') {
        checkHub('/at', $fixture, 'de-AT', 'https://www.fachmeister.eu/at', 'Österreich');
        checkHub('/de', $fixture, 'de-DE', 'https://www.fachmeister.eu/de', 'Deutschland');
        checkHub('/at/categories?q=%3Cscript%3E&region=Vienna&id=99', $fixture, 'de-AT', 'https://www.fachmeister.eu/at/gewerke', 'Gewerke');
        checkHub('/de/fachbetriebssuche?q=%3Cscript%3E&region=Berlin&id=99', $fixture, 'de-DE', 'https://www.fachmeister.eu/de/fachbetriebssuche', 'Fachbetriebssuche');
        checkHub('/at/kontakt', $fixture, 'de-AT', 'https://www.fachmeister.eu/at/kontakt', 'Kontakt');
        checkHub('/de/rechtliches', $fixture, 'de-DE', 'https://www.fachmeister.eu/de/rechtliches', 'Rechtliche');
        checkHub('/at/rechtliches/datenschutz', $fixture, 'de-AT', 'https://www.fachmeister.eu/at/rechtliches/datenschutz', 'Datenschutzhinweise');
        checkHub('/at/master-ads', $fixture, 'de-AT', 'https://www.fachmeister.eu/at/werbung', 'Werbung');
        checkHub('/at/meisteranzeigen', $fixture, 'de-AT', 'https://www.fachmeister.eu/at/meisteranzeigen', 'Meisteranzeigen');
        checkHub('/de/meisteranzeigen', $fixture, 'de-DE', 'https://www.fachmeister.eu/de/meisteranzeigen', 'Meisteranzeigen');
        checkHub('/at/webshop', $fixture, 'de-AT', 'https://www.fachmeister.eu/at/webshop', 'Webshop');
    } else {
        $countryRoutes = [
            ['/slovenija', 'sl', 'Slovenija', [
                'kategorije', 'mojstri', 'prosta-delovna-mesta', 'iscem-delo', 'nasveti', 'o-nas', 'kontakt',
                'cenik', 'informacije', 'oglasavanje', 'pravne-informacije', 'pogoji-uporabe', 'zasebnost',
                'piskotki', 'pravila', 'impresum', 'prijava', 'registracija', 'objavi-oglas',
                'oglasi-za-mojstre', 'spletna-trgovina',
            ]],
            ['/hrvatska', 'hr', 'Hrvatska', [
                'zanati', 'majstori', 'burza-rada', 'trazim-posao', 'savjeti', 'o-nama', 'kontakt', 'cjenik',
                'informacije', 'reklamni-materijali', 'pravne-informacije', 'uvjeti-koristenja', 'privatnost',
                'kolacici', 'pravila', 'impresum', 'prijava', 'registracija', 'objavi-oglas',
                'oglasi-majstora', 'webshop',
            ]],
            ['/srbija', 'sr-Latn', 'Srbija', [
                'kategorije', 'majstori', 'oglasi-za-posao', 'trazim-posao', 'saveti', 'o-nama', 'kontakt',
                'cenovnik', 'informacije', 'reklamni-materijali', 'pravne-informacije', 'uslovi-koriscenja',
                'privatnost', 'kolacici', 'pravila', 'impresum', 'prijava', 'registracija', 'objavi-oglas',
                'oglasi-majstora', 'webshop',
            ]],
            ['/bosna', 'bs', 'Bosna i Hercegovina', [
                'zanati', 'majstori', 'burza-rada', 'trazim-posao', 'savjeti', 'o-nama', 'kontakt', 'cjenik',
                'informacije', 'reklamni-materijali', 'pravne-informacije', 'uslovi-koriscenja', 'privatnost',
                'kolacici', 'pravila', 'impresum', 'prijava', 'registracija', 'objavi-oglas',
                'oglasi-majstora', 'webshop',
            ]],
            ['/crna-gora', 'sr-Latn-ME', 'Crna Gora', [
                'zanati', 'majstori', 'burza-rada', 'trazim-posao', 'savjeti', 'o-nama', 'kontakt', 'cjenovnik',
                'informacije', 'reklamni-materijali', 'pravne-informacije', 'uslovi-koriscenja', 'privatnost',
                'kolacici', 'pravila', 'impresum', 'prijava', 'registracija', 'objavi-oglas',
                'oglasi-majstora', 'webshop',
            ]],
            ['/makedonija', 'mk', 'Македонија', [
                'zanati', 'majstori', 'oglasi-za-rabota', 'baram-rabota', 'soveti', 'za-nas', 'kontakt',
                'cenovnik', 'informacii', 'reklamni-materijali', 'pravni-informacii', 'uslovi-za-koristenje',
                'privatnost', 'kolacinja', 'pravila', 'impresum', 'prijava', 'registracija', 'objavi-oglas',
                'oglasi-za-majstori', 'veb-prodavnica',
            ]],
        ];
        foreach ($countryRoutes as [$path, $lang, $country, $sectionPaths]) {
            checkHub($path . '?q=%3Cscript%3E&region=x&id=15', $fixture, $lang, 'https://www.mojmajstor.eu' . $path, $country);
            foreach ($sectionPaths as $sectionPath) {
                $route = $path . '/' . $sectionPath;
                checkHub(
                    $route . '?q=%3Cscript%3E&region=x&id=15',
                    $fixture,
                    $lang,
                    'https://www.mojmajstor.eu' . $route,
                    $country
                );
            }
        }
        checkHub('/hrvatska/kontakt?q=%3Cscript%3E&region=Zagreb&id=15', $fixture, 'hr', 'https://www.mojmajstor.eu/hrvatska/kontakt', 'Kontakt');
        checkHub('/bosna/pravila', $fixture, 'bs', 'https://www.mojmajstor.eu/bosna/pravila', 'Pravila');
        checkHub('/makedonija/webshop', $fixture, 'mk', 'https://www.mojmajstor.eu/makedonija/webshop', 'Македонија');
        $serbianLat = checkHub('/srbija/oglasi-majstora?script=lat&q=x&region=y&id=4', $fixture, 'sr-Latn', 'https://www.mojmajstor.eu/srbija/oglasi-majstora?script=lat', 'Srbija');
        $serbianCyr = checkHub('/srbija/oglasi-majstora?script=cyr&q=x&region=y&id=4', $fixture, 'sr-Cyrl', 'https://www.mojmajstor.eu/srbija/oglasi-majstora?script=cyr', 'Србија');
        check(str_contains($serbianCyr, 'јавном каталогу услуга'), 'Serbian Cyrillic description was not localized.');
        check(str_contains($serbianLat, 'Oglasi majstora'), 'Serbian Latin master-ad metadata is not localized.');
        checkHub('/srbija/webshop?script=cyr', $fixture, 'sr-Cyrl', 'https://www.mojmajstor.eu/srbija/webshop?script=cyr', 'Србија');
    }

    $manifestPath = $public . '/php/country-category-seo-manifest.json';
    $manifest = json_decode((string) file_get_contents($manifestPath), true, 512, JSON_THROW_ON_ERROR);
    check(isset($manifest['routes']) && count($manifest['routes']) > 0, 'The existing category manifest is empty.');
    $categoryRoute = null;
    if ($artifact === 'mojmajstor') {
        foreach ($manifest['routes'] as $path => $route) {
            if (str_starts_with($path, '/srbija/')) {
                $categoryRoute = [$path, $route];
                break;
            }
        }
    }
    if ($categoryRoute === null) {
        $path = array_key_first($manifest['routes']);
        $categoryRoute = [$path, $manifest['routes'][$path]];
    }
    [$categoryPath, $category] = $categoryRoute;
    $categoryLocale = (string) $category['defaultLocale'];
    $categoryVariant = $category['variants'][$categoryLocale];
    $query = $artifact === 'mojmajstor' && str_starts_with($categoryPath, '/srbija/')
        ? '?script=cyr&q=%3Cscript%3E&region=x&id=99'
        : '?q=%3Cscript%3E&region=x&id=99';
    if ($artifact === 'mojmajstor' && str_starts_with($categoryPath, '/srbija/')) {
        $categoryLocale = 'rs-cyr';
        $categoryVariant = $category['variants'][$categoryLocale];
    }
    $deep = renderUri($categoryPath . $query, $fixture);
    check(str_contains($deep, '<title>' . htmlspecialchars($categoryVariant['title'], ENT_QUOTES | ENT_SUBSTITUTE | ENT_HTML5, 'UTF-8') . '</title>'), 'Existing localized category-detail title changed.');
    $expectedCanonical = $categoryVariant['canonical'];
    if ($artifact === 'mojmajstor' && str_starts_with($categoryPath, '/srbija/')) {
        $expectedCanonical .= '?script=cyr';
    }
    check(element($deep, '/<link\b[^>]*\brel="canonical"[^>]*\bhref="([^"]+)"/i') === $expectedCanonical, 'Existing category canonical behavior changed or retained filter queries.');
    check(str_contains($deep, 'country-category-seo-fallback'), 'Deep category no-JS content was removed.');
    $legacyPath = preg_replace('~/(gewerke|kategorije|zanati)/~', '/categories/', $categoryPath, 1);
    if (is_string($legacyPath) && $legacyPath !== $categoryPath) {
        $legacy = renderUri($legacyPath . $query, $fixture);
        check(str_contains($legacy, '<title>' . htmlspecialchars($categoryVariant['title'], ENT_QUOTES | ENT_SUBSTITUTE | ENT_HTML5, 'UTF-8') . '</title>'), 'Legacy category alias lost its localized detail metadata.');
        check(element($legacy, '/<link\b[^>]*\brel="canonical"[^>]*\bhref="([^"]+)"/i') === $expectedCanonical, 'Legacy category alias did not resolve to the manifest canonical.');
    }

    $unchanged = renderUri('/not-a-public-country-route?q=%3Cscript%3E', $fixture);
    check($unchanged === $fixture, 'An invalid route modified the app shell.');
    $unsafe = renderUri('/at%2Fde/gewerke/anything', $fixture);
    check($unsafe === $fixture, 'An encoded path separator was accepted.');
    check(renderUri('/', $fixture) === $fixture, 'The primary hub root metadata was modified.');
    check(!str_contains(renderUri('/at?q=%3Cscript%3E', $fixture), '<script>'), 'Query content was reflected into HTML.');

    foreach (['fachmeister', 'mojmajstor'] as $site) {
        $entryPoint = dirname(__DIR__, 2) . '/artifacts/' . $site . '/public/index.php';
        $contents = (string) file_get_contents($entryPoint);
        check(str_contains($contents, "Cache-Control: no-store"), $site . ' PHP app shell remains publicly cacheable.');
        check(!str_contains($contents, 'public, max-age=3600'), $site . ' still sets the previous shell cache policy.');
    }
    fwrite(STDOUT, ucfirst($artifact) . " country-section SEO fixtures passed (" . count($manifest['routes']) . " category routes).\n");
} catch (Throwable $exception) {
    fwrite(STDERR, $exception->getMessage() . "\n");
    exit(1);
}