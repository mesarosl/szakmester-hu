<?php
declare(strict_types=1);
define('HU_CATEGORY_SITEMAP_LIBRARY_ONLY',true);
require dirname(__DIR__,2).'/artifacts/szakmester/public/sitemap.php';
function check(bool $value,string $label):void {if(!$value)throw new RuntimeException($label);}
$seed='<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>https://www.szakmester.hu/</loc></url><url><loc>https://www.szakmester.hu/kontakt</loc><lastmod>2026-11-01</lastmod></url></urlset>';
$categories=[['name'=>'Villanyszerelő','slug'=>'villanyszerelo-szakemberek'],['name'=>'Asztalos','slug'=>'asztalos-beepitett-butor'],
    ['name'=>'Villanyszerelő','slug'=>'villanyszerelo-szakemberek'],['name'=>'Kútfúró','slug'=>'kutfuro-k-ttisztit-'],
    ['name'=>'Rejtett','slug'=>'rejtett','isActive'=>false]];
$xml=huCategorySearchSitemap($seed,$categories);
$doc=new DOMDocument();check($doc->loadXML($xml),'valid XML');
$xp=new DOMXPath($doc);$xp->registerNamespace('s','http://www.sitemaps.org/schemas/sitemap/0.9');
check($xp->query('/s:urlset/s:url')->length===8,'existing URLs preserved and additions deduplicated');
check(str_contains($xml,'/szakember-kategoria-mester-kategoriak-mestersegek-leirasai/asztalos-beepitett-butor'),'category descriptions discoverable');
check(str_contains($xml,'/szakmesterek/kutfuro-k-ttisztit-'),'stored trailing hyphen preserved');
check($xp->evaluate('string(//s:url[s:loc="https://www.szakmester.hu/kontakt"]/s:lastmod)')==='2026-11-01','existing metadata preserved');
check($xp->evaluate('string(//s:url[s:loc="https://www.szakmester.hu/"]/s:priority)')==='1.0','homepage priority');
check($xp->evaluate('string(//s:url[s:loc="https://www.szakmester.hu/szakmesterek/asztalos-beepitett-butor"]/s:priority)')==='0.8','category priority and correct URL');
check(!str_contains($xml,'/szakmesterek/rejtett'),'inactive categories excluded');
foreach([$seed.'bad','<!DOCTYPE urlset SYSTEM "file:///etc/passwd">'.$seed] as $bad){
    try{huCategorySearchSitemap($bad,$categories);throw new LogicException('Invalid XML accepted');}
    catch(RuntimeException $e){check(!$e instanceof LogicException,'invalid XML and DTD rejected');}
}
try{huCategorySearchSitemap($seed,[['name'=>'Bad','slug'=>'"><script>']]);throw new LogicException('Unsafe slug accepted');}
catch(RuntimeException $e){check(!$e instanceof LogicException,'unsafe slug rejected');}
echo "PASS valid XML, canonical URLs, preserved entries/metadata, priorities, active-only categories, duplicates and unsafe input\n";
