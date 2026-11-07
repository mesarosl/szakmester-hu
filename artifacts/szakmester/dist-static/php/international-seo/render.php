<?php
declare(strict_types=1);
namespace Szakmester\InternationalSeo;


/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
function escape(string $s): string { return htmlspecialchars($s, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8'); }
function normalizedPath(string $s): string {
    $s = rawurldecode($s);
    if ($s === '' || str_contains($s, "\0") || preg_match('~(?:^|/)\.\.(?:/|$)|[<>\\\\]~', $s)) return '/';
    return rtrim($s, '/') ?: '/';
}
function context(array $config, string $uri): array {
    $path = normalizedPath((string)(parse_url($uri, PHP_URL_PATH) ?: '/'));
    $query = []; parse_str((string)(parse_url($uri, PHP_URL_QUERY) ?: ''), $query);
    $rawScript = $query['script'] ?? $query['pismo'] ?? '';
    $script = is_string($rawScript) ? strtolower($rawScript) : '';
    $cyrl = in_array($script, ['cyr','cir','cyrl'], true);
    $row = null;
    foreach ($config['rows'] as $candidate) {
        if ($candidate['site'] !== $config['site']) continue;
        if (normalizedPath((string)parse_url($candidate['path'], PHP_URL_PATH)) !== $path) continue;
        if (($candidate['language'] === 'sr-Cyrl-RS') !== $cyrl && $candidate['country'] === 'rs') continue;
        $row = $candidate; break;
    }
    $market = null;
    foreach ($config['markets'] as $m) {
        if ($m['site'] !== $config['site']) continue;
        $prefix = explode('/', $m['route'])[0];
        if (!in_array($m['site'], ['fachmeister','mojmajstor'], true) || $path === '/'.$prefix || str_starts_with($path, '/'.$prefix.'/')) {
            $market = $m; break;
        }
    }
    $private = (bool)preg_match('~(?:^|/)(?:admin[^/]*|moderator[^/]*|login|account|belepes|regisztracio|f[ií]ok[^/]*|inloggen|registratie|autentificare|inregistrare|logowanie|rejestracja|prijava|registracija|anmeldung|registrierung)(?:/|$)~iu', $path);
    $clean = $row ? $row['path'] : ($path === '/' ? '/' : $path.(str_ends_with((string)parse_url($uri, PHP_URL_PATH), '/') ? '/' : ''));
    $keep = [];
    // Keep public record identity and explicit geographical/category selection,
    // not analytics identifiers, credentials or arbitrary search parameters.
    foreach (['type','transaction_type','id','profile','slug','country','master','masterId','worker','workerId','job','jobId','ad','adId','listing','listingId','article','articleId','daily-tip','lang','category','categoryId','subcategory','subcategoryId','city','cityId','location','region','varos','stadt','grad','miasto','oras'] as $key) {
        $v = $query[$key] ?? null;
        if (!$private && is_string($v) && preg_match('~^[\pL\pN _.,-]{1,100}$~u', $v)) $keep[$key] = $v;
    }
    if ($cyrl && ($row['country'] ?? $market['country'] ?? '') === 'rs') $keep['script'] = 'cyr';
    $clean = explode('?', $clean)[0];
    if ($keep) { ksort($keep); $clean .= '?'.http_build_query($keep, '', '&', PHP_QUERY_RFC3986); }
    $canonical = 'https://www.'.$config['domain'].$clean;
    $alternates = (!$private && !$keep && $row) ? $row['alternates'] : [];
    // The only intentional language parameter is a member of the same cluster.
    if (!$private && $row && $keep === ['script'=>'cyr']) $alternates = $row['alternates'];
    return compact('path','row','market','private','canonical','alternates','keep');
}
function render(string $html, ?array $config = null, ?string $uri = null): string {
    if (!str_contains(strtolower($html), '</head>') || http_response_code() >= 400) return $html;
    if ($config === null) {
        static $loaded = null;
        if ($loaded === null) $loaded = json_decode((string)file_get_contents(__DIR__.'/site.json'), true, 512, JSON_THROW_ON_ERROR);
        $config = $loaded;
    }
    $c = context($config, $uri ?? (string)($_SERVER['REQUEST_URI'] ?? '/'));
    $end = stripos($html, '</head>');
    $head = substr($html, 0, $end); $tail = substr($html, $end);
    // Attribute order, quote style and casing may vary across legacy entry pages.
    $head = preg_replace_callback('~<link\b[^>]*>~i', static function(array $m): string {
        if (preg_match('~\brel\s*=\s*(["\'])(canonical|alternate)\1~i', $m[0], $r)
            && (strtolower($r[2]) === 'canonical' || preg_match('~\bhreflang\s*=~i', $m[0]))) return '';
        return $m[0];
    }, $head);
    $head = preg_replace('~<script\b[^>]*\bid=["\']international-seo-config["\'][^>]*>.*?</script>~is', '', $head);
    $head = preg_replace('~<script\b[^>]*\bdata-international-seo=["\']true["\'][^>]*>.*?</script>~is', '', $head);
    preg_match('~<title\b[^>]*>(.*?)</title>~is', $head, $oldTitle);
    preg_match('~<meta\b(?=[^>]*\bname=["\']description["\'])[^>]*>~i', $head, $oldDescTag);
    preg_match('~\bcontent\s*=\s*(["\'])(.*?)\1~is', $oldDescTag[0] ?? '', $oldDesc);
    $title = $c['row']['title'] ?? html_entity_decode(strip_tags($oldTitle[1] ?? ''), ENT_QUOTES, 'UTF-8');
    $description = $c['row']['description'] ?? html_entity_decode($oldDesc[2] ?? '', ENT_QUOTES, 'UTF-8');
    $specific = array_intersect(array_keys($c['keep']), ['id','profile','slug','master','masterId','worker','workerId','job','jobId','ad','adId','listing','listingId','article','articleId','category','categoryId','subcategory','subcategoryId']);
    if ($specific && !$c['private']) {
        $existingTitle = html_entity_decode(strip_tags($oldTitle[1] ?? ''), ENT_QUOTES, 'UTF-8');
        $existingDescription = html_entity_decode($oldDesc[2] ?? '', ENT_QUOTES, 'UTF-8');
        if ($existingTitle !== '') $title = $existingTitle;
        if ($existingDescription !== '') $description = $existingDescription;
    }
    $country = $c['row']['name'] ?? $c['market']['name'] ?? '';
    // Preserve category/record-specific metadata supplied by existing renderers.
    if ((!$c['row'] || $specific) && !$c['private'] && $country !== '') {
        if ($title !== '' && !str_contains($title, $country)) $title .= ' — '.$country;
        if ($description !== '' && !str_contains($description, $country)) $description .= ' — '.$country.'.';
    }
    foreach (['category','subcategory','city','location','varos','stadt','grad','miasto','oras'] as $key) {
        $city = $c['keep'][$key] ?? '';
        if (in_array($key, ['category','subcategory'], true) && ctype_digit($city)) continue;
        if ($city !== '' && !str_contains($title, $city)) $title .= ' — '.$city;
        if ($city !== '' && !str_contains($description, $city)) $description .= ' — '.$city.'.';
    }
    $huCategory = null;
    if (($config['site'] ?? '') === 'szakmester') {
        require_once dirname(__DIR__).'/hu-route-integrity.php';
        $huCategory = \huAuditCategoryMetadata($c['path']);
        $queryForHu = [];
        parse_str((string)(parse_url($uri ?? ($_SERVER['REQUEST_URI'] ?? '/'), PHP_URL_QUERY) ?: ''), $queryForHu);
        $huPage = $huCategory ?? \huAuditSpecialMetadata($c['path'], $queryForHu);
        if ($huPage) {
            $title = $huPage['title']; $description = $huPage['description'];
            if ($huCategory) { $c['canonical'] = $huCategory['canonical']; $c['alternates'] = []; }
        }
    }
    if ($title !== '') {
        $head = preg_replace('~<title\b[^>]*>.*?</title>~is', '', $head);
        $head .= '<title>'.escape($title).'</title>';
    }
    $replaceMeta = static function(string $attribute, string $name, string $value) use (&$head): void {
        $head = preg_replace('~<meta\b(?=[^>]*\b'.preg_quote($attribute,'~').'=["\']'.preg_quote($name,'~').'["\'])[^>]*>~i', '', $head);
        $head .= '<meta '.$attribute.'="'.escape($name).'" content="'.escape($value).'">';
    };
    if ($description !== '') $replaceMeta('name','description',$description);
    if ($title !== '') { $replaceMeta('property','og:title',$title); $replaceMeta('name','twitter:title',$title); }
    if ($description !== '') { $replaceMeta('property','og:description',$description); $replaceMeta('name','twitter:description',$description); }
    $replaceMeta('property','og:url',$c['canonical']);
    $head .= '<link rel="canonical" href="'.escape($c['canonical']).'" data-international-seo="true">';
    foreach ($c['alternates'] as $a) $head .= '<link rel="alternate" hreflang="'.escape($a['language']).'" href="'.escape($a['url']).'" data-international-seo="true">';
    $clusters = []; $runtimeRows = [];
    foreach ($config['rows'] as $r) { $clusters[$r['family']] = $r['alternates']; unset($r['alternates']); $runtimeRows[] = $r; }
    $runtime = ['site'=>$config['site'],'domain'=>$config['domain'],'markets'=>$config['markets'],'rows'=>$runtimeRows,'clusters'=>$clusters];
    $head .= '<script type="application/json" id="international-seo-config">'.json_encode($runtime, JSON_UNESCAPED_UNICODE|JSON_UNESCAPED_SLASHES|JSON_HEX_TAG|JSON_HEX_AMP|JSON_HEX_APOS|JSON_HEX_QUOT).'</script>';
    $head .= '<script defer data-international-seo="true" src="'.escape($config['script']).'"></script>';
    $result = $head.$tail;
    /* HU_SEARCH_INTENT_FINAL_AUTHORITY */
    if(($config['site']??'')==='szakmester'){
        require_once dirname(__DIR__,2).'/services/HuSearchIntent.php';
        $result=\HuSearchIntent::document($result,$c['path'],$queryForHu??[],$c['canonical'],
            $c['private']?'noindex, follow':'index, follow',http_response_code()?:200);
        require_once dirname(__DIR__,2).'/services/HuSliderSeo.php';
        $result=\HuSliderSeo::document($result,$c['path'],$c['canonical'],$c['private']||!empty($queryForHu));
        /* BEGIN_HU_EMPLOYMENT_MAP */
        $employmentRoot=dirname(__DIR__,2);
        $employmentAssets='<link rel="stylesheet" data-hu-employment-style href="/css/hu-employment-map.css?v='.substr(hash_file('sha256',$employmentRoot.'/css/hu-employment-map.css'),0,12).'">'
            .'<script defer data-hu-employment-map src="/js/hu-employment-map.js?v='.substr(hash_file('sha256',$employmentRoot.'/js/hu-employment-map.js'),0,12).'"></script>';
        $result=str_ireplace('</head>',$employmentAssets.'</head>',$result);
        /* END_HU_EMPLOYMENT_MAP */
    }
    /* END_HU_SEARCH_INTENT_FINAL_AUTHORITY */
    if (($config['site'] ?? '') === 'szakmester') {
        if ($huCategory && !str_contains($result, 'data-hu-crawl-fallback')) $result = str_replace('</body>', '<div data-hu-crawl-fallback>'.$huCategory['noscript'].'</div></body>', $result);
        if (!str_contains($result, 'hu-function-repairs-v2.js')) $result = str_replace('</body>', '<script defer src="/js/hu-function-repairs-v2.js?v=hu-no-home-registration-caption-v2-20261018"></script></body>', $result);
        if (!str_contains($result, 'hu-content-completion.js')) $result = str_replace('</body>', '<script defer src="/js/hu-content-completion.js?v=hu-content-3"></script></body>', $result);
    }
    return $result;
}
