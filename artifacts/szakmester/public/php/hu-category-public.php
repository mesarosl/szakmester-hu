<?php
declare(strict_types=1);
// Initial, visible HTML for crawlers/no-JS visitors; React keeps its existing UI.

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
require_once __DIR__.'/hu-route-integrity.php';
require_once __DIR__.'/hu-category-initial.php';
ob_start(static function(string $html):string {
    if(stripos($html,'</head>')===false||http_response_code()>=400)return $html;
    $base='/szakember-kategoria-mester-kategoriak-mestersegek-leirasai';
    $path=rtrim(rawurldecode(parse_url($_SERVER['REQUEST_URI']??'/',PHP_URL_PATH)?:'/'),'/')?:'/';
    $category=$path===$base||str_starts_with($path,$base.'/');
    try{
        $mapFile=dirname(__DIR__).'/data/hu-category-icons.json';
        $iconData=json_decode((string)file_get_contents($mapFile),true,512,JSON_THROW_ON_ERROR);
        $icons=$iconData['icons']??[];
        if(!$icons)throw new RuntimeException('ICON_MAP_UNAVAILABLE');
        $escape=static fn($v)=>htmlspecialchars((string)$v,ENT_QUOTES|ENT_SUBSTITUTE,'UTF-8');
        $metadata=$category?huAuditCategoryMetadata($path):null;
        $config=['base'=>$base,'icons'=>$icons,'page'=>null];
        $markup='';$structured=null;
        if($metadata){
            $html=huAuditHead($html,$metadata);
            // Keep the existing international controller as the sole metadata owner.
            // Correct its current Hungarian row instead of creating competing observers.
            $html=preg_replace_callback('~(<script\b[^>]*\bid=["\']international-seo-config["\'][^>]*>)([\s\S]*?)(</script>)~i',
                static function(array $m)use($metadata,$path):string{
                    $settings=json_decode($m[2],true,512,JSON_THROW_ON_ERROR);$found=false;
                    foreach($settings['rows'] as &$row){
                        $rowPath=rtrim(rawurldecode(parse_url((string)($row['path']??''),PHP_URL_PATH)?:'/'),'/')?:'/';
                        if(($row['site']??'')===($settings['site']??'szakmester')&&$rowPath===$path){
                            $row['title']=$metadata['title'];$row['description']=$metadata['description'];$row['path']=$path;$found=true;
                        }
                    }
                    unset($row);
                    if(!$found){
                        $family='hu-category-'.sha1($path);$settings['clusters'][$family]=[];
                        $settings['rows'][]=['site'=>$settings['site']??'szakmester','country'=>'hu','language'=>'hu-HU',
                            'name'=>'Magyarország','path'=>$path,'title'=>$metadata['title'],'description'=>$metadata['description'],'family'=>$family];
                    }
                    return $m[1].json_encode($settings,JSON_HEX_TAG|JSON_HEX_AMP|JSON_HEX_APOS|JSON_HEX_QUOT|JSON_UNESCAPED_UNICODE).$m[3];
                },$html);
            $finder='/szakmesterek/'.rawurlencode($metadata['categorySlug']??'');
            if(!empty($metadata['subcategorySlug']))$finder.='?subcategory='.rawurlencode($metadata['subcategorySlug']);
            $config['page']=['path'=>$path,'title'=>$metadata['title'],'description'=>$metadata['description'],'canonical'=>$metadata['canonical'],
                'categorySlug'=>$metadata['categorySlug']??null,'subcategorySlug'=>$metadata['subcategorySlug']??null,'finder'=>$finder];
            if (!empty($metadata['categorySlug'])) {
                $config['initial'] = huCategoryInitial($path, $metadata, dirname(__DIR__));
                if ($config['initial']['bannerPending']) $html = preg_replace('~<html\b~i', '<html data-hu-category-banner-pending', $html, 1);
            }
            $publicChildren=[];
            if($path!==$base&&empty($metadata['subcategorySlug'])){
                $childRows=json_decode((string)file_get_contents(dirname(__DIR__).'/admin-data/subcategories.json'),true,512,JSON_THROW_ON_ERROR);
                foreach($childRows as $child)if(($child['parentSlug']??'')===($metadata['categorySlug']??null)){
                    $publicChildren[]=['id'=>$child['id'],'slug'=>$child['slug'],'name'=>$child['name']];
                }
            }
            // Only remove the obsolete hash bootstrap for these exact public routes.
            $html=preg_replace_callback('~<script\b([^>]*)>([\s\S]*?)</script>~i',
                static fn(array $m):string=>!preg_match('~\bsrc=~i',$m[1])&&str_contains($m[2],"window.location.replace('/#'")?'':$m[0],$html);
            $html=preg_replace('~<div\b[^>]*\bdata-hu-crawl-fallback[^>]*>\s*<noscript>[\s\S]*?</noscript>\s*</div>~i','',$html);
            $crumbs=[['@type'=>'ListItem','position'=>1,'name'=>'Főoldal','item'=>'https://www.szakmester.hu/'],
                ['@type'=>'ListItem','position'=>2,'name'=>'Szakmakategóriák és szakmaleírások','item'=>'https://www.szakmester.hu'.$base]];
            if($path===$base){
                $links='';$list=[];
                foreach($icons as $i=>$icon){
                    $url='https://www.szakmester.hu'.$base.'/'.$icon['slug'];
                    $links.='<li><a href="'.$escape($url).'"><img width="24" height="24" src="'.$escape($icon['src']).'" alt="'.$escape($icon['name'].' szakmaikon').'"> '.$escape($icon['name']).'</a></li>';
                    $list[]=['@type'=>'ListItem','position'=>$i+1,'name'=>$icon['name'],'url'=>$url];
                }
                $markup='<main data-hu-initial-category><h1>Mesterségek leírása</h1><p>'.$escape($metadata['description']).'</p><ul>'.$links.'</ul></main>';
                $structured=['@context'=>'https://schema.org','@graph'=>[
                    ['@type'=>'CollectionPage','@id'=>$metadata['canonical'],'url'=>$metadata['canonical'],'name'=>$metadata['title'],
                        'description'=>$metadata['description'],'inLanguage'=>'hu-HU','mainEntity'=>['@type'=>'ItemList','itemListElement'=>$list]],
                    ['@type'=>'BreadcrumbList','itemListElement'=>$crumbs]]];
            }else{
                $name=$metadata['name'];$icon=null;
                foreach($icons as $entry)if($entry['slug']===$metadata['categorySlug']){$icon=$entry;break;}
                $image=$icon?'<img width="40" height="40" src="'.$escape($icon['src']).'" alt="'.$escape($name.' szakmaikon').'">':'';
                $markup='<main data-hu-initial-category><nav aria-label="Morzsamenü"><a href="/">Főoldal</a> · <a href="'.$base.'">Szakmaleírások</a></nav><h1>'.$image.' '.$escape($name).'</h1>';
                $short=trim(html_entity_decode(strip_tags($metadata['shortDescription']),ENT_QUOTES|ENT_HTML5,'UTF-8'));
                if($short!==''&&$short!==$metadata['content'])$markup.='<p>'.$escape($short).'</p>';
                $markup.='<article><p>'.nl2br($escape($metadata['content'])).'</p></article><p><a href="'.$escape($finder).'">'.$escape($name).' szakemberek keresése</a></p></main>';
                if($publicChildren){
                    $children='<section><h2>Kapcsolódó alkategóriák</h2><ul>';
                    foreach($publicChildren as $child)$children.='<li><a href="'.$escape($path.'/'.$child['slug']).'">'.$escape($child['name']).'</a></li>';
                    $markup=str_replace('</main>',$children.'</ul></section></main>',$markup);
                }
                $crumbs[]=['@type'=>'ListItem','position'=>3,'name'=>$name,'item'=>$metadata['canonical']];
                $web=['@type'=>'WebPage','@id'=>$metadata['canonical'],'url'=>$metadata['canonical'],'name'=>$metadata['title'],
                    'description'=>$metadata['description'],'inLanguage'=>'hu-HU','about'=>['@type'=>'Thing','name'=>$name,'description'=>$metadata['content']]];
                if($icon)$web['image']='https://www.szakmester.hu'.$icon['src'];
                $structured=['@context'=>'https://schema.org','@graph'=>[$web,['@type'=>'BreadcrumbList','itemListElement'=>$crumbs]]];
            }
        }elseif($path==='/'){
            $markup='<main data-hu-initial-category><h1>Szakmester.hu – Szakemberek és szakmai megbízások</h1><p>Találjon megbízható szakembert vagy munkát az ország egész területén.</p><nav aria-label="Szakmakategóriák"><a href="'.$base.'">Szakmakategóriák és szakmaleírások</a></nav></main>';
        }
        if($markup!==''){
            // Populate only the untouched initial React mount. Never move mounted React nodes.
            $html=preg_replace_callback('~(<div\b[^>]*\bid=["\']root["\'][^>]*>)(?:\s|__SZ_NOSCRIPT__|<noscript>[\s\S]*?</noscript>)*(</div>)~i',
                static fn(array $m):string=>$m[1].$markup.$m[2],$html,1);
        }
        $json=static fn($v)=>json_encode($v,JSON_HEX_TAG|JSON_HEX_AMP|JSON_HEX_APOS|JSON_HEX_QUOT|JSON_UNESCAPED_UNICODE);
        $version=substr(hash_file('sha256',dirname(__DIR__).'/js/hu-category-public.js'),0,16);
        $tags='<script type="application/json" id="hu-category-public-data">'.$json($config).'</script><script defer src="/js/hu-category-public.js?v='.$version.'"></script>';
        if (isset($config['initial'])) $tags .= '<link rel="stylesheet" data-platform-shell-style href="/css/platform-shell-v1.css?v=public-frame-1360-1"><link rel="stylesheet" data-public-member-parity-css href="/css/public-member-parity.css?v=20261013-members-4"><link rel="stylesheet" href="/css/category-first-layout.css?v=1">';
        if($structured)$tags.='<script type="application/ld+json" data-hu-category-schema>'.$json($structured).'</script>';
        $html=preg_replace('~<script\b[^>]*\bsrc=["\']/php/category-extension/glyphs\.js(?:\?[^"\']*)?["\'][^>]*>\s*</script>~i','',$html);
        // Start the actual search data/controller before unrelated deferred widgets.
        // Match the live category-fingerprinted copies as well as the normal entry.
        $html=preg_replace_callback('~<script\b[^>]*\bsrc=["\'][^"\']*/hu-public-repair(?:\.category-[a-f0-9]+)?\.js[^"\']*["\'][^>]*>~i',
            static fn(array $m):string=>preg_replace('~\sdefer\b~i','',$m[0]).'',$html);
        $html=preg_replace_callback('~<script\b[^>]*\bsrc=["\'][^"\']*/hu-public-repair(?:\.category-[a-f0-9]+)?\.js[^"\']*["\'][^>]*>~i',
            static fn(array $m):string=>str_replace('<script','<script async fetchpriority="high"',$m[0]),$html);
        $early='<style data-hu-first-paint>html.hu-client-start #root>main[data-hu-initial-category]{visibility:hidden;min-height:100vh}#root > div > header,#root > header{min-height:107px}#root [class~="bg-[#f97316]"][class~="overflow-hidden"]{box-sizing:border-box;min-height:65px}@media(max-width:1023px){#root > div > header,#root > header{min-height:208px}#root [class~="bg-[#f97316]"][class~="overflow-hidden"]{min-height:86px}}@media(max-width:639px){#root [class~="bg-[#f97316]"][class~="overflow-hidden"]{min-height:147px}}</style><script>document.documentElement.classList.add("hu-client-start");setTimeout(function(){document.documentElement.classList.remove("hu-client-start")},8000)</script>';
        preg_match_all('~<script\b[^>]*\bsrc=["\']([^"\']+)["\'][^>]*>~i',$html,$scripts,PREG_SET_ORDER);
        $seen=[];
        foreach($scripts as $script){
            $src=html_entity_decode($script[1],ENT_QUOTES|ENT_HTML5,'UTF-8');
            if(!preg_match('~/(?:assets/index[^/]*|js/(?:hu-public-repair|map-finder|platform-shell-v1)(?:\.category-[a-f0-9]+)?)\.js(?:\?|$)~',$src)||isset($seen[$src]))continue;
            $seen[$src]=true;
            $module=preg_match('~\btype=["\']module["\']~i',$script[0]);
            $early.='<link rel="'.($module?'modulepreload':'preload').'"'.($module?' crossorigin':' as="script"').' fetchpriority="high" href="'.$escape($src).'">';
        }
        $html=preg_replace_callback('~<head\b[^>]*>~i',static fn(array $m):string=>$m[0].$early,$html,1);
        $end=stripos($html,'</head>');
        return $end===false?$html:substr_replace($html,$tags,$end,0);
    }catch(Throwable $error){
        error_log('Szakmester category public metadata unavailable');
        if($category){http_response_code(503);header('Retry-After: 60');header('X-Robots-Tag: noindex');}
        return $html;
    }
});
