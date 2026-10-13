<?php
$suiteEsc = static fn($v): string => htmlspecialchars((string)$v, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
$suiteBasePath = rtrim((string)($suiteBase ?? '..'), '/');
$suiteEndpoint = $suiteBasePath . '/php/master-suite.php';
$suiteHome = $suiteBasePath . '/';
$suiteSos = $suiteBasePath . '/sos-notdienst.php';
$suiteDashboard = $suiteBasePath . '/master/dashboard.php';
$suiteType = in_array(($_GET['type'] ?? 'all'), ['all', 'sale', 'rental'], true) ? ($_GET['type'] ?? 'all') : 'all';
?>
<!doctype html>
<html lang="de">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Online-Marktplatz und Vermietung — Fachmeister.eu</title>
<meta name="description" content="Jóváhagyott mesterek eladó termékei és bérelhető gépei, közvetlen kapcsolatfelvétellel.">
<link rel="stylesheet" href="<?= $suiteEsc($suiteBasePath) ?>/css/master-suite.css?v=shop-media-20261011">
<link rel="stylesheet" href="<?= $suiteEsc($suiteBasePath) ?>/css/master-suite-integration.css?v=20261009">
<?php require __DIR__.'/master-suite-preserved-head.php'; ?>
<script src="/js/fachmeister-service-country.js?v=at-de-service-1"></script></head>
<body>
<div class="sm-shell" id="master-market" data-endpoint="<?= $suiteEsc($suiteEndpoint) ?>" data-type="<?= $suiteEsc($suiteType) ?>" data-category="<?= $suiteEsc($_GET['category'] ?? '') ?>">
  <header class="sm-topbar"><div class="sm-topbar-inner">
    <a class="sm-brand" href="<?= $suiteEsc($suiteHome) ?>">Fach<span>Meister</span><b>.eu</b></a>
    <nav class="sm-toplinks" aria-label="Hauptnavigation">
      <a href="<?= $suiteEsc($suiteHome) ?>">Startseite</a>
      <a class="sm-sos-link" href="<?= $suiteEsc($suiteSos) ?>">SOS 0–24</a>
      <a href="<?= $suiteEsc($suiteDashboard) ?>">Bereich für Meister</a>
      <a href="<?= $suiteEsc($suiteBasePath . '/premium-shop/index.php') ?>" aria-current="page">Online-Marktplatz und Vermietung</a>
    </nav>
  </div></header>
  <main class="sm-wrap">
    <section class="sm-heading">
      <div><p class="sm-eyebrow">Anzeigen genehmigter Meister</p><h1>Online-Marktplatz und Vermietung</h1><p>Trennen Sie vermietbare Maschinen und Geräte von zum Verkauf stehenden Produkten. Direkter Kontakt zum genehmigten inserierenden Meister; Abstimmung und Bezahlung erfolgen separat.</p></div>
    </section>
    <div class="sm-market-tools">
      <div class="sm-filter-group" role="group" aria-label="Anzeigentypen">
        <a href="?type=all" data-filter="all">Alle</a><a href="?type=sale" data-filter="sale">Zum Verkauf</a><a href="?type=rental" data-filter="rental">Vermietung</a>
      </div>
      <form class="sm-search-form" id="market-search"><input class="sm-search-input" type="search" name="q" placeholder="In den Anzeigen suchen" aria-label="In den Anzeigen suchen"><button class="sm-button" type="submit">Suche</button></form>
    </div>
    <section id="market-categories" class="sm-category-directories" aria-label="Kategorien" aria-live="polite">
      <div class="sm-loader" aria-label="Kategorien werden geladen"><div class="sm-skeleton"></div></div>
    </section>
    <div class="sm-toolbar"><span class="sm-count" id="market-count" aria-live="polite"></span></div>
    <section id="market-results" class="sm-product-grid" aria-live="polite"><div class="sm-loader"><div class="sm-skeleton"></div><div class="sm-skeleton"></div></div></section>
  </main>
  <footer class="sm-footer"><?php require __DIR__.'/master-suite-footer-view.php'; ?>A hirdetővel történő egyeztetés és fizetés közvetlenül, külön megállapodás szerint zajlik.<p>© <?= date('Y') ?> Fachmeister.eu — Minden jog fenntartva.</p></footer>
</div>
<script src="<?= $suiteEsc($suiteBasePath) ?>/js/master-suite-market.js?v=shop-media-20261011" defer></script>
</body>
</html>
