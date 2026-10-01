<?php
declare(strict_types=1);

function country_category_seo_escape(string $value): string
{
    return htmlspecialchars($value, ENT_QUOTES | ENT_SUBSTITUTE | ENT_HTML5, 'UTF-8');
}

function country_category_seo_validate_public_url(string $url): void
{
    $prefix = 'https://www.mojmajstor.eu/';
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
    $sections = [
        'slovenija' => 'kategorije',
        'hrvatska' => 'zanati',
        'bosna' => 'zanati',
        'srbija' => 'kategorije',
        'crna-gora' => 'zanati',
        'makedonija' => 'zanati',
    ];
    return isset($sections[$segments[0]]) && $sections[$segments[0]] === $segments[1];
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
    return '<nav aria-label="Breadcrumb"><ol>' . implode('', $items) . '</ol></nav>';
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
        $relation = country_category_seo_escape((string) ($page['parentRelation'] ?? ''));
        $parent = '<p>' . $relation . ' <a href="' . country_category_seo_escape(
            (string) $page['parentPath']
        ) . '">' . country_category_seo_escape($page['parentName']) . '</a>.</p>';
    }
    return '<main class="country-category-seo-fallback" lang="' . country_category_seo_escape($page['lang']) . '">'
        . country_category_seo_breadcrumbs($page['breadcrumbs'] ?? [])
        . '<p class="country-category-seo-eyebrow">' . country_category_seo_escape((string) ($page['groupName'] ?? '')) . '</p>'
        . '<h1>' . country_category_seo_escape($page['itemName']) . '</h1>'
        . $lead
        . $parent
        . '<section aria-label="Opis usluge">'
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
    if (!country_category_seo_is_route($routePath)) {
        return $html;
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
    $route = $manifest['routes'][$routePath] ?? null;
    if (!is_array($route)) {
        return $html;
    }
    $locale = (string) ($route['defaultLocale'] ?? 'hr');
    if (substr($routePath, 0, 8) === '/srbija/' && isset($_GET['script'])) {
        if ($_GET['script'] === 'cyr') {
            $locale = 'rs-cyr';
        } elseif ($_GET['script'] === 'lat') {
            $locale = 'rs-lat';
        }
    }
    if (!isset($route['variants'][$locale]) && isset($route['defaultLocale'])) {
        $locale = (string) $route['defaultLocale'];
    }
    $page = $route['variants'][$locale] ?? null;
    if (!is_array($page) || !isset($page['title'], $page['description'], $page['canonical'], $page['lang'])) {
        throw new RuntimeException('The requested country category publication entry is incomplete.');
    }
    country_category_seo_validate_public_url((string) $page['canonical']);
    if (parse_url((string) $page['canonical'], PHP_URL_PATH) !== $routePath) {
        throw new RuntimeException('The category canonical URL does not match its clean route.');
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
    $style = '<style>.country-category-seo-fallback{max-width:1150px;margin:0 auto;padding:42px 24px 68px;color:#34464a;font:16px/1.8 Inter,Arial,sans-serif}.country-category-seo-fallback h1{margin:20px 0 12px;color:#273c46;font:600 clamp(31px,4vw,44px)/1.12 "Playfair Display",Georgia,serif}.country-category-seo-fallback nav ol{display:flex;flex-wrap:wrap;gap:8px;list-style:none;margin:0;padding:0;font-size:14px}.country-category-seo-fallback nav li+li:before{content:"/";margin-right:8px;color:#718096}.country-category-seo-fallback a{color:#285267;text-underline-offset:3px}.country-category-seo-fallback p{max-width:80ch}.country-category-seo-fallback .country-category-seo-lead{font-size:18px;font-weight:600}.country-category-seo-fallback .country-category-seo-eyebrow{margin:25px 0 0;color:#56717b;font-size:13px;font-weight:700;text-transform:uppercase;letter-spacing:.08em}</style>';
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