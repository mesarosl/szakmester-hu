<?php
declare(strict_types=1);
/* Public projections only. Never writes the protected editorial stores. */
if (!headers_sent()) header_remove('X-Powered-By');

function huTipsPublished(): array
{
    require_once __DIR__.'/daily-tips-store.php';
    $items = [];
    foreach (dt_all('hu', true) as $a) {
        $a['url'] = 'https://www.szakmester.hu/tippek-trukkok?tip='.rawurlencode($a['id']);
        $items[] = $a;
    }
    $file = dirname(__DIR__).'/admin-data/articles.json';
    if (is_file($file)) {
        $legacy = json_decode((string)file_get_contents($file), true, 512, JSON_THROW_ON_ERROR);
        foreach ($legacy as $a) {
            if (!is_array($a) || empty($a['published']) || !empty($a['deleted'])
                || !isset($a['id'], $a['title'], $a['content'])) continue;
            $plain = static fn(string $s): string => trim(html_entity_decode(strip_tags(
                preg_replace('~</(?:p|h[1-6]|li|section|div)>~i', "\n\n", $s)), ENT_QUOTES | ENT_HTML5, 'UTF-8'));
            $body = $plain((string)$a['content']);
            foreach (($a['sections'] ?? []) as $section) {
                if (is_array($section)) $body .= "\n\n".($section['title'] ?? '')."\n\n".$plain((string)($section['content'] ?? $section['body'] ?? ''));
            }
            $items[] = ['id'=>'hir-'.(int)$a['id'], 'title'=>$a['title'], 'excerpt'=>$a['excerpt'] ?? '',
                'body'=>$body, 'image'=>$a['image'] ?? '', 'imageAlt'=>$a['title'], 'sources'=>[],
                'date'=>substr($a['createdAt'] ?? '', 0, 10), 'createdAt'=>$a['createdAt'] ?? '',
                'updatedAt'=>$a['updatedAt'] ?? $a['createdAt'] ?? '',
                'url'=>'https://www.szakmester.hu/tippek-trukkok/'.(int)$a['id']];
        }
    }
    return $items;
}

function huTipsEscape(string $s): string { return htmlspecialchars($s, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8'); }

function huTipsDocument(string $html): string
{
    $path = rtrim(parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/', '/');
    $isTips = $path === '/tippek-trukkok' || preg_match('~^/tippek-trukkok/([0-9]+)$~D', $path, $m);
    if (!preg_match('~<html\b~i', $html) || stripos($html, '</head>') === false
        || (!$isTips && preg_match('~<meta\b(?=[^>]*name=["\']robots["\'])[^>]*content=["\'][^"\']*noindex~i', $html))) return $html;
    if (!str_contains($html, 'data-hu-tips-public-loader')) {
        $html = str_ireplace('</head>', '<script defer data-hu-tips-public-loader src="/js/hu-tips-public.js?v=20261103-2"></script></head>', $html);
    }
    if (!$isTips || str_contains($html, 'data-hu-tips-schema')) return $html;
    // The existing head observer must honor article metadata, not replace it
    // with the collection's generic title/canonical after React mounts.
    $html = preg_replace('~(js/international-seo-6f12ed2316e6\.js)(?:\?[^"\'\s<>]*)?~',
        '$1?hu-tips=20261104-1', $html);
    $all = huTipsPublished();
    $id = isset($m[1]) ? 'hir-'.$m[1] : (is_string($_GET['tip'] ?? null) ? $_GET['tip'] : '');
    $selected = null;
    foreach ($all as $a) if ($a['id'] === $id) { $selected = $a; break; }
    $missing = $id !== '' && !$selected;
    http_response_code($missing ? 404 : 200);
    $title = $selected ? $selected['title'].' | Szakmester.hu' : ($missing ? 'A cikk nem található | Szakmester.hu' : 'Tippek, trükkök és hírek | Szakmester.hu');
    $description = $selected['excerpt'] ?? 'Az összes közzétett napi tipp, szakmai tanács és hír egy helyen: autózás, otthon, munkakeresés, hirdetés, gépbérlés és online piactér.';
    $canonical = $selected['url'] ?? 'https://www.szakmester.hu/tippek-trukkok';
    $end = stripos($html, '</head>');
    $head = substr($html, 0, $end);
    $head = preg_replace('~<title\b[^>]*>[\s\S]*?</title>~i', '', $head);
    $head = preg_replace('~<meta\b(?=[^>]*(?:name|property)=["\'](?:description|robots|og:(?:title|description|url|image|type)|twitter:(?:card|title|description|image))["\'])[^>]*>~i', '', $head);
    $head = preg_replace('~<link\b(?=[^>]*rel=["\']canonical["\'])[^>]*>~i', '', $head);
    // Collection alternates are not translations of an individual article.
    // Keep the collection's language cluster, but do not invent article equivalents.
    if ($selected || $missing) {
        $head = preg_replace('~<link\b(?=[^>]*\bhreflang\s*=)[^>]*>~i', '', $head);
    }
    $e = 'huTipsEscape';
    $image = $selected['image'] ?? '';
    if ($image !== '' && !preg_match('~^https://~i', $image)) $image = 'https://www.szakmester.hu/'.ltrim($image, '/');
    $head .= '<title>'.$e($title).'</title><meta name="description" content="'.$e($description).'">'
        .'<meta name="robots" content="'.($missing ? 'noindex, follow' : 'index, follow, max-image-preview:large').'">'
        .'<link rel="canonical" href="'.$e($canonical).'">';
    foreach (['og:title'=>$title,'og:description'=>$description,'og:url'=>$canonical,'og:type'=>$selected ? 'article':'website',
        'twitter:card'=>'summary_large_image','twitter:title'=>$title,'twitter:description'=>$description] as $key=>$value) {
        $head .= '<meta '.(str_starts_with($key, 'og:') ? 'property' : 'name').'="'.$key.'" content="'.$e($value).'">';
    }
    if ($image) $head .= '<meta property="og:image" content="'.$e($image).'"><meta name="twitter:image" content="'.$e($image).'">';
    $schema = $selected ? ['@type'=>'Article','headline'=>$selected['title'],'description'=>$description,
        'mainEntityOfPage'=>$canonical,'url'=>$canonical,'inLanguage'=>'hu-HU',
        'author'=>['@type'=>'Organization','name'=>'Szakmester.hu'],
        'publisher'=>['@type'=>'Organization','name'=>'Szakmester.hu','url'=>'https://www.szakmester.hu/'],
        'articleBody'=>$selected['body']] : ['@type'=>'CollectionPage','name'=>$title,'url'=>$canonical,
        'mainEntity'=>['@type'=>'ItemList','numberOfItems'=>count($all),'itemListElement'=>array_map(
            static fn($a,$i)=>['@type'=>'ListItem','position'=>$i+1,'url'=>$a['url'],'name'=>$a['title']], $all, array_keys($all))]];
    if ($selected) {
        if ($image) $schema['image'] = $image;
        if (!empty($selected['createdAt'])) $schema['datePublished'] = $selected['createdAt'];
        if (!empty($selected['updatedAt'])) $schema['dateModified'] = $selected['updatedAt'];
    }
    $json = static fn($value): string => json_encode($value, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT | JSON_THROW_ON_ERROR);
    $head .= '<script type="application/ld+json" data-hu-tips-schema>'.$json(['@context'=>'https://schema.org']+$schema).'</script>'
        .'<script type="application/json" id="hu-tips-document">'.$json(['path'=>$path,'selected'=>$selected,'title'=>$title,'description'=>$description,'canonical'=>$canonical,'image'=>$image]).'</script>'
        .'<style>html.hu-tips-starting #root>main[data-hu-tips-server]{visibility:hidden;min-height:100vh}</style>'
        .'<script>document.documentElement.classList.add("hu-tips-starting");setTimeout(function(){document.documentElement.classList.remove("hu-tips-starting")},15000)</script>';
    $html = $head.substr($html, $end);
    $body = '<main data-hu-tips-server><h1>'.$e($selected['title'] ?? ($missing ? 'A cikk nem található' : 'Tippek, trükkök és hírek')).'</h1>';
    if ($selected) {
        $body .= '<article><p>'.$e($description).'</p>';
        if ($image) $body .= '<img src="'.$e($image).'" alt="'.$e($selected['imageAlt'] ?? $selected['title']).'" width="1200" height="800">';
        foreach (preg_split('/\n\s*\n/', $selected['body']) as $p) {
            $p = trim($p); if ($p === '') continue;
            $tag = str_starts_with($p, '## ') ? 'h2' : 'p';
            $body .= '<'.$tag.'>'.$e(preg_replace('/^## /', '', $p)).'</'.$tag.'>';
        }
        foreach ($selected['sources'] ?? [] as $url) $body .= '<p><a href="'.$e($url).'">'.$e($url).'</a></p>';
        $body .= '</article>';
    } elseif (!$missing) {
        foreach ($all as $a) $body .= '<article><h2><a href="'.$e($a['url']).'">'.$e($a['title']).'</a></h2><p>'.$e($a['excerpt']).'</p></article>';
    }
    $body .= '<p><a href="/tippek-trukkok">Minden tipp és hír</a></p></main>';
    $html = preg_replace_callback('~(<div\b[^>]*\bid=["\']root["\'][^>]*>)(?:\s|<noscript>[\s\S]*?</noscript>)*(</div>)~i',
        static fn($m)=>$m[1].$body.$m[2], $html, 1);
    // Preserve query parameters outside the hash: existing tip dialogs read them.
    return str_replace("window.location.replace('/#' + path + window.location.search);",
        "window.history.replaceState(window.history.state, '', '/' + window.location.search + '#' + path);", $html);
}
