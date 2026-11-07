<?php
declare(strict_types=1);

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
header('Content-Type: application/xml; charset=utf-8');
header('X-Content-Type-Options: nosniff');header('Cache-Control: no-cache');
require_once __DIR__.'/services/HuSliderSeo.php';
try{
    if(!in_array(strtolower(explode(':',$_SERVER['HTTP_HOST']??'')[0]),['szakmester.hu','www.szakmester.hu'],true))throw new RuntimeException('WRONG_HOST');
    $escape=static fn($v)=>htmlspecialchars((string)$v,ENT_QUOTES|ENT_XML1,'UTF-8');
    $xml='<?xml version="1.0" encoding="UTF-8"?>'."\n".'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">';
    foreach(HuSliderSeo::pages() as $path){
        if(!HuSliderSeo::publicPath($path))continue;$images=HuSliderSeo::images($path);if(!$images)continue;
        $xml.='<url><loc>'.$escape('https://www.szakmester.hu'.$path).'</loc>';
        foreach($images as $image)$xml.='<image:image><image:loc>'.$escape($image['url']).'</image:loc></image:image>';
        $xml.='</url>';
    }
    echo $xml.'</urlset>';
}catch(Throwable $error){http_response_code(503);header('X-Robots-Tag: noindex');echo '<?xml version="1.0"?><error>Public slider images temporarily unavailable.</error>';}
