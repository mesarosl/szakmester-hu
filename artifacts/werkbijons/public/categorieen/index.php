<?php
declare(strict_types=1);
// SITE CONTENT PROTECTION PHP
require_once dirname(__DIR__) . '/php/content-protection/guard.php';
\Szakmester\Security\guardPublicDocument();


function wbo_html($value)
{
    return htmlspecialchars((string) $value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

function wbo_fail($status, $message)
{
    http_response_code((int) $status);
    header('Content-Type: text/html; charset=UTF-8');
    header('X-Robots-Tag: noindex, follow');
    echo '<!doctype html><html lang="nl"><head><meta charset="utf-8"><meta name="robots" content="noindex, follow"><title>'
        . wbo_html($message)
        . '</title></head><body><main><h1>'
        . wbo_html($message)
        . '</h1></main></body></html>';
    exit;
}

function wbo_string_field($record, $field)
{
    return is_array($record) && isset($record[$field]) && is_string($record[$field])
        ? trim($record[$field])
        : '';
}

function wbo_valid_slug($value)
{
    return is_string($value) && $value !== '' &&
        $value === trim($value) && $value !== '.' && $value !== '..' &&
        preg_match('//u', $value) === 1 &&
        !preg_match('/[\/\\\\\x00-\x1F\x7F]/u', $value);
}

function wbo_slug_key($value)
{
    $value = trim((string) $value);
    if ($value === '' || preg_match('//u', $value) !== 1) {
        return '';
    }

    if (class_exists('Normalizer')) {
        $decomposed = Normalizer::normalize($value, Normalizer::FORM_D);
        if (is_string($decomposed)) {
            $value = preg_replace('/\p{Mn}+/u', '', $decomposed);
        }
    } elseif (function_exists('iconv')) {
        $transliterated = iconv('UTF-8', 'ASCII//TRANSLIT//IGNORE', $value);
        if (is_string($transliterated)) {
            $value = $transliterated;
        }
    }

    return function_exists('mb_strtolower')
        ? mb_strtolower($value, 'UTF-8')
        : strtolower($value);
}

function wbo_record_matches($record, $segment, $fields)
{
    if (!wbo_valid_slug($segment)) {
        return false;
    }
    $segmentKey = wbo_slug_key($segment);
    if ($segmentKey === '') {
        return false;
    }
    foreach ($fields as $field) {
        $candidate = is_array($record) && isset($record[$field]) ? $record[$field] : null;
        if (wbo_valid_slug($candidate) && wbo_slug_key($candidate) === $segmentKey) {
            return true;
        }
    }
    return false;
}

function wbo_route_alias_values($record)
{
    $aliases = array();
    if (!is_array($record)) {
        return $aliases;
    }

    if (isset($record['sourceSlug']) && wbo_valid_slug($record['sourceSlug'])) {
        $aliases[] = $record['sourceSlug'];
    }
    foreach (array('sourceAliases', 'routeAliases') as $field) {
        if (!isset($record[$field]) || !is_array($record[$field])) {
            continue;
        }
        foreach ($record[$field] as $alias) {
            if (wbo_valid_slug($alias)) {
                $aliases[] = $alias;
            }
        }
    }
    return $aliases;
}

function wbo_unique_match($records, $segment, $canonicalField)
{
    $canonicalMatches = array();
    foreach ($records as $record) {
        if (wbo_record_matches($record, $segment, array($canonicalField))) {
            $canonicalMatches[] = $record;
        }
    }
    if (count($canonicalMatches) === 1) {
        return $canonicalMatches[0];
    }
    if (count($canonicalMatches) > 1) {
        return null;
    }

    $aliasMatches = array();
    foreach ($records as $record) {
        $matchesAlias = false;
        foreach (wbo_route_alias_values($record) as $alias) {
            if (wbo_slug_key($alias) === wbo_slug_key($segment)) {
                $matchesAlias = true;
                break;
            }
        }
        if ($matchesAlias) {
            $id = wbo_string_field($record, 'id');
            if ($id !== '') {
                $aliasMatches[$id] = $record;
            }
        }
    }
    return count($aliasMatches) === 1 ? reset($aliasMatches) : null;
}

function wbo_load_catalog()
{
    $catalogPath = dirname(__DIR__) . '/data/category-catalog.nl.json';
    if (!is_file($catalogPath) || !is_readable($catalogPath)) {
        error_log('WerkBijOns category dispatcher: public category catalogue is unavailable.');
        return null;
    }
    $json = file_get_contents($catalogPath);
    if (!is_string($json)) {
        error_log('WerkBijOns category dispatcher: public category catalogue could not be read.');
        return null;
    }
    $catalog = json_decode($json, true);
    if (json_last_error() !== JSON_ERROR_NONE || !is_array($catalog) ||
        !isset($catalog['groups'], $catalog['parents'], $catalog['children']) ||
        !is_array($catalog['groups']) || !is_array($catalog['parents']) ||
        !is_array($catalog['children'])) {
        error_log('WerkBijOns category dispatcher: public category catalogue has an invalid schema.');
        return null;
    }

    $parentIds = array();
    foreach ($catalog['parents'] as $parent) {
        $id = wbo_string_field($parent, 'id');
        if ($id === '' || !wbo_valid_slug(isset($parent['urlSlug']) ? $parent['urlSlug'] : null) ||
            !wbo_valid_slug(isset($parent['sourceSlug']) ? $parent['sourceSlug'] : null) ||
            isset($parentIds[$id])) {
            error_log('WerkBijOns category dispatcher: public category catalogue has invalid parent routes.');
            return null;
        }
        $parentIds[$id] = true;
    }
    $childIds = array();
    foreach ($catalog['children'] as $child) {
        $id = wbo_string_field($child, 'id');
        if ($id === '' || isset($childIds[$id]) ||
            !wbo_valid_slug(isset($child['urlSlug']) ? $child['urlSlug'] : null) ||
            !wbo_valid_slug(isset($child['sourceSlug']) ? $child['sourceSlug'] : null) ||
            !isset($parentIds[wbo_string_field($child, 'parentId')])) {
            error_log('WerkBijOns category dispatcher: public category catalogue has invalid child routes.');
            return null;
        }
        $childIds[$id] = true;
    }
    return $catalog;
}

function wbo_request_segments()
{
    $requestUri = isset($_SERVER['REQUEST_URI']) ? (string) $_SERVER['REQUEST_URI'] : '';
    $path = parse_url($requestUri, PHP_URL_PATH);
    if (!is_string($path)) {
        return null;
    }
    if ($path === '/categorieen' || $path === '/categorieen/' ||
        $path === '/categorieen/index.php') {
        return array();
    }
    if (strpos($path, '/categorieen/') !== 0) {
        return null;
    }

    $tail = substr($path, strlen('/categorieen/'));
    $tail = rtrim($tail, '/');
    if ($tail === '') {
        return array();
    }
    $rawSegments = explode('/', $tail);
    if (count($rawSegments) > 2) {
        return null;
    }

    $segments = array();
    foreach ($rawSegments as $rawSegment) {
        $segment = rawurldecode($rawSegment);
        if ($segment === '' || $segment === '.' || $segment === '..' ||
            preg_match('//u', $segment) !== 1 ||
            strpos($segment, '/') !== false || strpos($segment, '\\') !== false ||
            preg_match('/[\x00-\x1F\x7F]/', $segment)) {
            return null;
        }
        $segments[] = $segment;
    }
    return $segments;
}

function wbo_canonical_segment($slug)
{
    return rawurlencode((string) $slug);
}

function wbo_meta_tag($html, $attribute, $key, $value)
{
    $safeKey = preg_quote($key, '~');
    $pattern = '~<meta\b(?=[^>]*\b' . $attribute . '\s*=\s*([\'"])' . $safeKey . '\1)[^>]*>~i';
    $matches = array();
    $safeValue = wbo_html($value);
    if (preg_match($pattern, $html, $matches) === 1) {
        $tag = $matches[0];
        $contentPattern = '~\bcontent\s*=\s*([\'"])[^\'"]*\1~i';
        if (preg_match($contentPattern, $tag) === 1) {
            $tag = preg_replace($contentPattern, 'content="' . $safeValue . '"', $tag, 1);
        } else {
            $tag = rtrim(substr($tag, 0, -1)) . ' content="' . $safeValue . '">';
        }
        return preg_replace($pattern, $tag, $html, 1);
    }

    $tag = '<meta ' . $attribute . '="' . wbo_html($key) . '" content="' . $safeValue . '" />';
    return preg_replace('~</head>~i', $tag . "\n</head>", $html, 1);
}

function wbo_canonical_tag($html, $canonical)
{
    $pattern = '~<link\b(?=[^>]*\brel\s*=\s*([\'"])canonical\1)[^>]*>~i';
    $matches = array();
    $safeCanonical = wbo_html($canonical);
    if (preg_match($pattern, $html, $matches) === 1) {
        $tag = $matches[0];
        $hrefPattern = '~\bhref\s*=\s*([\'"])[^\'"]*\1~i';
        if (preg_match($hrefPattern, $tag) === 1) {
            $tag = preg_replace($hrefPattern, 'href="' . $safeCanonical . '"', $tag, 1);
        } else {
            $tag = rtrim(substr($tag, 0, -1)) . ' href="' . $safeCanonical . '">';
        }
        return preg_replace($pattern, $tag, $html, 1);
    }

    return preg_replace(
        '~</head>~i',
        '<link rel="canonical" href="' . $safeCanonical . '" />' . "\n</head>",
        $html,
        1,
    );
}

function wbo_apply_metadata($html, $title, $description, $canonical)
{
    if (!preg_match('~<meta\b(?=[^>]*\bname\s*=\s*([\'"])robots\1)(?=[^>]*\bcontent\s*=\s*([\'"])(?:noindex|index)\b)[^>]*>~i', $html)) {
        error_log('WerkBijOns category dispatcher: root entry robots directive is missing.');
        wbo_fail(500, 'De vakgids is tijdelijk niet beschikbaar.');
    }

    $html = preg_replace('~<title\b[^>]*>.*?</title>~is', '<title>' . wbo_html($title) . '</title>', $html, 1);
    $html = wbo_meta_tag($html, 'name', 'robots', 'index, follow');
    $html = wbo_meta_tag($html, 'name', 'description', $description);
    $html = wbo_meta_tag($html, 'property', 'og:title', $title);
    $html = wbo_meta_tag($html, 'property', 'og:description', $description);
    $html = wbo_meta_tag($html, 'property', 'og:url', $canonical);
    $html = wbo_meta_tag($html, 'name', 'twitter:title', $title);
    $html = wbo_meta_tag($html, 'name', 'twitter:description', $description);
    $html = wbo_canonical_tag($html, $canonical);
    return $html;
}

if (defined('WBO_CATEGORY_DISPATCHER_TEST_LIBRARY') && WBO_CATEGORY_DISPATCHER_TEST_LIBRARY === true) {
    return;
}

$segments = wbo_request_segments();
if (!is_array($segments)) {
    wbo_fail(404, 'Deze vakrichting is niet gevonden.');
}

$catalog = wbo_load_catalog();
if (!is_array($catalog)) {
    wbo_fail(503, 'De vakgids is tijdelijk niet beschikbaar.');
}

$parent = null;
$child = null;
if (count($segments) > 0) {
    $parent = wbo_unique_match($catalog['parents'], $segments[0], 'urlSlug');
    if (!is_array($parent)) {
        wbo_fail(404, 'Deze vakrichting is niet gevonden.');
    }
}
if (count($segments) > 1) {
    $parentId = wbo_string_field($parent, 'id');
    $children = array_values(array_filter($catalog['children'], function ($record) use ($parentId) {
        return wbo_string_field($record, 'parentId') === $parentId;
    }));
    $child = wbo_unique_match($children, $segments[1], 'urlSlug');
    if (!is_array($child)) {
        wbo_fail(404, 'Deze vakrichting is niet gevonden.');
    }
}

$canonicalPath = 'https://www.werkbijons.eu/categorieen/';
$title = 'Beroepen en vakgebieden — WerkBijOns';
$description = 'Lees heldere Nederlandse beschrijvingen van beroepen en vakgebieden. De gids is informatief; openbare profielen en opdrachten zijn gepauzeerd.';
if (is_array($parent)) {
    $parentSlug = wbo_string_field($parent, 'urlSlug');
    $canonicalPath .= wbo_canonical_segment($parentSlug) . '/';
    $parentName = wbo_string_field($parent, 'name');
    $title = wbo_string_field($parent, 'seoTitle');
    if ($title === '') {
        $title = $parentName . ' — Beroepen en vakgebieden | WerkBijOns';
    }
    $description = wbo_string_field($parent, 'seoDescription');
    if ($description === '') {
        $description = wbo_string_field($parent, 'shortDescription');
    }
}
if (is_array($child)) {
    $childSlug = wbo_string_field($child, 'urlSlug');
    $canonicalPath .= wbo_canonical_segment($childSlug) . '/';
    $title = wbo_string_field($child, 'seoTitle');
    if ($title === '') {
        $title = wbo_string_field($parent, 'seoTitle');
    }
    if ($title === '') {
        $title = wbo_string_field($child, 'name') . ' — Beroepen en vakgebieden | WerkBijOns';
    }
    $description = wbo_string_field($child, 'seoDescription');
    if ($description === '') {
        $description = wbo_string_field($parent, 'seoDescription');
    }
    if ($description === '') {
        $description = wbo_string_field($child, 'shortDescription');
    }
    if ($description === '') {
        $description = wbo_string_field($parent, 'shortDescription');
    }
}
if ($description === '') {
    wbo_fail(503, 'De vakgids is tijdelijk niet beschikbaar.');
}

$entryPath = dirname(__DIR__) . '/index.html';
if (!is_file($entryPath) || !is_readable($entryPath)) {
    error_log('WerkBijOns category dispatcher: root HTML entry is unavailable.');
    wbo_fail(503, 'De vakgids is tijdelijk niet beschikbaar.');
}
$html = file_get_contents($entryPath);
if (!is_string($html)) {
    error_log('WerkBijOns category dispatcher: root HTML entry could not be read.');
    wbo_fail(503, 'De vakgids is tijdelijk niet beschikbaar.');
}

header('Content-Type: text/html; charset=UTF-8');
header('X-Robots-Tag: index, follow');
echo \Szakmester\Security\protectHtml(wbo_apply_metadata($html, $title, $description, $canonicalPath));