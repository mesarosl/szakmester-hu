<?php
declare(strict_types=1);
require dirname(__DIR__,2).'/artifacts/szakmester/public/php/hu-route-integrity.php';
$root=dirname(__DIR__,2).'/generated-artifacts/hu-category-icons-seo/before';
$categories=json_decode(file_get_contents($root.'/data/categories.json'),true,512,JSON_THROW_ON_ERROR);
$base='/szakember-kategoria-mester-kategoriak-mestersegek-leirasai';
$seen=[];
foreach($categories as $category){
    if(($category['isActive']??true)===false)continue;
    $page=huAuditCategoryMetadata($base.'/'.$category['slug'],$root);
    if(!$page||!str_contains($page['title'],$category['name'])&&preg_match('~^[a-z0-9-]+$~D',$page['title']))
        throw new RuntimeException('Missing human-readable metadata: '.$category['slug']);
    if(trim($page['content'])==='')throw new RuntimeException('Missing existing description: '.$category['slug']);
    if($page['canonical']!=='https://www.szakmester.hu'.$base.'/'.$category['slug'])throw new RuntimeException('Incorrect canonical');
    if($page['robots']!=='index, follow')throw new RuntimeException('Category cannot be indexed');
    if(isset($seen[$page['canonical']]))throw new RuntimeException('Duplicate canonical');
    $seen[$page['canonical']]=true;
}
if(huAuditCategoryMetadata($base.'/nincs-ilyen-kategoria',$root)!==null)throw new RuntimeException('Unknown category accepted');
$index=huAuditCategoryMetadata($base,$root);
foreach($seen as $url=>$_)if(!str_contains($index['noscript'],$url===null?'':str_replace('https://www.szakmester.hu','',$url)))
    throw new RuntimeException('Missing discovery link');
echo 'PASS '.count($seen)." categories have existing descriptions, readable metadata, clean canonical URLs and indexable discovery links\n";
