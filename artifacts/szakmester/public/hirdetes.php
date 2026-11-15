<?php
declare(strict_types=1);

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
require_once __DIR__.'/php/hu-document-contract.php';
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');
require_once __DIR__.'/php/listing-seo-core.php';
$type=$_GET['type']??'';$id=$_GET['id']??'';
try {
    $host=strtolower(explode(':',$_SERVER['HTTP_HOST']??'')[0]);
    if(!in_array($host,['szakmester.hu','www.szakmester.hu'],true)||!is_string($type)||!is_string($id))throw new DomainException('NOT_PUBLIC');
    $record=huListingPublicRecord($type,$id);
    if(!$record)throw new DomainException('NOT_PUBLIC');
    $meta=huListingMetadata($type,$record);
    if(http_response_code()>=400)throw new RuntimeException('PROJECTION_UNAVAILABLE');
} catch(Throwable $error) {
    http_response_code($error instanceof DomainException?404:503);
    header('Content-Type: text/html; charset=utf-8');header('X-Robots-Tag: noindex, nofollow');
    echo '<!doctype html><html lang="hu"><head><meta charset="utf-8"><meta name="robots" content="noindex,nofollow"><title>A hirdetés nem érhető el | szakmester.hu</title></head><body><main><h1>A hirdetés nem érhető el.</h1><p>Ez a hirdetés jelenleg nem nyilvános vagy átmenetileg nem tölthető be.</p><a href="/">Főoldal</a></main></body></html>';exit;
}
header('Content-Type: text/html; charset=utf-8');header('X-Robots-Tag: '.$meta['robots']);
$e=static fn($v)=>htmlspecialchars((string)$v,ENT_QUOTES|ENT_SUBSTITUTE,'UTF-8');
require_once __DIR__.'/php/market-site-shell.php';
$base='';$suiteBasePath='';
?>
<!doctype html>
<html lang="hu"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<?= huListingHead($meta) ?>
<link rel="stylesheet" href="/assets/index-DZWKaadK.css">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Dancing+Script:wght@700&amp;family=Inter:wght@400;500;600;700;800;900&amp;display=swap">
<link rel="stylesheet" href="/css/master-suite.css">
<link rel="stylesheet" href="/css/market-site-shell.css">
<link rel="stylesheet" href="/css/platform-shell-v1.css">
<link rel="stylesheet" href="/css/ad-profile-layout-v2.css?v=card-share-20261115">
<script defer src="/js/ad-profile-layout-v2.js?v=card-share-20261115"></script>
<style>.listing-document{max-width:1100px;margin:24px auto;padding:24px;background:#fff;color:#172c45}.listing-gallery{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:16px}.listing-gallery img{max-width:100%;height:auto}.listing-copy{white-space:pre-wrap;overflow-wrap:anywhere}.listing-document h1{font-size:clamp(24px,4vw,40px)}</style>
</head><body class="market-site-body"><div class="market-site-page">
<?php marketSiteRenderHeader(); ?>
<main class="listing-document market-site-main"><article data-hu-listing-share data-ad-type="<?= $e($type) ?>" data-ad-origin-country="<?= $e($type==='job'?'':($record['originCountryName']??$record['originCountry']??'')) ?>">
<p><a href="/">Főoldal</a> / Hirdetés</p>
<?php if($meta['demo']||($record['kind']??'')==='platform'): ?><p>A Szakmester saját bemutatóhirdetése.</p><?php endif ?>
<h1><?= $e($meta['name']) ?></h1>
<?php if($type==='worker' && is_int($record['age']??null) && $record['age']>0 && $record['age']<130): ?><p data-ad-worker-age><?= $e($record['age']) ?> év</p><?php endif ?>
<p><?= $e(implode(' · ',array_filter([$record['categoryName']??$record['categoryLabel']??$record['category']??'',$record['county']??'',$record['city']??'']))) ?></p>
<div class="listing-gallery"><?php foreach($meta['images'] as $index=>$image): ?><figure><img src="<?= $e($image) ?>" alt="<?= $e($meta['alt'].' – '.($index+1).'. kép') ?>" loading="<?= $index===0?'eager':'lazy' ?>"><figcaption><?= $e($meta['alt']) ?></figcaption></figure><?php endforeach ?></div>
<div class="listing-copy"><?= $e(huListingText($record['description']??$record['bio']??'',20000)) ?></div>
<?= HuSearchIntent::visibleHtml($type,$record) ?>
<?php if(in_array($type,['sale','rental'],true)): ?>
<p><a href="/premium-shop/product.php?id=<?= $e($id) ?>">Teljes <?= $type==='rental'?'bérlési':'termék' ?> adatlap és ajánlat</a></p>
<?php else:
$paths=['master'=>'/szakmesterek_mesterek_szakemberek_szakik_jomesterek_joszakember_ugyes-mester','worker'=>'/allasborze-allashirdetesek-allas-kereses','job'=>'/munkaborze-hirdetesek_mestereknek_munkafeladatok_csinald_meg_javitasok'];
$target=($paths[$type]??'/').'?'.($type==='master'?'master':($type==='worker'?'worker':'job')).'='.rawurlencode($id);
?>
<p><a href="<?= $e($target) ?>">Megnyitás a hirdetési felületen</a></p>
<?php endif ?>
</article></main>
<?php marketSiteRenderFooter(); ?>
</div><script defer src="/js/market-site-shell.js"></script></body></html>
