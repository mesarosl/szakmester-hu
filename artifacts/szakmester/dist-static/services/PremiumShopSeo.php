<?php
declare(strict_types=1);

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
if (PHP_SAPI!=='cli' && realpath((string)($_SERVER['SCRIPT_FILENAME'] ?? ''))===__FILE__) {http_response_code(404);exit;}
require_once is_file(__DIR__.'/SloganEngine.php')?__DIR__.'/SloganEngine.php':__DIR__.'/../slogan-engine/SloganEngine.php';

final class PremiumShopSeo
{
    public static function contextHtml(array $product,string $host): string {
        if(SloganEngine::forHost($host)['language']!=='hu')return '';
        require_once __DIR__.'/HuSearchIntent.php';
        return HuSearchIntent::visibleHtml(($product['trade_type']??'sale')==='rental'?'rental':'sale',$product);
    }
    public static function text(string $value): string
    {
        $value=(string)preg_replace('~<(script|style)\b[^>]*>.*?</\1>~is','',$value);
        return trim((string)preg_replace('/\s+/u',' ',html_entity_decode(strip_tags($value),ENT_QUOTES|ENT_HTML5,'UTF-8')));
    }

    public static function tags(array $product,string $host): string
    {
        $context=SloganEngine::forHost($host);
        $huIntent=$context['language']==='hu';
        $title=mb_strtoupper(self::text((string)$product['title']),'UTF-8');
        $category=mb_strtoupper(self::text((string)($product['categoryName'] ?? '')),'UTF-8');
        if ($title==='' || $category==='') throw new InvalidArgumentException('Valódi terméknév és kategória szükséges.');
        $language=$context['language'];
        $endings=[
            'hu'=>'Vásároljon vagy béreljen közvetlenül a mesterektől jutalékmentesen!',
            'de'=>'Kaufen oder mieten Sie direkt bei Fachleuten ohne Vermittlungsprovision!',
            'de-AT'=>'Kaufen oder mieten Sie direkt bei Fachleuten ohne Vermittlungsprovision!',
            'nl'=>'Koop of huur rechtstreeks bij vakmensen, zonder bemiddelingscommissie!',
            'pl'=>'Kupuj lub wynajmuj bezpośrednio od fachowców, bez prowizji!',
            'ro'=>'Cumpărați sau închiriați direct de la meșteri, fără comision!',
            'it'=>'Acquista o noleggia direttamente dagli artigiani, senza commissioni!',
            'hr'=>'Kupite ili unajmite izravno od majstora, bez provizije!',
            'sr-Latn'=>'Kupite ili iznajmite direktno od majstora, bez provizije!',
            'sr-Cyrl'=>'Купите или изнајмите директно од мајстора, без провизије!',
        ];
        if (!isset($endings[$language])) throw new RuntimeException('A helyi SEO-szöveg még nem érhető el.');
        $description=mb_substr(self::text((string)$product['description']),0,150,'UTF-8').'.. '.$endings[$language];
        if($huIntent){
            require_once __DIR__.'/HuSearchIntent.php';
            $description=HuSearchIntent::description(($product['trade_type']??'sale')==='rental'?'rental':'sale',$product,$description);
        }
        $id=(string)$product['id'];
        if (!preg_match('/^[a-f0-9]{32}$/D',$id)) throw new InvalidArgumentException('Hibás termékazonosító.');
        $origin='https://'.$context['host'];
        $url=$origin.'/premium-shop/product.php?id='.$id;
        $pageTitle=$title.' - '.$category.' | '.$context['brand'].' Marketplace';
        $escape=static fn($v)=>htmlspecialchars((string)$v,ENT_QUOTES|ENT_SUBSTITUTE,'UTF-8');
        $html='<title>'.$escape($pageTitle)."</title>\n";
        $html.='<meta name="description" content="'.$escape($description).'">'."\n";
        $html.='<link rel="canonical" href="'.$escape($url).'">'."\n";
        $locales=['hu'=>'hu_HU','de'=>'de_DE','de-AT'=>'de_AT','nl'=>'nl_NL','pl'=>'pl_PL',
            'ro'=>'ro_RO','it'=>'it_IT','hr'=>'hr_HR','sr-Latn'=>'sr_RS','sr-Cyrl'=>'sr_RS'];
        foreach (['og:title'=>$pageTitle,'og:description'=>$description,'og:url'=>$url,
            'og:type'=>'product','og:site_name'=>$context['brand'].' Marketplace',
            'og:locale'=>$locales[$language]] as $key=>$value) {
            $html.='<meta property="'.$key.'" content="'.$escape($value).'">'."\n";
        }
        if (!empty($product['images'][0])) {
            $image=$product['images'][0];
            $imageUrl=$origin.'/premium-shop/image.php?id='.$id.'&n=0&name='.rawurlencode((string)($image['name']??''));
            foreach (['og:image'=>$imageUrl,'og:image:secure_url'=>$imageUrl,
                'og:image:type'=>'image/webp','og:image:width'=>(int)$image['width'],
                'og:image:height'=>(int)$image['height'],'og:image:alt'=>$title] as $key=>$value) {
                $html.='<meta property="'.$key.'" content="'.$escape($value).'">'."\n";
            }
            $html.='<meta name="twitter:card" content="summary_large_image">'."\n";
            $html.='<meta name="twitter:image" content="'.$escape($imageUrl).'">'."\n";
        }
        $html.='<meta name="twitter:title" content="'.$escape($pageTitle).'"><meta name="twitter:description" content="'.$escape($description).'">';
        $html.='<meta name="robots" content="index, follow, max-image-preview:large">';
        if($language==='hu'){
            require_once __DIR__.'/../php/listing-seo-core.php';
            $meta=huListingMetadata(($product['trade_type']??'sale')==='rental'?'rental':'sale',$product);
            $html.='<script type="application/ld+json">'.json_encode($meta['schema'],JSON_HEX_TAG|JSON_HEX_AMP|JSON_HEX_APOS|JSON_HEX_QUOT|JSON_UNESCAPED_UNICODE|JSON_THROW_ON_ERROR).'</script>';
        }
        return $html;
    }
}
