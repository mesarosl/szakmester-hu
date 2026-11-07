<?php
declare(strict_types=1);
ob_start(static fn(string $xml):string=>str_replace('/mesterek-hirdetesei','/szakember-hirdetesek',$xml));

/** Preserve the existing sitemap and add the public category-search entry points. */

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
function huCategorySearchSitemap(string $baseline,array $categories):string
{
    $ns='http://www.sitemaps.org/schemas/sitemap/0.9';
    if(stripos($baseline,'<!DOCTYPE')!==false)throw new RuntimeException('SITEMAP_DTD_NOT_ALLOWED');
    $document=new DOMDocument('1.0','UTF-8');
    $previous=libxml_use_internal_errors(true);
    try{$loaded=$document->loadXML($baseline,LIBXML_NONET|LIBXML_NOBLANKS);}
    finally{libxml_clear_errors();libxml_use_internal_errors($previous);}
    $root=$document->documentElement;
    if(!$loaded||!$root||$root->localName!=='urlset'||$root->namespaceURI!==$ns)
        throw new RuntimeException('SITEMAP_BASELINE_INVALID');
    $seen=[];$home=null;
    foreach($root->childNodes as $node){
        if(!$node instanceof DOMElement||$node->localName!=='url'||$node->namespaceURI!==$ns)continue;
        $loc=$node->getElementsByTagNameNS($ns,'loc')->item(0);
        if(!$loc)throw new RuntimeException('SITEMAP_URL_MISSING');
        $url=trim($loc->textContent);$seen[$url]=true;
        if($url==='https://www.szakmester.hu/')$home=$node;
    }
    if(!$seen)throw new RuntimeException('SITEMAP_BASELINE_EMPTY');
    if(!$home){
        $home=$document->createElementNS($ns,'url');
        $home->appendChild($document->createElementNS($ns,'loc','https://www.szakmester.hu/'));
        $root->insertBefore($home,$root->firstChild);$seen['https://www.szakmester.hu/']=true;
    }
    $priority=$home->getElementsByTagNameNS($ns,'priority')->item(0);
    if($priority)$priority->nodeValue='1.0';
    else $home->appendChild($document->createElementNS($ns,'priority','1.0'));
    foreach($categories as $category){
        if(!is_array($category))throw new RuntimeException('CATEGORY_ROW_INVALID');
        if(($category['isActive']??true)===false)continue;
        $slug=$category['slug']??null;
        if(!is_string($slug)||!preg_match('~^[a-z0-9-]+$~D',$slug)||empty($category['name']))
            throw new RuntimeException('CATEGORY_SLUG_INVALID');
        foreach(['/szakmesterek/','/szakember-kategoria-mester-kategoriak-mestersegek-leirasai/'] as $prefix){
            $url='https://www.szakmester.hu'.$prefix.$slug;
            if(isset($seen[$url]))continue;
            $node=$document->createElementNS($ns,'url');
            $node->appendChild($document->createElementNS($ns,'loc',$url));
            $node->appendChild($document->createElementNS($ns,'priority','0.8'));
            $root->appendChild($node);$seen[$url]=true;
        }
    }
    $document->formatOutput=true;
    $xml=$document->saveXML();
    if($xml===false)throw new RuntimeException('SITEMAP_SERIALIZATION_FAILED');
    return $xml;
}

if(!defined('HU_CATEGORY_SITEMAP_LIBRARY_ONLY')){
    header('X-Content-Type-Options: nosniff');
    header('Cache-Control: no-store');
    try{
        $baseline=@file_get_contents(__DIR__.'/sitemap.xml');
        $catalogue=@file_get_contents(__DIR__.'/data/categories.json');
        if($baseline===false||$catalogue===false)throw new RuntimeException('SITEMAP_SOURCE_UNAVAILABLE');
        $categories=json_decode($catalogue,true,512,JSON_THROW_ON_ERROR);
        if(!is_array($categories)||!array_is_list($categories)||!$categories)throw new RuntimeException('CATEGORY_CATALOGUE_INVALID');
        $xml=huCategorySearchSitemap($baseline,$categories);
        header('Content-Type: application/xml; charset=utf-8');
        echo $xml;
    }catch(Throwable $error){
        http_response_code(503);
        header('Retry-After: 60');header('X-Robots-Tag: noindex');
        header('Content-Type: text/plain; charset=utf-8');
        echo 'Az oldaltérkép átmenetileg nem elérhető.';
    }
}
