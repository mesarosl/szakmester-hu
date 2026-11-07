<?php
declare(strict_types=1);

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
if(PHP_SAPI!=='cli'&&realpath((string)($_SERVER['SCRIPT_FILENAME']??''))===__FILE__){http_response_code(404);exit;}
require_once __DIR__.'/HuSearchIntent.php';

/** Only existing public artwork and the UI's own public advertisement projection. */
final class HuSliderSeo {
    private const ORIGIN='https://www.szakmester.hu';
    private const MASTERS='/szakmesterek_mesterek_szakemberek_szakik_jomesterek_joszakember_ugyes-mester';
    private const CATEGORIES='/szakember-kategoria-mester-kategoriak-mestersegek-leirasai';
    private const JOBS='/munkaborze-hirdetesek_mestereknek_munkafeladatok_csinald_meg_javitasok';
    private static function json(string $file): array {
        static $cache=[];if(isset($cache[$file]))return $cache[$file];
        $path=dirname(__DIR__).'/'.$file;
        if(!is_file($path))return [];
        if(filesize($path)>2*1024*1024)throw new RuntimeException('SLIDER_SOURCE_TOO_LARGE');
        return $cache[$file]=json_decode((string)file_get_contents($path),true,64,JSON_THROW_ON_ERROR);
    }
    public static function url(mixed $value): string {
        if(!is_string($value)||$value===''||strlen($value)>1000||preg_match('/[\x00-\x20\\\\]/',$value))return '';
        if(str_starts_with($value,'/')&&!str_starts_with($value,'//'))$value=self::ORIGIN.$value;
        elseif(!str_contains($value,':')&&!str_starts_with($value,'//'))$value=self::ORIGIN.'/'.$value;
        $p=parse_url($value);
        if(!$p||($p['scheme']??'')!=='https'||empty($p['host'])||isset($p['user'])||isset($p['pass'])||isset($p['port']))return '';
        $path=rawurldecode($p['path']??'');
        if(preg_match('~(?:^|/)(?:admin[^/]*|private[^/]*|account|auth|data|api|php)(?:/|$)|(?:^|/)\.\.(?:/|$)~i',$path))return '';
        return $value;
    }
    public static function publicPath(string $path): bool {
        if(preg_match('~(?:^|/)(?:admin[^/]*|moderator[^/]*|belep[eé]s|regisztracio|fiok[^/]*|fiók[^/]*|account|auth|preview|api|php)(?:/|$)~iu',rawurldecode($path)))return false;
        return in_array($path,self::pages(),true)||preg_match('~^/(?:szakember-kategoria-mester-kategoriak-mestersegek-leirasai|tippek-trukkok|mesterek-hirdetesei|szakmesterek_mesterek_szakemberek_szakik_jomesterek_joszakember_ugyes-mester)/[\pL\pN_./-]+$~uD',$path)===1;
    }
    public static function pages(): array {
        $paths=['/',self::MASTERS,self::CATEGORIES,self::JOBS,'/allasborze-allashirdetesek-allas-kereses','/kontakt','/tippek-trukkok','/rolunk','/arjegyzek','/impresszum','/aszf','/adatvedelem','/cookie-kezeles','/mesterek-hirdetesei','/webshop'];
        foreach(self::json('php/international-seo/site.json')['rows']??[] as $row)
            if(($row['site']??'')==='szakmester'&&is_string($row['path']??null))$paths[]=$row['path'];
        return array_values(array_unique($paths));
    }
    private static function add(array &$items,mixed $source,string $caption,string $href=''): void {
        $url=self::url($source);$caption=trim(strip_tags($caption));
        if($url===''||$caption===''||!preg_match('~\.(?:webp|png|jpe?g|avif|gif|svg)(?:[?#]|$)~i',$url))return;
        $items[$url]=['url'=>$url,'caption'=>mb_substr($caption,0,260),'href'=>self::url($href)];
    }
    private static function caption(array $row,array $keys): string {
        foreach($keys as $key)if(is_string($row[$key]??null)&&trim($row[$key])!=='')return $row[$key];
        return '';
    }
    public static function images(string $path): array {
        $out=[];$root=dirname(__DIR__);
        if($path==='/'){
            $defaults=self::json('data/home-hero-defaults.json')['entries']??[];
            $stored=self::json('admin-data/site-config.json')['homeHero']['entries']??[];
            $byId=[];foreach($stored as $entry)if(is_array($entry)&&is_string($entry['id']??null))$byId[$entry['id']]=$entry;
            $links=['master'=>self::MASTERS,'jobs'=>self::JOBS,'worker'=>'/allasborze-allashirdetesek-allas-kereses','ads'=>'/mesterek-hirdetesei','shop'=>'/premium-shop/index.php'];
            foreach($defaults as $entry){
                $entry=array_merge($entry,$byId[$entry['id']]??[]);
                foreach(['tileImage','mediaUrl'] as $field){
                    $source=$entry[$field]??'';
                    if(!is_string($source)||!preg_match('~^images/(?:[a-zA-Z0-9_-]+/)*[a-zA-Z0-9_-]+\.(?:jpg|jpeg|png|webp)$~D',$source))continue;
                    self::add($out,$source,self::caption($entry,['alt','label','heading']),$links[$entry['id']]??'/');
                }
            }
        }
        if($path===self::MASTERS||$path==='/szakmesterek'){
            $manifest=self::json('images/master-finder-scenes/assets.json');
            foreach($manifest['trades']??[] as $trades)foreach($trades as $trade)
                foreach(['image','small'] as $key)self::add($out,'images/master-finder-scenes/'.($trade[$key]??''),(string)$trade['label'].' – szakmai munkavégzés',(string)$trade['href']);
            foreach(['home'=>'Ház és lakás szakemberei','auto'=>'Autós szakemberek','services'=>'Szolgáltatások és egyéb szakmák'] as $key=>$label)
                foreach(['image','small'] as $size)self::add($out,'images/master-finder-scenes/'.($manifest[$key][$size]??''),$label,self::CATEGORIES);
        }
        if($path===self::CATEGORIES||str_starts_with($path,self::CATEGORIES.'/')){
            foreach(self::json('images/category-scenes/assets.json')['hu']['scenes']??[] as $scene)
                foreach(['image','small'] as $key)self::add($out,'images/category-scenes/'.($scene[$key]??''),self::caption($scene,['alt','altText','label']),self::CATEGORIES);
        }
        if($path===self::JOBS||$path==='/munkaborze'){
            foreach(self::json('images/job-board-scenes/assets.json')['scenes']??[] as $scene)
                foreach(['file','small'] as $key)self::add($out,'images/'.($scene[$key]??''),(string)($scene['alt']??''),self::JOBS);
        }
        if($path==='/allasborze-allashirdetesek-allas-kereses'){
            foreach([
                'allaskeresok-nyugdijas-fiatalok-munkasok'=>'Álláskeresők: nyugdíjas, fiatal felnőtt tanulók és munkások – MI-illusztráció, nem valós tagok.',
                'munkaltatok-sikeres-vallalkozok'=>'Női és férfi munkáltatók, vállalkozók – MI-illusztráció, nem valós hirdetők.',
            ] as $name=>$caption)foreach([800,1600] as $size)
                self::add($out,'images/szakmester-magyarorszag-'.$name.'-'.$size.'.webp',$caption,$path);
            foreach([
                ['career-slide-1.jpg','Toborzás és ingyenes hirdetés – illusztratív fénykép, nem valós tag.'],
                ['career-jobseekers-group-20261008.jpg','Álláskeresők közös képen – MI-val készített illusztráció, nem valós tagok.'],
                ['career-slide-3.jpg','Önéletrajz-segítség – üzletasszony dossziéval, illusztratív fénykép.'],
                ['career-slide-4.jpg','Gyakorló tesztek – laptopon jegyzetelő munkavállaló; nem valós vizsgaeredmény.'],
            ] as [$file,$caption])self::add($out,'job-seeker-resources/'.$file,$caption,$path);
        }
        if($path==='/kontakt')for($i=1;$i<=3;$i++)if(is_file($root.'/images/contact-'.$i.'.png'))
            self::add($out,'images/contact-'.$i.'.png','Szakmester kapcsolatoldal – '.$i.'. galériakép',$path);
        require_once $root.'/api/banners.php';
        static $banners=null;$banners??=huPublicBannerRecords();
        foreach($banners as $banner){
            $page=$banner['page'];$match=$page==='*'||$page===$path||(str_ends_with($page,'/*')&&str_starts_with($path,substr($page,0,-1)));
            if($match)self::add($out,$banner['imageUrl']??'',self::caption($banner,['altText','title','name']),(string)($banner['linkUrl']??''));
        }
        require_once $root.'/php/ad-slider.php';
        static $ads=null;$ads??=networkAdLoad('hu',$root)['record'];
        if(!empty($ads['active']))foreach($ads['slides']??[] as $slide)if(!empty($slide['active'])&&($slide['kind']??'image')==='image')
            self::add($out,$slide['imageUrl']??'',self::caption($slide,['altText','title','caption']),(string)($slide['linkUrl']??''));
        return array_values($out);
    }
    public static function document(string $html,string $path,string $canonical,bool $private): string {
        if($private||!self::publicPath($path)||http_response_code()>=400)return $html;
        if(preg_match('~<meta\b(?=[^>]*\bname=["\']robots["\'])(?=[^>]*\bcontent=["\'][^"\']*\bnoindex\b)[^>]*>~i',$html))return $html;
        try{$images=self::images($path);}catch(Throwable $error){error_log('HU slider SEO: public artwork source unavailable');return $html;}
        $e=static fn($v)=>htmlspecialchars((string)$v,ENT_QUOTES|ENT_SUBSTITUTE,'UTF-8');
        $graph=[];$fallback='';$seen=[];
        foreach($images as $image){
            $resolved=HuSearchIntent::resolve($image['caption']);$matches=$resolved['families'];
            $keywords=[];foreach($resolved['roles'] as $role)$keywords=array_merge($keywords,array_slice(HuSearchIntent::pack()['roles'][$role]['terms'],0,3));
            foreach(HuSearchIntent::pack()['families'] as $family)
                if(in_array($family['id'],$matches,true))$keywords=array_merge($keywords,array_slice($family['terms'],0,3));
            if(!$keywords)$keywords=[$image['caption']];
            $graph[]=['@type'=>'ImageObject','@id'=>$image['url'].'#slider-image','contentUrl'=>$image['url'],'url'=>$image['url'],
                'name'=>$image['caption'],'caption'=>$image['caption'],'inLanguage'=>'hu-HU','keywords'=>array_values(array_unique($keywords)),
                'isPartOf'=>['@type'=>'WebPage','@id'=>$canonical]];
            // One fallback per original photo, not every responsive-size duplicate.
            $key=preg_replace('~-(?:320|640|800|1024|1408|1536|1600)(?=\.)~','',$image['url']);
            if(isset($seen[$key]))continue;$seen[$key]=true;
            $tag='<img src="'.$e($image['url']).'" alt="'.$e($image['caption']).'" loading="lazy" style="max-width:100%;height:auto">';
            $fallback.='<figure>'.($image['href']!==''?'<a href="'.$e($image['href']).'">'.$tag.'</a>':$tag).'<figcaption>'.$e($image['caption']).'</figcaption></figure>';
        }
        $flags=JSON_UNESCAPED_UNICODE|JSON_UNESCAPED_SLASHES|JSON_HEX_TAG|JSON_HEX_AMP|JSON_HEX_APOS|JSON_HEX_QUOT|JSON_THROW_ON_ERROR;
        $head='<script type="application/json" id="hu-slider-image-catalog" data-path="'.$e($path).'">'.json_encode($images,$flags).'</script>';
        if($graph)$head.='<script type="application/ld+json" id="hu-slider-image-schema">'.json_encode(['@context'=>'https://schema.org','@graph'=>$graph],$flags).'</script>';
        if($images){
            foreach(['og:image'=>'property','twitter:image'=>'name'] as $name=>$attribute){
                $pattern='~<meta\b(?=[^>]*\b'.$attribute.'=["\']'.preg_quote($name,'~').'["\'])[^>]*>~i';
                $caption=null;
                if(!preg_match($pattern,$html,$existing)){
                    $head.='<meta '.$attribute.'="'.$name.'" content="'.$e($images[0]['url']).'">';
                    $caption=$images[0]['caption'];
                }else{
                    preg_match('~\bcontent=["\']([^"\']+)~i',$existing[0],$value);
                    $url=html_entity_decode($value[1]??'',ENT_QUOTES|ENT_HTML5,'UTF-8');
                    foreach($images as $image)if($image['url']===$url){$caption=$image['caption'];break;}
                }
                if($caption!==null&&!preg_match('~<meta\b[^>]*\b'.$attribute.'=["\']'.preg_quote($name.':alt','~').'["\']~i',$html))
                    $head.='<meta '.$attribute.'="'.$name.':alt" content="'.$e($caption).'">';
            }
            if(!preg_match('~<meta\b[^>]*name=["\']twitter:card["\']~i',$html))$head.='<meta name="twitter:card" content="summary_large_image">';
        }
        $asset=dirname(__DIR__).'/js/hu-slider-seo.js';
        $head.='<script defer src="/js/hu-slider-seo.js?v='.substr(hash_file('sha256',$asset),0,12).'"></script>';
        $html=str_ireplace('</head>',$head.'</head>',$html);
        if($fallback!==''){
            $block='<noscript data-hu-slider-fallback><section aria-label="A képes sliderek tartalma">'.$fallback.'</section></noscript>';
            if(preg_match('~<footer\b~i',$html,$footer,PREG_OFFSET_CAPTURE))$html=substr_replace($html,$block,$footer[0][1],0);
            else $html=str_ireplace('</body>',$block.'</body>',$html);
        }
        return $html;
    }
}
