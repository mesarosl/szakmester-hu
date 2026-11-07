<?php
declare(strict_types=1);

// HU-only document correction. No account, catalogue or admin data is written.

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
function huAuditKnownRoute(string $path): bool
{
    $static = ['/', '/kontakt', '/arjegyzek', '/impresszum', '/aszf', '/adatvedelem',
        '/cookie-kezeles', '/szabalyzat', '/rolunk', '/hirdetes-feladasa', '/webshop',
        '/szakember-hirdetesek', '/mesterek-hirdetesei', '/allasborze-allashirdetesek-allas-kereses', '/munkat-keresok', '/tippek-trukkok',
        '/szakmestereknak', '/regisztracio', '/regisztracio/mester',
        '/regisztracio/megrendelo', '/regisztracio/munkas', '/belepés', '/belépés',
        '/belepes', '/biztositas'];
    if (in_array($path, $static, true)) return true;
    return (bool)preg_match('~^/(?:szakember-kategoria-mester-kategoriak-mestersegek-leirasai(?:/[^/]+){0,2}|szakmesterek_mesterek_szakemberek_szakik_jomesterek_joszakember_ugyes-mester(?:/[^/]+)?|munkaborze-hirdetesek_mestereknek_munkafeladatok_csinald_meg_javitasok(?:/[^/]+)?|tippek-trukkok/[^/]+)$~u', $path);
}

function huAuditCategoryMetadata(string $path, ?string $root = null): ?array
{
    $base = '/szakember-kategoria-mester-kategoriak-mestersegek-leirasai';
    if ($path !== $base && !str_starts_with($path, $base.'/')) return null;
    $root = $root ?? dirname(__DIR__);
    $escape = static fn($v) => htmlspecialchars((string)$v, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
    $catalog = json_decode((string)file_get_contents($root.'/data/categories.json'), true, 512, JSON_THROW_ON_ERROR);
    if (!is_array($catalog)) throw new RuntimeException('Catalog unavailable');
    $items = [];
    foreach ($catalog as $item) if (is_array($item) && ($item['isActive'] ?? true)) $items[$item['slug']] = $item;
    if ($path === $base) {
        $links = '';
        foreach ($items as $slug => $item) $links .= '<li><a href="'.$base.'/'.rawurlencode($slug).'">'.$escape($item['name']).'</a></li>';
        return ['title'=>'Mesterségek leírása – szakmakategóriák | szakmester.hu',
            'description'=>'Ismerje meg a szakmakategóriákat és a mesterségek feladatait. A szakmaleírásokból a kapcsolódó alkategóriákhoz is továbbléphet.',
            'canonical'=>'https://www.szakmester.hu'.$base, 'robots'=>'index, follow',
            'noscript'=>'<noscript><main><h1>Mesterségek leírása</h1><ul>'.$links.'</ul></main></noscript>'];
    }
    $segments = explode('/', substr($path, strlen($base) + 1));
    if (count($segments) > 2 || !isset($items[$segments[0]])) return null;
    $item = $items[$segments[0]]; $page = null;
    if (count($segments) === 2) {
        $file = $root.'/admin-data/subcategories.json';
        $rows = json_decode((string)file_get_contents($file), true, 512, JSON_THROW_ON_ERROR);
        foreach ($rows as $row) {
            if (($row['parentSlug'] ?? '') === $segments[0] && ($row['slug'] ?? '') === $segments[1]) { $item = $row; $page = $row; break; }
        }
        if ($page === null) return null;
    } else {
        $protected = $root.'/admin-data/category-pages.json';
        $file = is_file($protected) ? $protected : $root.'/data/category-pages.json';
        $rows = json_decode((string)file_get_contents($file), true, 512, JSON_THROW_ON_ERROR);
        foreach ($rows as $row) if (($row['slug'] ?? '') === $segments[0]) { $page = $row; break; }
    }
    $name = (string)$item['name'];
    $title = trim((string)($page['metaTitle'] ?? ''));
    if ($title === '' || $title === ($item['slug'] ?? '') || preg_match('~^[a-z0-9-]+$~D', $title)) {
        $title = $name.' – szakmaleírás és szakemberek | Szakmester.hu';
    }
    $description = trim((string)($page['metaDescription'] ?? $page['shortDescription'] ?? ''));
    $description = html_entity_decode(strip_tags($description), ENT_QUOTES | ENT_HTML5, 'UTF-8');
    $body = trim((string)($page['description'] ?? $page['shortDescription'] ?? ''));
    if ($body === '') $body = trim((string)($item['description'] ?? $item['shortDescription'] ?? ''));
    $plain = trim((string)preg_replace('/\s+/u', ' ', html_entity_decode(strip_tags($body), ENT_QUOTES | ENT_HTML5, 'UTF-8')));
    if ($description === '' || $description === ($item['slug'] ?? '') || preg_match('~^[a-z0-9-]+$~D', $description)) {
        $letters = preg_split('//u', $plain, -1, PREG_SPLIT_NO_EMPTY);
        $description = $letters ? implode('', array_slice($letters, 0, 160)) : $name.': szakmaleírás, feladatok és kapcsolódó szakemberek a Szakmester.hu oldalon.';
    }
    // A no-JS fallback must not trust stored WYSIWYG markup.
    $fallback = '<noscript><main><h1>'.$escape($name).'</h1><p>'.nl2br($escape(html_entity_decode(strip_tags($body), ENT_QUOTES | ENT_HTML5, 'UTF-8'))).'</p><p><a href="'.$base.'">Összes mesterség</a></p></main></noscript>';
    return ['title'=>$title, 'description'=>$description, 'canonical'=>'https://www.szakmester.hu'.$path,
        'robots'=>'index, follow', 'noscript'=>$fallback, 'name'=>$name, 'content'=>$plain,
        'categorySlug'=>$segments[0], 'subcategorySlug'=>$segments[1]??null,
        'shortDescription'=>trim((string)($page['shortDescription'] ?? ''))];
}

function huAuditSpecialMetadata(string $path, array $query = []): ?array
{
    $map = [
        '/hirdetes-feladasa'=>['Hirdetési érdeklődés és visszahívás | szakmester.hu', 'Hirdetési csomagokkal kapcsolatos érdeklődés és visszahívási kérelem a szakmester.hu szerkesztőségének. Nem munkahirdetés-feladás.'],
        '/szabalyzat'=>['Működési szabályzat | szakmester.hu', 'A szakmester.hu használatának és közösségi működésének szabályai, tájékoztatók és kapcsolódó feltételek.'],
        '/biztositas'=>['Biztosítási tájékoztató | szakmester.hu', 'Biztosítási tájékoztató és kapcsolati lehetőségek a szakmester.hu magyarországi oldalán.'],
        '/munkaborze-hirdetesek_mestereknek_munkafeladatok_csinald_meg_javitasok'=>['Munkabörze – munkák és munkafeladás | szakmester.hu', 'Munkák és munkafeladás a Szakmester Munkabörzén. Új hirdetést igazolt fiókból küldhet be; nyilvános megjelenés csak adminisztrátori jóváhagyás után.'],
    ];
    if ($path === '/premium-shop/index.php' || $path === '/premium-shop') {
        $rental = ($query['type'] ?? '') === 'rental';
        $map[$path] = $rental
            ? ['Bérelhető gépek és eszközök – kategóriák | szakmester.hu', 'Böngésszen a gépek és eszközök bérlési kategóriái között a Szakmester online piacterén. A kérelem nem jelent automatikus foglalást.']
            : ['Eladó termékek – piactéri kategóriák | szakmester.hu', 'Eladási termékkategóriák és a nyilvánosan elérhető kínálat a Szakmester online piacterén. A részleteket az eladóval egyeztesse.'];
        if (($query['type'] ?? 'all') === 'all') $map[$path] = ['Online piac és bérlés – kategóriák | szakmester.hu', 'Böngésszen az eladási és bérlési kategóriák között a Szakmester online piacterén. Eladó termékek, bérelhető gépek és kapcsolati lehetőségek.'];
    }
    return isset($map[$path]) ? ['title'=>$map[$path][0], 'description'=>$map[$path][1]] : null;
}

function huAuditHead(string $html, array $metadata): string
{
    $end = stripos($html, '</head>');
    if ($end === false) return $html;
    $head = substr($html, 0, $end);
    // Do not rewrite apparent markup inside an inline script.
    $parts = preg_split('~(<script\b[^>]*>.*?</script>)~is', $head, -1, PREG_SPLIT_DELIM_CAPTURE);
    foreach ($parts as $i => $part) {
        if (preg_match('~^<script\b~i', $part)) continue;
        $part = preg_replace('~<title\b[^>]*>.*?</title>~is', '', $part);
        $part = preg_replace('~<meta\b(?=[^>]*\b(?:name=["\'](?:description|robots|twitter:title|twitter:description)["\']|property=["\']og:(?:title|description|url)["\']))[^>]*>~i', '', $part);
        $parts[$i] = preg_replace('~<link\b(?=[^>]*\brel=["\']canonical["\'])[^>]*>~i', '', $part);
    }
    $escape = static fn($v) => htmlspecialchars((string)$v, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
    $head = implode('', $parts).'<title>'.$escape($metadata['title']).'</title>';
    foreach (['description', 'robots'] as $key) {
        $head .= '<meta name="'.$key.'" content="'.$escape($metadata[$key]).'">';
    }
    foreach (['title', 'description'] as $key) {
        $head .= '<meta property="og:'.$key.'" content="'.$escape($metadata[$key]).'">';
        $head .= '<meta name="twitter:'.$key.'" content="'.$escape($metadata[$key]).'">';
    }
    $head .= '<meta property="og:url" content="'.$escape($metadata['canonical']).'">';
    $head .= '<link rel="canonical" href="'.$escape($metadata['canonical']).'">';
    return $head.substr($html, $end);
}

function huAuditDocument(string $html, array $page): string
{
    $path = rawurldecode($page['path']);
    $known = huAuditKnownRoute($path);
    if (!$known && http_response_code() < 400) http_response_code(404);
    $missing = http_response_code() === 404;
    if ($missing) {
        $page['title'] = 'Az oldal nem található | szakmester.hu — Magyarország';
        $page['description'] = 'A keresett oldal nem található. A főoldal, a szakmakategóriák és a kapcsolati lehetőségek továbbra is elérhetők.';
        $page['canonical'] = 'https://www.szakmester.hu'.($page['path'] === '/' ? '/' : $page['path']);
        $page['robots'] = 'noindex, follow';
        $marker = '<meta name="hu-route-missing" content="'.htmlspecialchars($path, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8').'">';
        $html = str_replace('</head>', $marker.'</head>', $html);
        $page['noscript'] = '<noscript><main><h1>Az oldal nem található</h1><p><a href="/">Főoldal</a> · <a href="/szakember-kategoria-mester-kategoriak-mestersegek-leirasai">Szakmakategóriák</a> · <a href="/kontakt">Kapcsolat</a></p></main></noscript>';
    }
    if ($page['category'] || $missing) {
        $html = huAuditHead($html, $page);
        // The live HTML no longer contains the former __SZ_NOSCRIPT__ placeholder.
        if (!str_contains($html, 'data-hu-crawl-fallback')) {
            $html = str_replace('</body>', '<div data-hu-crawl-fallback>'.$page['noscript'].'</div></body>', $html);
        }
    }
    if (!str_contains($html, 'hu-function-repairs-v2.js')) {
        $html = str_replace('</body>', '<script defer src="/js/hu-function-repairs-v2.js?v=hu-layout-20261103"></script></body>', $html);
    }
    if (!str_contains($html, 'hu-content-completion.js')) {
        $html = str_replace('</body>', '<script defer src="/js/hu-content-completion.js?v=hu-content-3"></script></body>', $html);
    }
    return $html;
}
