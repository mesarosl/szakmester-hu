<?php
declare(strict_types=1);

/* OWNER_SECTION_REVIEW */

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
ob_start(static function(string $html):string {
 if(stripos($html,"</body>")===false||str_contains($html,"data-section-review-loader"))return $html;
 $tag='<script defer data-section-review-loader src="/js/section-review.js?v=4a5ca30381a0"></script>';
 if(!str_contains($html,"data-proba-loader"))$tag.='<script defer data-proba-loader="1" src="/js/proba-test-ads.js?v=1"></script>';
 return str_ireplace("</body>",$tag."</body>",$html);
});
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
require_once __DIR__.'/../php/market-site-shell.php';
$commerceCss=__DIR__.'/../css/market-commerce.css';
$commerceJs=__DIR__.'/../js/market-commerce.js';
$siteShellCss=__DIR__.'/../css/market-site-shell.css';
$siteShellJs=__DIR__.'/../js/market-site-shell.js';
$storefrontCss=__DIR__.'/../css/market-storefront.css';
$galleryJs=__DIR__.'/../js/market-product-gallery.js';
$commerceCssVersion=is_file($commerceCss)?(string)filemtime($commerceCss):'1';
$commerceJsVersion=is_file($commerceJs)?(string)filemtime($commerceJs):'1';
$siteShellCssVersion=is_file($siteShellCss)?(string)filemtime($siteShellCss):'1';
$siteShellJsVersion=is_file($siteShellJs)?(string)filemtime($siteShellJs):'1';
$storefrontCssVersion=is_file($storefrontCss)?(string)filemtime($storefrontCss):'1';
$galleryJsVersion=is_file($galleryJs)?(string)filemtime($galleryJs):'1';
$productJson=json_encode($product,JSON_HEX_TAG|JSON_HEX_AMP|JSON_HEX_APOS|JSON_HEX_QUOT|JSON_UNESCAPED_UNICODE|JSON_UNESCAPED_SLASHES);
$videoUrl=(string)($product['videoUrl']??'');
$videoHost=strtolower((string)parse_url($videoUrl,PHP_URL_HOST));
if(parse_url($videoUrl,PHP_URL_SCHEME)!=='https'||!preg_match('/(^|\.)((youtube\.com)|(youtu\.be)|(vimeo\.com))$/',$videoHost))$videoUrl='';
?>
<!doctype html>
<html lang="hu"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="icon" type="image/png" sizes="32x32" href="<?= $esc($base) ?>/favicon-32.png?v=letters-2">
<link rel="icon" type="image/png" sizes="16x16" href="<?= $esc($base) ?>/favicon-16.png?v=letters-2">
<link rel="icon" type="image/svg+xml" href="<?= $esc($base) ?>/favicon.svg?v=letters-2">
<?= $tags ?>
<link rel="stylesheet" href="https://www.szakmester.hu/assets/index-DZWKaadK.css">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Dancing+Script:wght@700&amp;family=DM+Sans:wght@400;500;600;700;800&amp;display=swap">
<link rel="stylesheet" href="<?= $esc($base) ?>/css/platform-shell-v1.css?v=public-frame-1360-1">
<link rel="stylesheet" href="<?= $esc($base) ?>/css/master-suite-integration.css?v=20261009">
<link rel="stylesheet" href="<?= $esc($base) ?>/css/hu-audit-fixes.css?v=20261017-1">
<link rel="stylesheet" href="<?= $esc($base) ?>/css/master-suite.css?v=shop-media-20261011">
<link rel="stylesheet" href="<?= $esc($base) ?>/css/market-commerce.css?v=<?= $esc($commerceCssVersion) ?>">
<link rel="stylesheet" href="<?= $esc($base) ?>/css/market-site-shell.css?v=<?= $esc($siteShellCssVersion) ?>">
<link rel="stylesheet" href="<?= $esc($base) ?>/css/market-storefront.css?v=<?= $esc($storefrontCssVersion) ?>">
<style data-platform-slogan-typeface>@font-face{font-family:"Szakmester Slogan Reference";font-style:normal;font-weight:700;font-display:swap;src:url("https://www.szakmester.hu/fonts/DancingScript-Bold.ttf") format("truetype")} [data-platform-slogan-font]{font-family:"Szakmester Slogan Reference",cursive!important;font-weight:700!important;font-style:normal!important;font-size:20px!important;line-height:28px!important;letter-spacing:normal!important;font-synthesis:none!important}</style>
</head><body class="market-site-body"><div class="market-site-page" id="market-product-detail" data-commerce-endpoint="<?= $esc($base) ?>/php/market-commerce.php" data-base="<?= $esc($base) ?>">
<?php marketSiteRenderHeader(); ?>
<?php marketSiteRenderNoticeStrip(); ?>
<?php marketSiteRenderUtilityNav($base); ?>
<main class="sm-wrap market-site-main"><article class="sm-card market-product-detail-card">
<header class="market-detail-heading">
<p class="sm-eyebrow"><?= $product['trade_type']==='rental'?'BÉRELHETŐ GÉPEK & ESZKÖZÖK':'ELADÓ TERMÉKEK' ?> · <?= $esc($product['categoryName']) ?></p>
<h1><?= $esc($product['title']) ?></h1>
</header>
<?php $onRequest=($product['madeToOrder']??false)===true; ?>
<div class="market-detail-layout">
<section class="market-detail-media" aria-label="Termékképek">
<div class="market-gallery-main" data-gallery-main><img src="<?= $esc($product['images'][0]['url']) ?>" alt="<?= $esc($product['images'][0]['alt']??$product['title']) ?>" width="<?= (int)$product['images'][0]['width'] ?>" height="<?= (int)$product['images'][0]['height'] ?>" fetchpriority="high"></div>
<div class="market-gallery-thumbnails" data-gallery-thumbnails aria-label="Képek nézet szerint"></div>
<p class="market-gallery-view-label" data-gallery-view-label></p>
</section>
<section class="market-detail-buy" aria-label="Termékválasztás és ajánlat">
<div class="market-price-row"><p class="sm-price"><?= $esc(number_format((float)$product['price'],0,',',' ')) ?> Ft<?= $product['trade_type']==='rental'?' / '.(($product['rentalUnit']??'day')==='hour'?'óra':'nap'):'' ?></p><?php if(!empty($product['previousPrice'])&&(float)$product['previousPrice']>(float)$product['price']): ?><del class="sm-commerce-old-price"><?= $esc(number_format((float)$product['previousPrice'],0,',',' ')) ?> Ft</del><?php endif ?></div>
<?php if((int)($product['commerceVersion']??0)===1): ?>
<section class="sm-commerce-detail" aria-label="Részletes termékadatok">
<h2>Ajánlat és termékadatok</h2>
<div class="sm-commerce-facts">
<?php foreach(['model'=>'Modell','dimensions'=>'Méretek','warranty'=>'Garancia','carrier'=>'Szállító','arrival'=>'Várható érkezés'] as $field=>$label): if(!empty($product[$field])): ?><span><?= $esc($label) ?> · <?= $esc($product[$field]) ?></span><?php endif; endforeach ?>
<?php if($onRequest): ?><span>Rendelési igény · visszaigazolás szükséges</span><?php elseif(array_key_exists('stock',$product)): ?><span>Készlet · <?= (int)$product['stock'] ?></span><?php endif ?>
<?php if(!empty($product['shippingQuote'])): ?><span>Futárdíj külön egyeztetendő · személyes átvétel is választható</span><?php elseif(array_key_exists('shippingFee',$product)): ?><span>Szállítás · <?= $esc(number_format((float)$product['shippingFee'],0,',',' ')) ?> Ft</span><?php endif ?>
</div>
<?php if(!empty($product['variants'])&&is_array($product['variants'])): ?>
<div data-variant-picker>
<fieldset class="market-variant-picker" data-color-picker><legend>Szín <span data-selected-color></span></legend><div class="market-color-choices" data-color-choices></div></fieldset>
<fieldset class="market-variant-picker" data-size-picker><legend>Méret <span data-selected-size></span></legend><div class="market-size-choices" data-size-choices></div><p class="market-variant-status" data-variant-status></p></fieldset>
<label class="sm-field" hidden><span>Változat</span><select data-detail-variant><?php foreach($product['variants'] as $variant): ?><option value="<?= $esc($variant['id']??'') ?>" data-color="<?= $esc($variant['color']??'') ?>" data-size="<?= $esc($variant['size']??'') ?>" <?= !$onRequest&&(int)($variant['stock']??0)<1?'disabled':'' ?>><?= $esc(implode(' · ',array_filter([$variant['size']??'',$variant['color']??''])) ?: 'Alapváltozat') ?><?= $onRequest?'':' · '.((int)($variant['stock']??0)>0?'készlet: '.(int)$variant['stock']:'elfogyott') ?></option><?php endforeach ?></select></label>
</div>
<?php endif ?>
<label class="sm-field market-quantity-field"><span class="market-field-title">Mennyiség</span><input type="number" min="1" step="1" value="1" data-detail-quantity></label>
<button class="sm-button" type="button" data-detail-add><?= $product['trade_type']==='rental'?'Bérleti ajánlat kérése':'Kosárba' ?></button>
<p class="sm-field-hint">Ez ajánlatkérés, nem online fizetés és nem visszaigazolt foglalás. <?= $onRequest?'A készletet, a pontos méretezést és az átvételt visszaigazoláskor egyeztetjük.':'A készletet a szerver ellenőrzi.' ?></p>
<?php if($videoUrl!==''): ?><p><a href="<?= $esc($videoUrl) ?>" target="_blank" rel="noopener noreferrer">Termékvideó megtekintése</a></p><?php endif ?>
</section>
<?php else: ?><div class="sm-commerce-legacy-hint">Ez a régi hirdetés csak közvetlen kapcsolatfelvétellel érhető el; kosár és online ajánlatkérés nem aktív.</div><?php endif ?>
</section></div>
<section class="market-detail-copy"><h2>Termékleírás</h2><p class="market-product-description"><?= $esc($product['description']) ?></p><?= PremiumShopSeo::contextHtml($product,(string)$_SERVER['HTTP_HOST']) ?><p><?= $esc($product['publicName']) ?> · <a href="tel:<?= $esc(preg_replace('/[^+0-9]/','',$product['publicPhone'])) ?>"><?= $esc($product['publicPhone']) ?></a></p><?php if(!empty($product['publicEmail'])): ?><p><a href="mailto:<?= $esc($product['publicEmail']) ?>"><?= $esc($product['publicEmail']) ?></a></p><?php endif ?><p>Az egyeztetés és a fizetés közvetlenül, külön megállapodással történik.</p></section>
</article></main>
<?php marketSiteRenderLegacyFooterExplainer($base); ?>
<?php marketSiteRenderFooter(); ?>
</div><dialog class="market-zoom-dialog" data-gallery-dialog aria-label="Termékkép nagyítása"><button class="market-zoom-close" type="button" data-gallery-close>Bezárás</button><img data-gallery-zoom alt=""></dialog><script type="application/json" id="market-product-json"><?= $productJson ?></script><script src="<?= $esc($base) ?>/js/market-product-gallery.js?v=<?= $esc($galleryJsVersion) ?>" defer></script><script src="<?= $esc($base) ?>/premium-shop/commerce-loader.js?v=1" data-commerce-version="<?= $esc(hash_file('sha256',$commerceJs)) ?>" defer></script><script src="<?= $esc($base) ?>/js/market-site-shell.js?v=<?= $esc($siteShellJsVersion) ?>" defer></script></body></html>
