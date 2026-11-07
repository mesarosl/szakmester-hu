<?php
declare(strict_types=1);

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
require_once __DIR__.'/php/listing-seo-core.php';
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');
try {
    $host=strtolower(explode(':',$_SERVER['HTTP_HOST']??'')[0]);
    if(!in_array($host,['szakmester.hu','www.szakmester.hu'],true))throw new RuntimeException('COUNTRY_SCOPE');
    if(!defined('HU_PUBLIC_MASTERS_LIBRARY_ONLY'))define('HU_PUBLIC_MASTERS_LIBRARY_ONLY',true);
    require_once __DIR__.'/php/hu-public-masters.php';
    $groups=['master'=>huPublicPublishedRecords(),'worker'=>huListingPublicWorkers()];
    require_once __DIR__.'/php/hu-public-jobs.php';
    require_once __DIR__.'/php/hu-job-board-core.php';
    $groups['job']=huPublicJobProjection(huJobRows(),time(),false,null);
    require_once __DIR__.'/php/master-suite-core.php';
    $products=suiteWithStore(static fn(array &$s)=>suitePublicProducts($s,suiteAccountMap(),sosLoadProfiles(),'all',''));
    foreach($products as $product)$groups[($product['trade_type']??'sale')==='rental'?'rental':'sale'][]=$product;
    $e=static fn($v)=>htmlspecialchars((string)$v,ENT_XML1|ENT_QUOTES,'UTF-8');
    $xml='<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">';
    foreach($groups as $type=>$rows)foreach($rows as $row){
        if(!empty($row['restricted'])||!empty($row['isCompleted']))continue;
        $meta=huListingMetadata($type,$row);
        $xml.='<url><loc>'.$e($meta['canonical']).'</loc>';
        foreach($meta['images'] as $url)$xml.='<image:image><image:loc>'.$e($url).'</image:loc></image:image>';
        $xml.='</url>';
    }
    header('Content-Type: application/xml; charset=utf-8');echo $xml.'</urlset>';
} catch(Throwable $error) {
    http_response_code(503);header('Retry-After: 60');header('X-Robots-Tag: noindex');
    header('Content-Type: text/plain; charset=utf-8');echo 'A nyilvános hirdetéstérkép átmenetileg nem elérhető.';
}
