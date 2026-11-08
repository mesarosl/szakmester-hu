<?php
declare(strict_types=1);
require_once __DIR__.'/../php/master-suite-core.php';
require_once __DIR__.'/../services/PremiumShopCategorySeo.php';
header('Content-Type: application/xml; charset=utf-8');
try{
    sosContext();
    $products=suiteWithStore(static fn(array &$state)=>suitePublicProducts($state,suiteAccountMap(),sosLoadProfiles(),'all',''));
    $links=['https://www.szakmester.hu/premium-shop/index.php'];$categories=[];
    foreach($products as $p){
        $links[]='https://www.szakmester.hu/premium-shop/product.php?id='.$p['id'];
        if(!empty($p['categoryKey']))$categories[$p['trade_type'].':'.$p['categoryKey']]=[
            'seed_key'=>$p['categoryKey'],'transaction_type'=>strtoupper($p['trade_type'])];
    }
    foreach($categories as $category)$links[]=PremiumShopCategorySeo::url($category);
    echo '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">';
    foreach(array_unique($links) as $link)echo '<url><loc>'.htmlspecialchars($link,ENT_XML1|ENT_QUOTES,'UTF-8').'</loc></url>';
    echo '</urlset>';
}catch(Throwable $e){http_response_code(503);header('X-Robots-Tag: noindex');echo '<?xml version="1.0" encoding="UTF-8"?><error>A piactér oldaltérképe átmenetileg nem érhető el.</error>';}
