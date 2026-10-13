<?php
$suiteEsc = static fn($v): string => htmlspecialchars((string)$v, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
$suiteBasePath = rtrim((string)($suiteBase ?? '..'), '/');
$suiteEndpoint = $suiteBasePath . '/php/master-suite.php';
$suiteHome = $suiteBasePath . '/';
$suiteSos = $suiteBasePath . '/sos-notdienst.php';
$suiteMarket = $suiteBasePath . '/premium-shop/index.php';
?>
<!doctype html>
<html lang="de">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Meisterbereich — Fachmeister.eu</title>
<meta name="description" content="Szakmesteri SOS beállítások, brigádok és gép- és eszközhirdetések kezelése.">
<link rel="stylesheet" href="<?= $suiteEsc($suiteBasePath) ?>/css/master-suite.css?v=shop-media-20261011">
<link rel="stylesheet" href="<?= $suiteEsc($suiteBasePath) ?>/css/master-suite-integration.css?v=20261009">
<?php require __DIR__.'/master-suite-preserved-head.php'; ?>
<script src="/js/fachmeister-service-country.js?v=at-de-service-1"></script></head>
<body>
<div class="sm-shell" id="master-suite" data-endpoint="<?= $suiteEsc($suiteEndpoint) ?>" data-sos-endpoint="<?= $suiteEsc($suiteBasePath . '/php/sos.php') ?>" data-sos-url="<?= $suiteEsc($suiteSos . '?view=master') ?>">
  <header class="sm-topbar"><div class="sm-topbar-inner">
    <a class="sm-brand" href="<?= $suiteEsc($suiteHome) ?>">Fach<span>Meister</span><b>.eu</b></a>
    <nav class="sm-toplinks" aria-label="Hauptnavigation">
      <a href="<?= $suiteEsc($suiteHome) ?>">Startseite</a>
      <a class="sm-sos-link" href="<?= $suiteEsc($suiteSos) ?>">SOS 0–24</a>
      <a href="<?= $suiteEsc($suiteBasePath . '/master/dashboard.php') ?>" aria-current="page">Bereich für Meister</a>
      <a href="<?= $suiteEsc($suiteMarket) ?>">Online-Marktplatz und Vermietung</a>
    </nav>
  </div></header>
  <main class="sm-wrap">
    <section class="sm-heading">
      <div><p class="sm-eyebrow">Meister-Arbeitsraum / Phase 2</p><h1>Ihre eigene Oberfläche.</h1><p>Die echten SOS-Einstellungen bleiben auf einer separaten, sicheren Oberfläche. Brigaden und Anzeigen können hier verwaltet werden.</p></div>
      <div class="sm-status" id="suite-account-status" aria-live="polite">Kontodaten werden geladen…</div>
    </section>
    <div class="sm-dashboard-grid">
      <nav class="sm-card sm-tabs" role="tablist" aria-label="Meisterbereiche">
        <button class="sm-tab" type="button" role="tab" aria-selected="true" data-tab="sos">SOS-Dienst — Einstellungen</button>
        <button class="sm-tab" type="button" role="tab" aria-selected="false" data-tab="brigades">Meisterteam / Brigade gründen</button>
        <button class="sm-tab" type="button" role="tab" aria-selected="false" data-tab="products">Online-Marktplatz und Vermietung</button>
      </nav>
      <section class="sm-card sm-panel" id="suite-panel" role="tabpanel" aria-live="polite">
        <div class="sm-loader" aria-label="Laden"><div class="sm-skeleton"></div><div class="sm-skeleton"></div></div>
      </section>
    </div>
  </main>
  <footer class="sm-footer"><?php require __DIR__.'/master-suite-footer-view.php'; ?>Fachmeister.eu · A készenlét önkéntes vállalás, nem garantált kiszállás.<p>© <?= date('Y') ?> Fachmeister.eu — Minden jog fenntartva.</p></footer>
</div>
<script src="<?= $suiteEsc($suiteBasePath) ?>/js/master-suite-dashboard.js?v=shop-media-20261011" defer></script>
</body>
</html>
