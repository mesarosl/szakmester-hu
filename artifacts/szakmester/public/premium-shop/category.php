<?php
declare(strict_types=1);
header('Content-Type: text/html; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');
require_once __DIR__.'/../php/master-suite-core.php';
require_once __DIR__.'/../services/PremiumShopCategorySeo.php';
try{
    sosContext();
    $key=$_GET['category']??'';$type=$_GET['type']??'sale';
    if(!is_string($key)||!is_string($type)||!in_array($type,['sale','rental'],true))throw new InvalidArgumentException('Hibás kategória.');
    $marketCategory=PremiumShopCatalog::category($key,strtoupper($type));
    $all=suiteWithStore(static fn(array &$state)=>suitePublicProducts($state,suiteAccountMap(),sosLoadProfiles(),$type,''));
    $marketCategoryProducts=array_values(array_filter($all,static fn(array $p):bool=>($p['categoryKey']??'')===$key));
    $marketCategoryDescription=PremiumShopCategorySeo::description($marketCategory);
    $marketCategoryTags=PremiumShopCategorySeo::tags($marketCategory,$marketCategoryProducts);
}catch(Throwable $error){
    $unavailable=!($error instanceof InvalidArgumentException);
    http_response_code($unavailable?503:404);header('X-Robots-Tag: noindex, nofollow');
    echo '<!doctype html><html lang="hu"><meta charset="utf-8"><title>A kategória nem érhető el | Szakmester.hu</title><h1>A kategória nem érhető el.</h1></html>';
    exit;
}
$suiteBase=$GLOBALS['sosPreviewBase']??'..';
require __DIR__.'/../php/master-suite-market-view.php';
