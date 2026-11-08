<?php
declare(strict_types=1);
if(PHP_SAPI!=='cli'&&realpath((string)($_SERVER['SCRIPT_FILENAME']??''))===__FILE__){http_response_code(404);exit;}

final class PremiumShopCategorySeo
{
    public static function url(array $category): string
    {
        return 'https://www.szakmester.hu/premium-shop/category.php?type='
            .strtolower($category['transaction_type']).'&category='.rawurlencode($category['seed_key']);
    }

    public static function description(array $category): string
    {
        $rental=$category['transaction_type']==='RENTAL';
        return $category['name'].' '.($rental?'bérlése':'– eladó termékek')
            .' a Szakmester.hu online piacterén. Képek, árak és közvetlen kapcsolat a hirdetővel. '
            .($rental?'Bérlési igény és feltételek egyeztetése.':'Válasszon terméket, és egyeztesse az átvételt.');
    }

    public static function tags(array $category,array $products): string
    {
        $title=$category['name'].' – '.($category['transaction_type']==='RENTAL'?'bérlés':'eladó termékek').' | Szakmester.hu';
        $description=self::description($category);$url=self::url($category);
        $esc=static fn($v)=>htmlspecialchars((string)$v,ENT_QUOTES|ENT_SUBSTITUTE,'UTF-8');
        $out='<title>'.$esc($title).'</title><meta name="description" content="'.$esc($description).'">';
        $out.='<link rel="canonical" href="'.$esc($url).'"><meta name="robots" content="'.($products?'index, follow':'noindex, follow').'">';
        foreach(['og:title'=>$title,'og:description'=>$description,'og:url'=>$url,'og:type'=>'website',
            'og:site_name'=>'Szakmester.hu','og:locale'=>'hu_HU'] as $key=>$value)$out.='<meta property="'.$key.'" content="'.$esc($value).'">';
        $out.='<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="'.$esc($title).'"><meta name="twitter:description" content="'.$esc($description).'">';
        $image='https://www.szakmester.hu/favicon.svg';
        if(!empty($products[0]['images'][0]['url']))$image='https://www.szakmester.hu'.$products[0]['images'][0]['url'];
        $out.='<meta property="og:image" content="'.$esc($image).'"><meta name="twitter:image" content="'.$esc($image).'">';
        $schema=['@context'=>'https://schema.org','@graph'=>[
            ['@type'=>'CollectionPage','@id'=>$url,'url'=>$url,'name'=>$title,'description'=>$description,'inLanguage'=>'hu-HU'],
            ['@type'=>'BreadcrumbList','itemListElement'=>[
                ['@type'=>'ListItem','position'=>1,'name'=>'Szakmester.hu','item'=>'https://www.szakmester.hu/'],
                ['@type'=>'ListItem','position'=>2,'name'=>'Online piac és bérlés','item'=>'https://www.szakmester.hu/premium-shop/index.php'],
                ['@type'=>'ListItem','position'=>3,'name'=>$category['name'],'item'=>$url]]],
            ['@type'=>'ItemList','numberOfItems'=>count($products),'itemListElement'=>array_map(
                static fn(array $p,int $i):array=>['@type'=>'ListItem','position'=>$i+1,'name'=>$p['title'],
                    'url'=>'https://www.szakmester.hu/premium-shop/product.php?id='.$p['id']],$products,array_keys($products))]
        ]];
        return $out.'<script type="application/ld+json">'.json_encode($schema,JSON_HEX_TAG|JSON_HEX_AMP|JSON_HEX_APOS|JSON_HEX_QUOT|JSON_UNESCAPED_UNICODE|JSON_THROW_ON_ERROR).'</script>';
    }

    public static function productLinks(array $products,string $base): string
    {
        $esc=static fn($v)=>htmlspecialchars((string)$v,ENT_QUOTES|ENT_SUBSTITUTE,'UTF-8');
        if(!$products)return '<p class="sm-empty">Ebben a kategóriában jelenleg nincs nyilvános hirdetés.</p>';
        return implode('',array_map(static fn(array $p):string=>'<article class="sm-card"><a href="'.$esc($base.'/premium-shop/product.php?id='.$p['id']).'">'.$esc($p['title']).'</a><p>'.$esc(number_format((float)$p['price'],0,',',' ')).' Ft</p></article>',$products));
    }
}
