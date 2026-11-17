<?php
declare(strict_types=1);

/** Keep the site's favicon separate from the homepage's preferred result image. */
function huApprovedCopyHomeSearchImage(string $head,array $config): string {
    $image=$config['homeSearchImage'];$url=$config['origin'].$image['path'];
    $object=['@type'=>'ImageObject','@id'=>$config['origin'].'/#primaryimage','url'=>$url,'contentUrl'=>$url,
        'width'=>$image['width'],'height'=>$image['height'],'caption'=>$image['alt'],'inLanguage'=>'hu-HU'];
    $found=false;
    $visit=static function(array &$data)use(&$visit,&$found,$object,$config):void{
        $types=(array)($data['@type']??[]);
        if(in_array('WebPage',$types,true)&&($data['url']??strtok($data['@id']??'','#'))===$config['origin'].'/'){
            $data['primaryImageOfPage']=$object;$found=true;
        }
        if(in_array('Organization',$types,true)&&($data['logo']??null)===$config['origin'].'/favicon.svg')
            $data['logo']=$config['origin'].'/images/category-scenes/szakmester-magyarorszag-logo.webp';
        foreach($data as $key=>&$child)if(is_array($child)&&$key!=='primaryImageOfPage')$visit($child);
        unset($child);
    };
    $flags=JSON_HEX_TAG|JSON_HEX_AMP|JSON_HEX_APOS|JSON_HEX_QUOT|JSON_UNESCAPED_UNICODE|JSON_UNESCAPED_SLASHES|JSON_THROW_ON_ERROR;
    $head=preg_replace_callback('~(<script\b[^>]*\btype=["\']application/ld\+json["\'][^>]*>)([\s\S]*?)(</script>)~i',
        static function($m)use($visit,$flags){
            $data=json_decode($m[2],true);if(!is_array($data))return $m[0];
            $before=$data;$visit($data);
            return $data===$before?$m[0]:$m[1].json_encode($data,$flags).$m[3];
        },$head);
    if(!$found)$head.='<script type="application/ld+json">'.json_encode(['@context'=>'https://schema.org','@type'=>'WebPage',
        '@id'=>$config['origin'].'/#webpage','url'=>$config['origin'].'/','name'=>$config['pages']['home']['title'],
        'primaryImageOfPage'=>$object],$flags).'</script>';
    $head=preg_replace('~<meta\b(?=[^>]*\bproperty=["\']og:image:(?:width|height|type|alt|secure_url)["\'])[^>]*>~i','',$head);
    foreach(['width'=>$image['width'],'height'=>$image['height'],'type'=>'image/webp','alt'=>$image['alt']] as $key=>$value)
        $head.='<meta property="og:image:'.$key.'" content="'.htmlspecialchars((string)$value,ENT_QUOTES|ENT_SUBSTITUTE,'UTF-8').'">';
    return $head;
}

function huApprovedCopySelect(array $config, string $uri): ?array {
    $uri=str_replace('/munkat-keresok','/allasborze-allashirdetesek-allas-kereses',$uri);
    $uri=str_replace('/mesterek-hirdetesei','/szakember-hirdetesek',$uri);
    $parts=parse_url($uri);$path=rtrim($parts['path'] ?? '/','/') ?: '/';
    if ($path==='/index.php') $path='/';
    parse_str($parts['query'] ?? '',$query);
    if (isset($query['category']) || isset($query['kategoria'])) return null;
    if (array_intersect(array_keys($query),['id','worker','workerId','profile','master','masterId','job','jobId','ad','adId','listing','article','slug'])) return null;
    $view=$query['nezet'] ?? '';
    if ($path==='/allasborze-allashirdetesek-allas-kereses') $key=$view==='allashirdetok'?'employers':($view==='allashirdetesek'?'offers':'workers');
    else {
        $key=null;
        foreach ($config['pages'] as $id=>$page) if ($page['path']===$path) {$key=$id;break;}
    }
    return $key!==null ? ['key'=>$key,'page'=>$config['pages'][$key]] : null;
}
function huApprovedCopyArticle(array $page): string {
    $h=static fn($v)=>htmlspecialchars((string)$v,ENT_QUOTES|ENT_SUBSTITUTE,'UTF-8');
    $html='<section data-hu-approved-copy class="hu-approved-copy">';
    if (str_starts_with($page['path'],'/szakmesterek_')) $html.='<h1>'.$h($page['h1']).'</h1>';
    $html.='<h2>'.$h($page['heading']).'</h2>';
    foreach ($page['paragraphs'] as $text) $html.='<p>'.$h($text).'</p>';
    foreach (['items','details'] as $key) if (!empty($page[$key])) {
        if ($key==='details') $html.='<h3>'.$h($page['detailsHeading']).'</h3>';
        $html.='<ul>';foreach ($page[$key] as $item) $html.='<li>'.$h($item).'</li>';$html.='</ul>';
    }
    $html.='<div class="hu-approved-copy__links">';
    foreach ($page['links'] as [$label,$url]) $html.='<a href="'.$h($url).'">'.$h($label).'</a>';
    return $html.'</div></section>';
}
function huApprovedCopyHomeSlider(array $page): string {
    $h=static fn($v)=>htmlspecialchars((string)$v,ENT_QUOTES|ENT_SUBSTITUTE,'UTF-8');
    $initial=$page['slider'][0] ?? [];
    $html='<section data-hu-slider-initial><h1>'.$h($initial['introHeading'] ?? $initial['heading'] ?? $page['h1']).'</h1><p>'.$h($initial['introDescription'] ?? $initial['description'] ?? $page['intro']).'</p>';
    foreach ($page['slider'] as $entry) {
        $html.='<article><h2>'.$h($entry['heading']).'</h2><img width="480" height="320" loading="lazy" src="/'.$h($entry['mediaUrl']).'" alt="'.$h($entry['alt']).'"><p>'.$h($entry['description']).'</p><a href="'.$h($entry['href']).'">'.$h($entry['cta']).'</a></article>';
    }
    return $html.'</section>';
}
function huApprovedCopyDocument(string $html): string {
    if (http_response_code()>=400 || stripos($html,'</head>')===false || str_contains($html,'id="hu-approved-copy-config"')) return $html;
    // Public legacy templates use the same approved feature name and clean URL.
    $html=str_replace(
        ['/mesterek-hirdetesei','Mesterek hirdetései','Mesterhirdetések','Mester hirdetések','Szakemberek hirdetései'],
        ['/szakember-hirdetesek','Szakember hirdetések','Szakember hirdetések','Szakember hirdetések','Szakember hirdetések'],$html);
    $config=json_decode((string)file_get_contents(dirname(__DIR__).'/data/approved-site-copy.json'),true,64,JSON_THROW_ON_ERROR);
    $config['homeSearchImage']=['path'=>'/images/szakmester-hu-fooldal-keresesi-elonezet.webp','width'=>1440,'height'=>900,
        'alt'=>'A Szakmester.hu főoldala – szakemberkereső és szakmai hirdetések'];
    $slider=json_decode((string)file_get_contents(dirname(__DIR__).'/data/home-hero-defaults.json'),true,64,JSON_THROW_ON_ERROR);
    // Preserve subsequent edits made through the existing slider admin.
    $storedFile=dirname(__DIR__).'/admin-data/site-config.json';
    $stored=is_file($storedFile)?json_decode((string)file_get_contents($storedFile),true):[];
    foreach (($stored['homeHero']['entries'] ?? []) as $saved) {
        foreach ($slider['entries'] as &$entry) {
            if (($saved['id'] ?? null)!==$entry['id']) continue;
            foreach (['label','eyebrow','heading','description','cta','introHeading','introDescription'] as $field) {
                if (isset($saved[$field]) && is_string($saved[$field])) $entry[$field]=$saved[$field];
            }
            if (isset($saved['compactLabel']) && is_array($saved['compactLabel']) && count($saved['compactLabel'])>=1 && count($saved['compactLabel'])<=2
                && count(array_filter($saved['compactLabel'],'is_string'))===count($saved['compactLabel'])) $entry['compactLabel']=$saved['compactLabel'];
        }
        unset($entry);
    }
    $config['pages']['home']['slider']=$slider['entries'];
    $selected=huApprovedCopySelect($config,$_SERVER['REQUEST_URI'] ?? '/');
    // Non-target pages receive the runtime for in-app navigation, never new metadata.
    if ($selected) {
        // Keep the view outside the hash: the legacy router normalizes hash queries.
        // Preserve all query fields and avoid downloading the same document twice.
        if (in_array($selected['key'],['workers','employers','offers'],true)) {
            $html=str_replace("window.location.replace('/#' + path + window.location.search);",
                "window.history.replaceState(window.history.state, '', '/' + window.location.search + '#' + path);",$html);
        }
        $page=$selected['page'];$h=static fn($v)=>htmlspecialchars((string)$v,ENT_QUOTES|ENT_SUBSTITUTE,'UTF-8');
        $parts=preg_split('~(<script\b[^>]*>[\s\S]*?</script>|<style\b[^>]*>[\s\S]*?</style>)~i',$html,-1,PREG_SPLIT_DELIM_CAPTURE);
        $firstHeading=false;$inserted=false;
        foreach ($parts as &$part) {
            if (preg_match('~^<(?:script|style)\b~i',$part)) continue;
            $part=preg_replace_callback('~<h1\b([^>]*)>([\s\S]*?)</h1>~i',static function($m)use(&$firstHeading,$page,$h){
                if ($firstHeading || str_starts_with($page['path'],'/szakmesterek_')) return '<h2'.$m[1].'>'.$m[2].'</h2>';
                $firstHeading=true;return '<h1'.$m[1].'>'.$h($page['h1']).'</h1>';
            },$part);
            if (!$inserted && preg_match('~<main\b[^>]*>~i',$part)) {
                $article=huApprovedCopyArticle($page);
                if ($selected['key']==='home') {
                    $part=preg_replace_callback('~(<main\b[^>]*>)([\s\S]*?)(</main>)~i',static function($m)use($page,$article){
                        $remaining=preg_replace('~<h1\b[^>]*>[\s\S]*?</h1>~i','',$m[2],1);
                        // The full text moves into the existing Hirdetés carousel.
                        // Retain a non-script fallback, not a duplicate visible section.
                        return $m[1].huApprovedCopyHomeSlider($page).'<noscript>'.$article.'</noscript>'.$remaining.$m[3];
                    },$part,1);
                } else {
                    $copy=in_array($selected['key'],['masters','jobs'],true)?'<noscript>'.$article.'</noscript>':$article;
                    $part=preg_replace_callback('~(<main\b[^>]*>)~i',static fn($m)=>$m[1].$copy,$part,1);
                }
                $inserted=true;
            }
        }
        unset($part);$html=implode('',$parts);
        $end=stripos($html,'</head>');$head=substr($html,0,$end);$tail=substr($html,$end);
        $parts=preg_split('~(<script\b[^>]*>[\s\S]*?</script>)~i',$head,-1,PREG_SPLIT_DELIM_CAPTURE);
        foreach ($parts as &$part) {
            if (preg_match('~^<script\b~i',$part)) continue;
            $part=preg_replace('~<title\b[^>]*>[\s\S]*?</title>|<meta\b(?=[^>]*\b(?:name|property)=["\'](?:description|og:title|og:description|og:image|og:url|twitter:title|twitter:description|twitter:image)["\'])[^>]*>|<link\b(?=[^>]*\brel=["\']canonical["\'])[^>]*>~i','',$part);
        }
        unset($part);$head=implode('',$parts);
        $canonical=$config['origin'].$page['path'];
        $preview=$config['origin'].($selected['key']==='home'?$config['homeSearchImage']['path']:$config['image']);
        $head.='<title>'.$h($page['title']).'</title><link rel="canonical" href="'.$h($canonical).'">';
        foreach ([['name','description',$page['description']],['property','og:title',$page['title']],['property','og:description',$page['description']],
            ['property','og:url',$canonical],['property','og:image',$preview],
            ['name','twitter:title',$page['title']],['name','twitter:description',$page['description']],['name','twitter:image',$preview]] as [$attr,$name,$value]) {
            $head.='<meta '.$attr.'="'.$name.'" content="'.$h($value).'">';
        }
        if($selected['key']==='home')$head=huApprovedCopyHomeSearchImage($head,$config);
        $html=$head.$tail;
    }
    $config=json_decode(str_replace('/munkat-keresok','/allasborze-allashirdetesek-allas-kereses',json_encode($config,JSON_UNESCAPED_SLASHES|JSON_THROW_ON_ERROR)),true,64,JSON_THROW_ON_ERROR);
    $json=json_encode($config,JSON_HEX_TAG|JSON_HEX_AMP|JSON_HEX_APOS|JSON_HEX_QUOT|JSON_UNESCAPED_UNICODE|JSON_THROW_ON_ERROR);
    $css='<link rel="stylesheet" data-hu-approved-copy-style href="/css/hu-approved-copy.css?v='.substr(hash_file('sha256',dirname(__DIR__).'/css/hu-approved-copy.css'),0,16).'">';
    // Cache-bust only the two older head owners and the existing HU finder renderer.
    $html=preg_replace('~(src=["\'][^"\']*/(?:owner-requested-seo|international-seo-6f12ed2316e6)\.js)(?:\?[^"\']*)?(["\'])~i','$1?approved-copy=hu-copy-20261106$2',$html);
    $html=preg_replace_callback('~(src=["\'][^"\']*/(hu-public-repair(?:\.category-[a-f0-9]+)?\.js))(?:\?[^"\']*)?(["\'])~i',
        static function(array $match): string {
            $asset=dirname(__DIR__).'/js/'.$match[2];
            return is_file($asset) ? $match[1].'?v='.substr(hash_file('sha256',$asset),0,16).$match[3] : $match[0];
        },$html);
    $html=preg_replace('~(src=["\'][^"\']*/online-market-identity\.js)(?:\?[^"\']*)?(["\'])~i','$1?v=hu-slider-copy-20261107$2',$html);
    $html=preg_replace('~(src=["\'][^"\']*/banner-studio-live\.js)(?:\?[^"\']*)?(["\'])~i','$1?v=hu-slider-placement-20261107$2',$html);
    $html=preg_replace('~(src=["\'][^"\']*/(?:master-b2b|platform-shell-v1|hu-function-repairs-v2|hu-content-completion|hu-approved-package-prices|hu-masters-admin|admin-network)\.js)(?:\?[^"\']*)?(["\'])~i','$1?v=hu-ads-name-20261107$2',$html);
    $nonce='';
    if (preg_match('~<script\b[^>]*\bnonce=["\']([^"\']+)["\']~i',$html,$match)) $nonce=' nonce="'.htmlspecialchars($match[1],ENT_QUOTES,'UTF-8').'"';
    $tags=$css.'<script type="application/json" id="hu-approved-copy-config">'.$json.'</script><script defer'.$nonce.' src="/js/hu-approved-copy.js?v='.substr(hash_file('sha256',dirname(__DIR__).'/js/hu-approved-copy.js'),0,16).'"></script>';
    $html=str_replace('/munkat-keresok','/allasborze-allashirdetesek-allas-kereses',$html);
    $html=preg_replace_callback('~(src=["\\\'][^"\\\']+/js/[^"\\\']+\\.js)(?:\\?[^"\\\']*)?(["\\\'])~i',static fn($m)=>$m[1].'?employment-url=20261107'.$m[2],$html);
    $html=preg_replace('~(src=["\'][^"\']*/js/(?:job-seeker-toolkit-v1|job-seeker-tests-ui-v1|job-seeker-layout-v1)\.js)(?:\?[^"\']*)?(["\'])~i','$1?v=employment-resources-20261107$2',$html);
    $html=preg_replace('~(src=["\'][^"\']*/js/hu-approved-copy\.js)(?:\?[^"\']*)?(["\'])~i','$1?v=hu-home-search-image-20261117$2',$html);
    foreach (['ad-slider-trial','banner-studio-live','master-finder-slider'] as $module) {
        $asset=dirname(__DIR__).'/js/'.$module.'.js';
        $version=substr(hash_file('sha256',$asset),0,16);
        $html=preg_replace('~(src=["\'][^"\']*/js/'.preg_quote($module,'~').'\.js)(?:\?[^"\']*)?(["\'])~i','$1?v=home-platform-promo-'.$version.'$2',$html);
    }
    $adCssVersion=substr(hash_file('sha256',dirname(__DIR__).'/css/ad-slider-trial.css'),0,16);
    $html=preg_replace('~(href=["\'][^"\']*/css/ad-slider-trial\.css)(?:\?[^"\']*)?(["\'])~i','$1?v=home-platform-promo-'.$adCssVersion.'$2',$html);
    return str_ireplace('</head>',$tags.'</head>',$html);
}
