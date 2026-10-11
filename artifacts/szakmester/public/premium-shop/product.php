<?php
declare(strict_types=1);
header('Content-Type: text/html; charset=utf-8');
header('Cache-Control: no-store, private');
header('X-Content-Type-Options: nosniff');
require_once __DIR__.'/../php/master-suite-core.php';
require_once __DIR__.'/../services/PremiumShopSeo.php';
try {
    sosContext();
    $id=suiteId($_GET);
    $products=suiteWithStore(static fn(array &$state)=>suitePublicProducts($state,suiteAccountMap(),sosLoadProfiles(),'all',''));
    $product=null;
    foreach($products as $row)if($row['id']===$id){$product=$row;break;}
    if(!$product || empty($product['images']) || empty($product['categoryName']))throw new DomainException('NOT_PUBLIC');
    $tags=PremiumShopSeo::tags($product,(string)$_SERVER['HTTP_HOST']);
} catch(Throwable $error) {
    http_response_code(404);
    header('X-Robots-Tag: noindex, nofollow');
    echo '<!doctype html><html lang="hu"><meta charset="utf-8"><title>A termék nem érhető el</title><h1>A termék nem érhető el.</h1><p>Ez a hirdetés jelenleg nem nyilvános.</p></html>';
    exit;
}
$esc=static fn($v)=>htmlspecialchars((string)$v,ENT_QUOTES|ENT_SUBSTITUTE,'UTF-8');
$base=rtrim((string)($GLOBALS['sosPreviewBase'] ?? ''),'/');
$suiteEsc=$esc;$suiteBasePath=$base;
?>
<!doctype html>
<html lang="hu"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<?= $tags ?>
<?php require __DIR__.'/../php/master-suite-preserved-head.php'; ?>
<link rel="stylesheet" href="<?= $esc($base) ?>/css/master-suite.css?v=shop-media-20261011">
</head><body><div class="sm-shell">
<header class="sm-topbar"><div class="sm-topbar-inner"><a class="sm-brand" href="<?= $esc($base) ?>/">Szak<span>Mester</span><b>.hu</b></a><nav class="sm-toplinks" aria-label="Navigáció"><a href="<?= $esc($base) ?>/">Főoldal</a><a href="<?= $esc($base) ?>/premium-shop/index.php">Prémium shop</a><a href="<?= $esc($base) ?>/master/dashboard.php">Mesteri felület</a></nav></div></header>
<main class="sm-wrap"><article class="sm-card">
<p class="sm-eyebrow"><?= $product['trade_type']==='rental'?'BÉRELHETŐ GÉPEK & ESZKÖZÖK':'ELADÓ TERMÉKEK' ?> · <?= $esc($product['categoryName']) ?></p>
<h1><?= $esc(mb_strtoupper($product['title'],'UTF-8')) ?></h1>
<div class="sm-product-grid"><?php foreach($product['images'] as $image): ?><img src="<?= $esc($image['url']) ?>" width="<?= (int)$image['width'] ?>" height="<?= (int)$image['height'] ?>" alt="<?= $esc($product['title']) ?>" style="width:100%;height:auto" loading="lazy"><?php endforeach ?></div>
<p style="white-space:pre-wrap"><?= $esc($product['description']) ?></p>
<p class="sm-price"><?= $esc(number_format((float)$product['price'],0,',',' ')) ?> Ft<?= $product['trade_type']==='rental'?' / nap':'' ?></p>
<p><?= $esc($product['publicName']) ?> · <a href="tel:<?= $esc(preg_replace('/[^+0-9]/','',$product['publicPhone'])) ?>"><?= $esc($product['publicPhone']) ?></a></p>
<p>Az egyeztetés és a fizetés közvetlenül a hirdetővel történik.</p>
</article></main>
<footer class="sm-footer"><?php require __DIR__.'/../php/master-suite-footer-view.php'; ?><p>© <?= date('Y') ?> Szakmester.hu</p></footer>
</div></body></html>
