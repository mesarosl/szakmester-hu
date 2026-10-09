<?php
$suiteEsc = static fn($v): string => htmlspecialchars((string)$v, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
$suiteBasePath = rtrim((string)($suiteBase ?? '..'), '/');
$suiteEndpoint = $suiteBasePath . '/php/master-suite.php';
$suiteHome = $suiteBasePath . '/';
$suiteSos = $suiteBasePath . '/sos-mentoszolgalat.php';
$suiteMarket = $suiteBasePath . '/premium-shop/index.php';
?>
<!doctype html>
<html lang="hu">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Mesteri felület — Szakmester.hu</title>
<meta name="description" content="Szakmesteri SOS beállítások, brigádok és gép- és eszközhirdetések kezelése.">
<link rel="stylesheet" href="<?= $suiteEsc($suiteBasePath) ?>/css/master-suite.css?v=20261009">
<link rel="stylesheet" href="<?= $suiteEsc($suiteBasePath) ?>/css/master-suite-integration.css?v=20261009">
<script defer src="<?= $suiteEsc($suiteBasePath) ?>/js/platform-shell-v1.js?v=uniform-900-registered"></script>
</head>
<body>
<div class="sm-shell" id="master-suite" data-endpoint="<?= $suiteEsc($suiteEndpoint) ?>" data-sos-endpoint="<?= $suiteEsc($suiteBasePath . '/php/sos.php') ?>" data-sos-url="<?= $suiteEsc($suiteSos . '?view=master') ?>">
  <header class="sm-topbar"><div class="sm-topbar-inner">
    <a class="sm-brand" href="<?= $suiteEsc($suiteHome) ?>">Szak<span>Mester</span><b>.hu</b></a>
    <nav class="sm-toplinks" aria-label="Fő navigáció">
      <a href="<?= $suiteEsc($suiteHome) ?>">Főoldal</a>
      <a class="sm-sos-link" href="<?= $suiteEsc($suiteSos) ?>">SOS 0–24</a>
      <a href="<?= $suiteEsc($suiteBasePath . '/master/dashboard.php') ?>" aria-current="page">Mesteri felület</a>
      <a href="<?= $suiteEsc($suiteMarket) ?>">Prémium shop</a>
    </nav>
  </div></header>
  <main class="sm-wrap">
    <section class="sm-heading">
      <div><p class="sm-eyebrow">Mesteri munkatér / Phase 2</p><h1>Saját felületed.</h1><p>Az SOS valódi beállításai külön, biztonságos felületen maradnak. A brigádok és hirdetések itt kezelhetők.</p></div>
      <div class="sm-status" id="suite-account-status" aria-live="polite">Fiókadatok betöltése…</div>
    </section>
    <div class="sm-dashboard-grid">
      <nav class="sm-card sm-tabs" role="tablist" aria-label="Mesteri felületek">
        <button class="sm-tab" type="button" role="tab" aria-selected="true" data-tab="sos">SOS Szolgálat Beállítások</button>
        <button class="sm-tab" type="button" role="tab" aria-selected="false" data-tab="brigades">Mestercsapat / Brigád Alapítása</button>
        <button class="sm-tab" type="button" role="tab" aria-selected="false" data-tab="products">Gép- és Eszközbérlet Kezelés</button>
      </nav>
      <section class="sm-card sm-panel" id="suite-panel" role="tabpanel" aria-live="polite">
        <div class="sm-loader" aria-label="Betöltés"><div class="sm-skeleton"></div><div class="sm-skeleton"></div></div>
      </section>
    </div>
  </main>
  <footer class="sm-footer"><?php require __DIR__.'/master-suite-footer-view.php'; ?>Szakmester.hu · A készenlét önkéntes vállalás, nem garantált kiszállás.<p>© <?= date('Y') ?> Szakmester.hu — Minden jog fenntartva.</p></footer>
</div>
<script src="<?= $suiteEsc($suiteBasePath) ?>/js/master-suite-dashboard.js?v=20261009-stable" defer></script>
</body>
</html>
