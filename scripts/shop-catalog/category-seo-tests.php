<?php
declare(strict_types=1);
require __DIR__.'/../../artifacts/szakmester/public/services/PremiumShopCategorySeo.php';
$categories=json_decode(file_get_contents($argv[1]??__DIR__.'/../../generated-artifacts/hu-shop-product-redesign/public-categories.json'),true,512,JSON_THROW_ON_ERROR);
$titles=[];$urls=[];$descriptions=[];
foreach($categories as $row){
    $html=PremiumShopCategorySeo::tags($row,[]);
    foreach(['<title>','name="description"','rel="canonical"','property="og:title"','property="og:description"','property="og:url"','name="twitter:title"','name="twitter:description"','application/ld+json','noindex, follow'] as $needle)
        if(!str_contains($html,$needle))throw new RuntimeException('Missing '.$needle.' for '.$row['seed_key']);
    preg_match('~<title>(.*?)</title>~s',$html,$match);
    $titles[]=$match[1];$urls[]=PremiumShopCategorySeo::url($row);$descriptions[]=PremiumShopCategorySeo::description($row);
    preg_match('~<script type="application/ld\+json">(.*?)</script>~s',$html,$json);
    $schema=json_decode($json[1],true,512,JSON_THROW_ON_ERROR);
    if($schema['@graph'][2]['numberOfItems']!==0)throw new RuntimeException('Invented item count');
}
foreach([$titles,$urls,$descriptions] as $values)if(count(array_unique($values))!==count($categories))throw new RuntimeException('Duplicate category metadata');
$escape=['name'=>'Teszt <script>alert(1)</script>','seed_key'=>'TEST_1','transaction_type'=>'SALE'];
if(str_contains(PremiumShopCategorySeo::tags($escape,[]),'<script>alert'))throw new RuntimeException('Unescaped metadata');
echo 'PASS: '.count($categories)." unique category titles, descriptions and canonicals; social metadata, JSON-LD and empty-category noindex.\n";
