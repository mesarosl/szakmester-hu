<?php
declare(strict_types=1);

// Supplements existing public documents; does not write data or alter mounted UI.

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
require_once __DIR__.'/hu-tips-public.php';
require_once __DIR__.'/hu-technical-audit.php';
function huDocumentTypes(mixed $value): array
{
    if (!is_array($value)) return [];
    $types = [];
    if (isset($value['@type'])) $types = (array)$value['@type'];
    foreach ($value as $key => $child) {
        if (($key === '@graph' || is_int($key)) && is_array($child)) {
            $types = array_merge($types, huDocumentTypes($child));
        }
    }
    return array_values(array_unique($types));
}

function huDocumentContract(string $html): string
{
    require_once __DIR__.'/hu-approved-copy.php';
    $html = huTipsDocument($html);
    \Szakmester\VerifiedPublicAudit\applyHeaders();
    if (http_response_code() === 404 && preg_match('~<html\b~i', $html)) return \Szakmester\VerifiedPublicAudit\notFoundDocument();
    if (http_response_code() >= 400 || !preg_match('~<html\b~i', $html) || stripos($html, '</head>') === false) return $html;
    $end = stripos($html, '</head>');
    $head = substr($html, 0, $end);
    $scan = preg_replace('~<script\b[^>]*>[\s\S]*?</script>~i', '', $head);
    if (preg_match('~<meta\b(?=[^>]*(?:name=["\']robots["\']))[^>]*\bcontent=["\'][^"\']*noindex~i', $scan)) return $html;
    $attribute = static function (string $pattern) use ($scan): string {
        return preg_match($pattern, $scan, $m) ? html_entity_decode($m[1], ENT_QUOTES | ENT_HTML5, 'UTF-8') : '';
    };
    $canonical = $attribute('~<link\b(?=[^>]*\brel=["\']canonical["\'])[^>]*\bhref=["\']([^"\']+)~i');
    $title = $attribute('~<title\b[^>]*>([\s\S]*?)</title>~i');
    $description = $attribute('~<meta\b(?=[^>]*\bname=["\']description["\'])[^>]*\bcontent=["\']([^"\']*)~i');
    $parsed = parse_url($canonical);
    if (!$title || !is_array($parsed) || !in_array(strtolower($parsed['host'] ?? ''), ['szakmester.hu', 'www.szakmester.hu'], true)) return $html;
    $canonical = preg_replace('~^https?://szakmester\.hu(?=/|$)~i', 'https://www.szakmester.hu', $canonical);
    $name = preg_replace('~\s*[|–-]\s*szakmester(?:\.hu)?\s*$~iu', '', strip_tags($title));
    $types = [];
    preg_match_all('~<script\b(?=[^>]*\btype=["\']application/ld\+json["\'])[^>]*>([\s\S]*?)</script>~i', $html, $scripts);
    foreach ($scripts[1] as $json) {
        try { $types = array_merge($types, huDocumentTypes(json_decode($json, true, 512, JSON_THROW_ON_ERROR))); }
        catch (JsonException) { /* Existing data is reported separately, never concealed. */ }
    }
    $graph = [];
    if (!in_array('WebPage', $types, true)) {
        $graph[] = ['@type'=>'WebPage', '@id'=>$canonical.'#webpage', 'url'=>$canonical, 'name'=>$name,
            'description'=>$description, 'inLanguage'=>'hu-HU', 'isPartOf'=>['@id'=>'https://www.szakmester.hu/#website']];
    }
    if (!in_array('BreadcrumbList', $types, true)) {
        $items = [['@type'=>'ListItem', 'position'=>1, 'name'=>'Főoldal', 'item'=>'https://www.szakmester.hu/']];
        $path = $parsed['path'] ?? '/';
        if ($path !== '/') {
            if (str_starts_with($path, '/szakmesterek/') || $path === '/hirdetes.php') {
                $items[] = ['@type'=>'ListItem', 'position'=>2, 'name'=>'Szakmesterek',
                    'item'=>'https://www.szakmester.hu/szakmesterek_mesterek_szakemberek_szakik_jomesterek_joszakember_ugyes-mester'];
            }
            $items[] = ['@type'=>'ListItem', 'position'=>count($items)+1, 'name'=>$name, 'item'=>$canonical];
        }
        $graph[] = ['@type'=>'BreadcrumbList', '@id'=>$canonical.'#breadcrumb', 'itemListElement'=>$items];
    }
    if ($graph) {
        $json = json_encode(['@context'=>'https://schema.org', '@graph'=>$graph],
            JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT | JSON_THROW_ON_ERROR);
        $html = substr_replace($html, '<script type="application/ld+json" data-hu-document-contract>'.$json.'</script>', $end, 0);
    }
    // Untouched React mounts can show real metadata before JS. React replaces it normally.
    $bodyScan = preg_replace('~<(script|style|template|noscript)\b[^>]*>[\s\S]*?</\1>~i', '', $html);
    if (!preg_match('~<h1\b~i', $bodyScan)) {
        $escape = static fn(string $value): string => htmlspecialchars($value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
        $fallback = '<main data-hu-initial-document><h1>'.$escape($name).'</h1><p>'.$escape($description).'</p></main>';
        $html = preg_replace_callback('~(<div\b[^>]*\bid=["\']root["\'][^>]*>)(?:\s|<noscript>[\s\S]*?</noscript>)*(</div>)~i',
            static fn(array $match): string => $match[1].$fallback.$match[2], $html, 1);
    }
    // Only the two owner-reported header destinations: keep their existing
    // hash-router URL, but do not download a second HTML document to reach it.
    $headerDestinations = [
        '/szakmesterek_mesterek_szakemberek_szakik_jomesterek_joszakember_ugyes-mester',
        '/munkaborze-hirdetesek_mestereknek_munkafeladatok_csinald_meg_javitasok',
    ];
    if (in_array(rtrim($parsed['path'] ?? '/', '/'), $headerDestinations, true)) {
        $html = str_replace(
            "window.location.replace('/#' + path + window.location.search);",
            "window.history.replaceState(window.history.state, '', '/#' + path + window.location.search);",
            $html
        );
        if (preg_match('~<main\b[^>]*\bdata-hu-initial-document\b~i', $html)
            && !str_contains($html, 'data-hu-header-startup')) {
            // Class is set before the body can paint. No-JS retains the original
            // text; module failure or a stalled boot reveals it as a fallback.
            $startup = <<<'HTML'
<style data-hu-header-startup>html.hu-header-starting #root>main[data-hu-initial-document]{visibility:hidden;min-height:100vh}</style><script data-hu-header-startup>(function(){var d=document.documentElement;d.classList.add('hu-header-starting');var timer=setTimeout(reveal,15000);function reveal(){clearTimeout(timer);d.classList.remove('hu-header-starting')}window.addEventListener('error',function(e){if(e.target&&e.target.tagName==='SCRIPT'&&e.target.type==='module')reveal()},true)})();</script>
HTML;
            $html = preg_replace_callback('~<head\b[^>]*>~i',
                static fn(array $match): string => $match[0].$startup, $html, 1);
        }
    }
    if (!str_contains($html, 'data-hu-postal-loader')) {
        $html = str_ireplace('</body>', '<script defer data-hu-postal-loader src="/js/hu-contact-address.js?v=2"></script></body>', $html);
    }
    if (!str_contains($html, 'data-hu-ibox-loader')) {
        $html = str_ireplace('</body>', '<script defer data-hu-ibox-loader src="/js/hu-ibox.js?v=hu-helper-learning-20261106"></script></body>', $html);
    }
    $html=huApprovedCopyDocument($html);
    $html=\Szakmester\VerifiedPublicAudit\augmentHead($html);
    return preg_replace_callback('~(\b(?:href|src|action)\s*=\s*["\'])https?://szakmester\.hu(?=[/"\'?#])~i',
        static fn(array $match): string => $match[1].'https://www.szakmester.hu', $html);
}

if (!defined('HU_DOCUMENT_CONTRACT_INSTALLED')) {
    define('HU_DOCUMENT_CONTRACT_INSTALLED', true);
    ob_start('huDocumentContract');
}
