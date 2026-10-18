<?php
$suiteEsc = static fn($v): string => htmlspecialchars((string)$v, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
$suiteBasePath = rtrim((string)($suiteBase ?? '..'), '/');
$suiteEndpoint = $suiteBasePath . '/php/master-suite.php';
$suiteHome = $suiteBasePath . '/';
$suiteSos = $suiteBasePath . '/sos-mentoszolgalat.php';
$suiteDashboard = $suiteBasePath . '/master/dashboard.php';
$suiteType = in_array(($_GET['type'] ?? 'all'), ['all', 'sale', 'rental'], true) ? ($_GET['type'] ?? 'all') : 'all';
?>
<!doctype html>
<html lang="hu">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<?php
require_once __DIR__.'/hu-route-integrity.php';
$marketSeo = huAuditSpecialMetadata('/premium-shop/index.php', ['type'=>$suiteType]);
$marketCanon = 'https://www.szakmester.hu/premium-shop/index.php'.($suiteType === 'all' ? '' : '?type='.$suiteType);
if (is_string($_GET['category'] ?? null) && preg_match('/^[A-Za-z0-9_-]{1,100}$/', $_GET['category'])) $marketCanon .= (str_contains($marketCanon, '?') ? '&' : '?').'category='.rawurlencode($_GET['category']);
?>
<title><?= $suiteEsc($marketSeo['title']) ?></title>
<meta name="description" content="<?= $suiteEsc($marketSeo['description']) ?>">
<link rel="canonical" href="<?= $suiteEsc($marketCanon) ?>">
<meta property="og:title" content="<?= $suiteEsc($marketSeo['title']) ?>">
<meta property="og:description" content="<?= $suiteEsc($marketSeo['description']) ?>">
<meta property="og:url" content="<?= $suiteEsc($marketCanon) ?>">
<meta property="og:type" content="website">
<meta property="og:image" content="https://www.szakmester.hu/opengraph.jpg">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="<?= $suiteEsc($marketSeo['title']) ?>">
<meta name="twitter:description" content="<?= $suiteEsc($marketSeo['description']) ?>">
<link rel="stylesheet" href="<?= $suiteEsc($suiteBasePath) ?>/css/master-suite.css?v=shop-media-20261011">
<link rel="stylesheet" href="<?= $suiteEsc($suiteBasePath) ?>/css/master-suite-integration.css?v=20261009">
<?php require __DIR__.'/master-suite-preserved-head.php'; ?>
</head>
<body>
<div class="sm-shell" id="master-market" data-endpoint="<?= $suiteEsc($suiteEndpoint) ?>" data-type="<?= $suiteEsc($suiteType) ?>" data-category="<?= $suiteEsc($_GET['category'] ?? '') ?>">
  <header class="sm-topbar"><div class="sm-topbar-inner">
    <a class="sm-brand" href="<?= $suiteEsc($suiteHome) ?>">Szak<span>Mester</span><b>.hu</b></a>
    <nav class="sm-toplinks" aria-label="Fő navigáció">
      <a href="<?= $suiteEsc($suiteHome) ?>">Főoldal</a>
      <a class="sm-sos-link" href="<?= $suiteEsc($suiteSos) ?>">SOS 0–24</a>
      <a href="<?= $suiteEsc($suiteDashboard) ?>">Mesteri felület</a>
      <a href="<?= $suiteEsc($suiteHome) ?>#/webshop" data-hu-shop-preview>Tájékoztató és korábbi bemutató</a>
      <a href="<?= $suiteEsc($suiteBasePath . '/premium-shop/index.php') ?>" aria-current="page">Online piac és bérlés</a>
    </nav>
  </div></header>
  <main class="sm-wrap">
    <section class="sm-heading">
      <div><p class="sm-eyebrow">Jóváhagyott mesterek hirdetései</p><h1>Online piac és bérlés</h1><p>Válaszd külön a bérelhető gépeket és eszközöket az eladó termékektől. Közvetlen kapcsolat a jóváhagyott hirdető mesterrel; egyeztetés és fizetés külön történik.</p></div>
    </section>
    <div class="sm-market-tools">
      <div class="sm-filter-group" role="group" aria-label="Hirdetések típusa">
        <a href="?type=all" data-filter="all">Összes</a><a href="?type=sale" data-filter="sale">Eladó</a><a href="?type=rental" data-filter="rental">Bérlés</a>
      </div>
      <form class="sm-search-form" id="market-search"><input class="sm-search-input" type="search" name="q" placeholder="Keresés a hirdetések között" aria-label="Keresés a hirdetések között"><button class="sm-button" type="submit">Keresés</button></form>
    </div>
    <section id="market-categories" class="sm-category-directories" aria-label="Kategóriák" aria-live="polite">
      <div class="sm-loader" aria-label="Kategóriák betöltése"><div class="sm-skeleton"></div></div>
    </section>
    <div class="sm-toolbar"><span class="sm-count" id="market-count" aria-live="polite"></span></div>
    <section id="market-results" class="sm-product-grid" aria-live="polite"><div class="sm-loader"><div class="sm-skeleton"></div><div class="sm-skeleton"></div></div></section>
  </main>
  <footer class="sm-footer"><?php require __DIR__.'/master-suite-footer-view.php'; ?>A hirdetővel történő egyeztetés és fizetés közvetlenül, külön megállapodás szerint zajlik.<p>© <?= date('Y') ?> Szakmester.hu — Minden jog fenntartva.</p></footer>
</div>
<script src="<?= $suiteEsc($suiteBasePath) ?>/js/master-suite-market.js?v=shop-media-20261011" defer></script>
</body>
</html>
