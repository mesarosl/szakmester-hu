<?php
$sosEsc = static function ($value): string {
    return htmlspecialchars((string) $value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
};
$sosBasePath = rtrim((string) ($sosBase ?? '.'), '/');
$sosEndpoint = $sosBasePath . '/php/sos.php';
$sosLogin = '#sos-master-area';
$sosBrandName = (string) (($sosContext['brand'] ?? '') ?: 'Szakmester.hu');
$sosCategoryList = is_array($sosCategories ?? null) ? $sosCategories : [];
$sosSiteHref = static function (string $route) use ($sosBasePath, $sosEsc): string {
    // The static main site uses hash routes; PHP services keep their real paths.
    $suffix = str_contains($route, '.php') || $sosBasePath !== '.' ? $route : '/#' . $route;
    return $sosEsc($sosBasePath . $suffix);
};
?>
<!doctype html>
<html lang="hu">
<head>
<link id="master-finder-slider-style" rel="stylesheet" href="/css/master-finder-slider.css?v=master-finder-4">
<script async src="/js/master-finder-slider.js?v=master-finder-trades-40-5-complete" data-master-finder-slider data-master-finder-art="{&quot;home&quot;:{&quot;image&quot;:&quot;szakmester-magyarorszag-haz-es-lakas-tiz-gyakori-munka-1536.webp&quot;,&quot;width&quot;:1024,&quot;height&quot;:1024,&quot;small&quot;:&quot;szakmester-magyarorszag-haz-es-lakas-tiz-gyakori-munka-640.webp&quot;},&quot;auto&quot;:{&quot;image&quot;:&quot;szakmester-magyarorszag-autodiagnosztika-szelvedo-karosszeria-1536.webp&quot;,&quot;width&quot;:1024,&quot;height&quot;:476,&quot;small&quot;:&quot;szakmester-magyarorszag-autodiagnosztika-szelvedo-karosszeria-640.webp&quot;},&quot;services&quot;:{&quot;image&quot;:&quot;szakmester-magyarorszag-viragbolt-festekbolt-apolas-1536.webp&quot;,&quot;width&quot;:1021,&quot;height&quot;:582,&quot;small&quot;:&quot;szakmester-magyarorszag-viragbolt-festekbolt-apolas-640.webp&quot;},&quot;trades&quot;:{&quot;home&quot;:[{&quot;key&quot;:&quot;electrician&quot;,&quot;label&quot;:&quot;Villanyszerelő&quot;,&quot;image&quot;:&quot;szakmester-magyarorszag-villanyszerelo-1024.webp&quot;,&quot;small&quot;:&quot;szakmester-magyarorszag-villanyszerelo-320.webp&quot;,&quot;href&quot;:&quot;/szakember-kategoria-mester-kategoriak-mestersegek-leirasai/villanyszerelo-szakemberek&quot;},{&quot;key&quot;:&quot;plumber&quot;,&quot;label&quot;:&quot;Víz-, gáz-, fűtésszerelő&quot;,&quot;image&quot;:&quot;szakmester-magyarorszag-viz-gaz-futesszerelo-1024.webp&quot;,&quot;small&quot;:&quot;szakmester-magyarorszag-viz-gaz-futesszerelo-320.webp&quot;,&quot;href&quot;:&quot;/szakember-kategoria-mester-kategoriak-mestersegek-leirasai/viz-gaz-futes-szerelo-szakemberek&quot;},{&quot;key&quot;:&quot;painter&quot;,&quot;label&quot;:&quot;Festő&quot;,&quot;image&quot;:&quot;szakmester-magyarorszag-festo-mester-kereso-1024.webp&quot;,&quot;small&quot;:&quot;szakmester-magyarorszag-festo-mester-kereso-320.webp&quot;,&quot;href&quot;:&quot;/szakember-kategoria-mester-kategoriak-mestersegek-leirasai/festo-mazolo-tapetazo&quot;},{&quot;key&quot;:&quot;tiler&quot;,&quot;label&quot;:&quot;Burkoló&quot;,&quot;image&quot;:&quot;szakmester-magyarorszag-burkolo-mester-kereso-1024.webp&quot;,&quot;small&quot;:&quot;szakmester-magyarorszag-burkolo-mester-kereso-320.webp&quot;,&quot;href&quot;:&quot;/szakember-kategoria-mester-kategoriak-mestersegek-leirasai/burkolo-es-csempezo&quot;},{&quot;key&quot;:&quot;mason&quot;,&quot;label&quot;:&quot;Kőműves&quot;,&quot;image&quot;:&quot;szakmester-magyarorszag-komuves-1024.webp&quot;,&quot;small&quot;:&quot;szakmester-magyarorszag-komuves-320.webp&quot;,&quot;href&quot;:&quot;/szakember-kategoria-mester-kategoriak-mestersegek-leirasai/komuves&quot;},{&quot;key&quot;:&quot;carpenter&quot;,&quot;label&quot;:&quot;Asztalos&quot;,&quot;image&quot;:&quot;szakmester-magyarorszag-asztalos-1024.webp&quot;,&quot;small&quot;:&quot;szakmester-magyarorszag-asztalos-320.webp&quot;,&quot;href&quot;:&quot;/szakember-kategoria-mester-kategoriak-mestersegek-leirasai/asztalos-beepitett-butor&quot;},{&quot;key&quot;:&quot;air-conditioning&quot;,&quot;label&quot;:&quot;Klímaszerelő&quot;,&quot;image&quot;:&quot;szakmester-magyarorszag-klimaszerelo-1024.webp&quot;,&quot;small&quot;:&quot;szakmester-magyarorszag-klimaszerelo-320.webp&quot;,&quot;href&quot;:&quot;/szakember-kategoria-mester-kategoriak-mestersegek-leirasai/klimaszereles-es-legtechnika&quot;},{&quot;key&quot;:&quot;roofer&quot;,&quot;label&quot;:&quot;Tetőfedő&quot;,&quot;image&quot;:&quot;szakmester-magyarorszag-tetofedo-1024.webp&quot;,&quot;small&quot;:&quot;szakmester-magyarorszag-tetofedo-320.webp&quot;,&quot;href&quot;:&quot;/szakember-kategoria-mester-kategoriak-mestersegek-leirasai/tetofedo&quot;}],&quot;auto&quot;:[{&quot;key&quot;:&quot;auto-mechanic&quot;,&quot;label&quot;:&quot;Autószerelő&quot;,&quot;image&quot;:&quot;szakmester-magyarorszag-autoszerelo-mester-kereso-1024.webp&quot;,&quot;small&quot;:&quot;szakmester-magyarorszag-autoszerelo-mester-kereso-320.webp&quot;,&quot;href&quot;:&quot;/szakember-kategoria-mester-kategoriak-mestersegek-leirasai/autoszerelo&quot;},{&quot;key&quot;:&quot;tyre-technician&quot;,&quot;label&quot;:&quot;Gumiszerelő&quot;,&quot;image&quot;:&quot;szakmester-magyarorszag-gumiszerelo-mester-kereso-1024.webp&quot;,&quot;small&quot;:&quot;szakmester-magyarorszag-gumiszerelo-mester-kereso-320.webp&quot;,&quot;href&quot;:&quot;/szakember-kategoria-mester-kategoriak-mestersegek-leirasai/gumiszerelo&quot;},{&quot;key&quot;:&quot;car-painter&quot;,&quot;label&quot;:&quot;Autófényező&quot;,&quot;image&quot;:&quot;szakmester-magyarorszag-autofenyezo-1024.webp&quot;,&quot;small&quot;:&quot;szakmester-magyarorszag-autofenyezo-320.webp&quot;,&quot;href&quot;:&quot;/szakember-kategoria-mester-kategoriak-mestersegek-leirasai/autofenyezo&quot;},{&quot;key&quot;:&quot;car-polishing&quot;,&quot;label&quot;:&quot;Autópolírozás&quot;,&quot;image&quot;:&quot;szakmester-magyarorszag-autopolirozas-1024.webp&quot;,&quot;small&quot;:&quot;szakmester-magyarorszag-autopolirozas-320.webp&quot;,&quot;href&quot;:&quot;/szakember-kategoria-mester-kategoriak-mestersegek-leirasai/autokozmetika-es-automoso&quot;},{&quot;key&quot;:&quot;exhaust-repair&quot;,&quot;label&quot;:&quot;Kipufogójavítás&quot;,&quot;image&quot;:&quot;szakmester-magyarorszag-kipufogojavitas-1024.webp&quot;,&quot;small&quot;:&quot;szakmester-magyarorszag-kipufogojavitas-320.webp&quot;,&quot;href&quot;:&quot;/szakember-kategoria-mester-kategoriak-mestersegek-leirasai/autoszerelo&quot;},{&quot;key&quot;:&quot;bodywork&quot;,&quot;label&quot;:&quot;Karosszérialakatos&quot;,&quot;image&quot;:&quot;szakmester-magyarorszag-karosszerialakatos-1024.webp&quot;,&quot;small&quot;:&quot;szakmester-magyarorszag-karosszerialakatos-320.webp&quot;,&quot;href&quot;:&quot;/szakember-kategoria-mester-kategoriak-mestersegek-leirasai/karosszerialakatos&quot;},{&quot;key&quot;:&quot;auto-electrician&quot;,&quot;label&quot;:&quot;Autóvillamossági szakember&quot;,&quot;image&quot;:&quot;szakmester-magyarorszag-autovillamossagi-szakember-1024.webp&quot;,&quot;small&quot;:&quot;szakmester-magyarorszag-autovillamossagi-szakember-320.webp&quot;,&quot;href&quot;:&quot;/szakember-kategoria-mester-kategoriak-mestersegek-leirasai/autovillamossagi-szerelo&quot;},{&quot;key&quot;:&quot;windscreen&quot;,&quot;label&quot;:&quot;Autóüveg-javító&quot;,&quot;image&quot;:&quot;szakmester-magyarorszag-autouveg-javito-1024.webp&quot;,&quot;small&quot;:&quot;szakmester-magyarorszag-autouveg-javito-320.webp&quot;,&quot;href&quot;:&quot;/szakember-kategoria-mester-kategoriak-mestersegek-leirasai/autouveg-es-szelvedojavito&quot;}],&quot;services&quot;:[{&quot;key&quot;:&quot;nurse&quot;,&quot;label&quot;:&quot;Ápoló&quot;,&quot;image&quot;:&quot;szakmester-magyarorszag-apolo-1024.webp&quot;,&quot;small&quot;:&quot;szakmester-magyarorszag-apolo-320.webp&quot;,&quot;href&quot;:&quot;/szakember-kategoria-mester-kategoriak-mestersegek-leirasai/gondozo-es-apolo&quot;},{&quot;key&quot;:&quot;accountant&quot;,&quot;label&quot;:&quot;Könyvelő&quot;,&quot;image&quot;:&quot;szakmester-magyarorszag-konyvelo-1024.webp&quot;,&quot;small&quot;:&quot;szakmester-magyarorszag-konyvelo-320.webp&quot;,&quot;href&quot;:&quot;/szakember-kategoria-mester-kategoriak-mestersegek-leirasai/konyvelo-es-adotanacsado&quot;},{&quot;key&quot;:&quot;babysitter&quot;,&quot;label&quot;:&quot;Bébiszitter&quot;,&quot;image&quot;:&quot;szakmester-magyarorszag-bebiszitter-mester-kereso-1024.webp&quot;,&quot;small&quot;:&quot;szakmester-magyarorszag-bebiszitter-mester-kereso-320.webp&quot;,&quot;href&quot;:&quot;/szakember-kategoria-mester-kategoriak-mestersegek-leirasai/babysitter-es-gyermekfelugyelet&quot;},{&quot;key&quot;:&quot;dog-sitter&quot;,&quot;label&quot;:&quot;Kutyaszitter&quot;,&quot;image&quot;:&quot;szakmester-magyarorszag-kutyaszitter-mester-kereso-1024.webp&quot;,&quot;small&quot;:&quot;szakmester-magyarorszag-kutyaszitter-mester-kereso-320.webp&quot;,&quot;href&quot;:&quot;/szakember-kategoria-mester-kategoriak-mestersegek-leirasai/allatsetaltato-es-allatszitter&quot;},{&quot;key&quot;:&quot;paint-shop&quot;,&quot;label&quot;:&quot;Festékbolt&quot;,&quot;image&quot;:&quot;szakmester-magyarorszag-festekbolt-1024.webp&quot;,&quot;small&quot;:&quot;szakmester-magyarorszag-festekbolt-320.webp&quot;,&quot;href&quot;:&quot;/szakember-kategoria-mester-kategoriak-mestersegek-leirasai/kisuzlet-es-kiskereskedelem&quot;},{&quot;key&quot;:&quot;florist&quot;,&quot;label&quot;:&quot;Virágbolt&quot;,&quot;image&quot;:&quot;szakmester-magyarorszag-viragbolt-1024.webp&quot;,&quot;small&quot;:&quot;szakmester-magyarorszag-viragbolt-320.webp&quot;,&quot;href&quot;:&quot;/szakember-kategoria-mester-kategoriak-mestersegek-leirasai/viragkoto-es-viraguzlet&quot;},{&quot;key&quot;:&quot;hairdresser&quot;,&quot;label&quot;:&quot;Fodrász&quot;,&quot;image&quot;:&quot;szakmester-magyarorszag-fodrasz-1024.webp&quot;,&quot;small&quot;:&quot;szakmester-magyarorszag-fodrasz-320.webp&quot;,&quot;href&quot;:&quot;/szakember-kategoria-mester-kategoriak-mestersegek-leirasai/fodrasz-hajvagas-barber-shop&quot;},{&quot;key&quot;:&quot;manicurist&quot;,&quot;label&quot;:&quot;Körmös&quot;,&quot;image&quot;:&quot;szakmester-magyarorszag-kormos-1024.webp&quot;,&quot;small&quot;:&quot;szakmester-magyarorszag-kormos-320.webp&quot;,&quot;href&quot;:&quot;/szakember-kategoria-mester-kategoriak-mestersegek-leirasai/kormos-es-manikuros&quot;}]},&quot;rotationSeconds&quot;:{&quot;trade&quot;:5,&quot;group&quot;:40},&quot;freshAssets&quot;:[&quot;szakmester-magyarorszag-autoszerelo-mester-kereso-1024.webp&quot;,&quot;szakmester-magyarorszag-autoszerelo-mester-kereso-320.webp&quot;,&quot;szakmester-magyarorszag-bebiszitter-mester-kereso-1024.webp&quot;,&quot;szakmester-magyarorszag-bebiszitter-mester-kereso-320.webp&quot;,&quot;szakmester-magyarorszag-burkolo-mester-kereso-1024.webp&quot;,&quot;szakmester-magyarorszag-burkolo-mester-kereso-320.webp&quot;,&quot;szakmester-magyarorszag-festo-mester-kereso-1024.webp&quot;,&quot;szakmester-magyarorszag-festo-mester-kereso-320.webp&quot;,&quot;szakmester-magyarorszag-gumiszerelo-mester-kereso-1024.webp&quot;,&quot;szakmester-magyarorszag-gumiszerelo-mester-kereso-320.webp&quot;,&quot;szakmester-magyarorszag-kutyaszitter-mester-kereso-1024.webp&quot;,&quot;szakmester-magyarorszag-kutyaszitter-mester-kereso-320.webp&quot;]}"></script>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>SOS szakipari segítség – Szakmester.hu</title>
<meta property="og:type" content="website"><meta property="og:locale" content="hu_HU"><meta property="og:site_name" content="Szakmester.hu">
<meta property="og:title" content="SOS szakipari segítség – Szakmester.hu"><meta property="og:description" content="Kézi segítségkérés megosztása és 60 km-es körzeti értesítés a készenlétet vállaló, jóváhagyott szakemberek privát felületére.">
<meta property="og:url" content="https://www.szakmester.hu/sos-mentoszolgalat.php"><meta property="og:image" content="https://www.szakmester.hu/opengraph.jpg">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="SOS szakipari segítség – Szakmester.hu"><meta name="twitter:description" content="Kézi segítségkérés megosztása és 60 km-es körzeti értesítés a készenlétet vállaló, jóváhagyott szakemberek privát felületére."><meta name="twitter:image" content="https://www.szakmester.hu/opengraph.jpg">
<meta name="description" content="Kézi segítségkérés megosztása és 60 km-es körzeti értesítés a készenlétet vállaló, jóváhagyott szakemberek privát felületére.">
<link rel="canonical" href="https://www.szakmester.hu/sos-mentoszolgalat.php">
<link rel="stylesheet" href="<?= $sosEsc($sosBasePath) ?>/css/sos.css?v=public-frame-1360-2">
<link rel="stylesheet" href="<?= $sosEsc($sosBasePath) ?>/css/master-suite-integration.css?v=footer-final">
<script defer src="<?= $sosEsc($sosBasePath) ?>/js/platform-shell-v1.js?v=public-frame-1360-1"></script>
<script defer data-master-new-advertisers src="/js/master-new-advertisers.js?v=b7c24f540718"></script></head>
<body<?= ($_GET['view'] ?? '')==='master' ? ' class="sos-master-embedded"' : '' ?>>
<main
  class="sos-app"
  id="sos-app"
  data-endpoint="<?= $sosEsc($sosEndpoint) ?>"
  data-login="<?= $sosEsc($sosLogin) ?>"
  data-brand="<?= $sosEsc($sosBrandName) ?>"
  lang="hu"
>
  <div class="sos-shell">
    <header class="sos-header">
      <a class="sos-brand" href="<?= $sosEsc($sosBasePath) ?>/" aria-label="<?= $sosEsc($sosBrandName) ?> főoldal">
        <span class="sos-brand-name"><span class="sos-brand-first">SZAK</span><b>MESTER</b><small>.HU</small></span>
      </a>
      <div class="sos-header-note"><span class="sos-header-mark" aria-hidden="true"></span> Sürgős szakipari segítség</div>
      <a class="sos-site-login" href="<?= $sosSiteHref('/belepés') ?>">Belépés</a>
      <details class="sos-register-menu">
        <summary>Regisztráció <span aria-hidden="true">⌄</span></summary>
        <div class="sos-register-options">
          <a href="<?= $sosSiteHref('/regisztracio/mester') ?>"><b>Szakember vagyok</b><small>Hirdetem a szolgáltatásaimat</small></a>
          <a href="<?= $sosSiteHref('/regisztracio/munkas') ?>"><b>Munkát keresek</b><small>Elhelyezkedem vagy állást váltok</small></a>
          <a href="<?= $sosSiteHref('/regisztracio/megrendelo') ?>"><b>Munkát adok fel</b><small>Hirdetést teszek a munkabörze oldalra</small></a>
        </div>
      </details>
      <a class="sos-master-login" href="<?= $sosEsc($sosLogin) ?>">Mester belépés <span aria-hidden="true">↗</span></a>
    </header>
    <nav class="sos-site-navigation" aria-label="Fő navigáció">
      <a href="<?= $sosSiteHref('/') ?>">Főoldal</a>
      <a href="<?= $sosSiteHref('/szakmesterek_mesterek_szakemberek_szakik_jomesterek_joszakember_ugyes-mester') ?>">Szakmester kereső</a>
      <a href="<?= $sosSiteHref('/munkaborze-hirdetesek_mestereknek_munkafeladatok_csinald_meg_javitasok') ?>">Munkabörze</a>
      <a href="<?= $sosSiteHref('/munkat-keresok') ?>">Munkát keresők</a>
      <a href="<?= $sosSiteHref('/tippek-trukkok') ?>">Tippek és trükkök</a>
      <a href="<?= $sosSiteHref('/kontakt') ?>">Kontakt</a>
      <a href="<?= $sosSiteHref('/mesterek-hirdetesei') ?>">Mesterek hirdetései</a>
      <a href="<?= $sosSiteHref('/webshop') ?>">Webshop</a>
      <a class="sos-site-navigation-current" href="<?= $sosSiteHref('/sos-mentoszolgalat.php') ?>" aria-current="page">SOS 0–24</a>
    </nav>
    <details class="sos-mobile-navigation">
      <summary aria-controls="sos-mobile-menu">Menü <span aria-hidden="true">+</span></summary>
      <nav id="sos-mobile-menu" aria-label="Mobil fő navigáció">
        <a href="<?= $sosSiteHref('/') ?>">Főoldal</a>
        <a href="<?= $sosSiteHref('/szakmesterek_mesterek_szakemberek_szakik_jomesterek_joszakember_ugyes-mester') ?>">Szakmester kereső</a>
        <a href="<?= $sosSiteHref('/munkaborze-hirdetesek_mestereknek_munkafeladatok_csinald_meg_javitasok') ?>">Munkabörze</a>
        <a href="<?= $sosSiteHref('/munkat-keresok') ?>">Munkát keresők</a>
        <a href="<?= $sosSiteHref('/tippek-trukkok') ?>">Tippek és trükkök</a>
        <a href="<?= $sosSiteHref('/kontakt') ?>">Kontakt</a>
        <a href="<?= $sosSiteHref('/mesterek-hirdetesei') ?>">Mesterek hirdetései</a>
        <a href="<?= $sosSiteHref('/webshop') ?>">Webshop</a>
        <a href="<?= $sosSiteHref('/sos-mentoszolgalat.php') ?>" aria-current="page">SOS 0–24</a>
        <a href="<?= $sosSiteHref('/belepés') ?>">Belépés</a>
        <a href="<?= $sosSiteHref('/regisztracio/mester') ?>">Szakember vagyok · regisztráció</a>
        <a href="<?= $sosSiteHref('/regisztracio/munkas') ?>">Munkát keresek · regisztráció</a>
        <a href="<?= $sosSiteHref('/regisztracio/megrendelo') ?>">Munkát adok fel · regisztráció</a>
        <a href="#sos-master-area">Mester belépés</a>
      </nav>
    </details>

    <section class="sos-hero" aria-labelledby="sos-title">
      <div class="sos-hero-copy">
        <p class="sos-eyebrow"><span class="sos-eyebrow-line"></span> Ha most nem várhat</p>
        <h1 id="sos-title">A baj helye.<br><em>A következő lépés.</em></h1>
        <p class="sos-intro">Írd le röviden, mi történt. Kérhetsz segítséget közvetlen megosztással, vagy elküldheted a bejelentést a közelben készenlétet vállaló mesterek belső felületére.</p>
        <div class="sos-hero-foot">
          <span class="sos-index">01 <i></i> 03</span>
          <span class="sos-hero-foot-text">Helyszín · hiba · kapcsolat</span>
        </div>
      </div>
      <aside class="sos-safety" aria-label="Vészhelyzeti tájékoztató">
        <div class="sos-safety-top"><span class="sos-safety-symbol" aria-hidden="true">!</span><span>Fontos biztonsági tudnivaló</span></div>
        <p>Életveszély, tűz, sérülés, gázszivárgás vagy közvetlen áramütésveszély esetén ne ezt az oldalt használd.</p>
        <div class="sos-safety-bottom"><strong>Hívd a 112-t</strong><span>Ez a segélyhívó nem szakember-kereső.</span></div>
      </aside>
    </section>

    <figure class="sos-illustration sos-story-strip" aria-label="Az SOS történetének három jelenete egy képsávban">
      <img src="<?= $sosEsc($sosBasePath) ?>/assets/images/szakmester-magyarorszag-sos-harom-jelenet-csapjavitas.webp"
           srcset="<?= $sosEsc($sosBasePath) ?>/assets/images/szakmester-magyarorszag-sos-harom-jelenet-csapjavitas-small.webp 832w, <?= $sosEsc($sosBasePath) ?>/assets/images/szakmester-magyarorszag-sos-harom-jelenet-csapjavitas.webp 1664w"
           sizes="(max-width: 1440px) calc(100vw - 32px), 1360px" width="1664" height="640" decoding="async"
           alt="Három összefüggő jelenet: a vízvezeték-szerelő telefonon egyeztet, a házaspár segítséget kér a folyó csap miatt, majd a sikeres javítás után a férj tapsol és a feleség kezet fog a mesterrel. Az utolsó jeleneten a megjavított csap elzárt és száraz.">
      <figcaption>Illusztráció · Az első két jelenet a segítségkérést és a javítás előtti helyzetet mutatja. A közvetlen megosztás címzettjét te választod ki; automatikus telefonhívás vagy garantált kiszállás nincs. A harmadik, javítás utáni jeleneten a megjavított csap elzárt és száraz. A képek nem garantálnak telefonhívást vagy kiszállást.</figcaption>
    </figure>

    <div class="sos-mode-legend" aria-label="A három lehetőség különbsége">
      <div class="sos-legend-item"><span class="sos-legend-number">A</span><span><b>Bejelentés</b><small>Belső mester inbox</small></span></div>
      <div class="sos-legend-divider" aria-hidden="true"></div>
      <div class="sos-legend-item"><span class="sos-legend-number sos-legend-number-outline">B</span><span><b>Megosztás</b><small>Te választod ki a címzettet</small></span></div>
      <div class="sos-legend-divider" aria-hidden="true"></div>
      <div class="sos-legend-item"><span class="sos-legend-number sos-legend-number-outline">C</span><span><b>Mester készenlét</b><small>Opcionális, 12 órás bekapcsolás</small></span></div>
    </div>

    <div class="sos-main-grid">
      <section class="sos-panel sos-request-panel" aria-labelledby="sos-form-title">
        <div class="sos-panel-heading">
          <div><p class="sos-kicker">01 / Segítségkérés</p><h2 id="sos-form-title">Mi történt?</h2></div>
          <span class="sos-private-tag"><span aria-hidden="true"></span> Biztonságos adatkezelés</span>
        </div>
        <p class="sos-panel-lead">A bejelentést a rendszer a megfelelő aktív mester inboxába továbbítja. Telefonhívást, SMS-t vagy e-mailt nem indít.</p>

        <form id="sos-request-form" novalidate>
          <div class="sos-field">
            <label for="sos-category">Hiba típusa <span class="sos-required">Kötelező</span></label>
            <select id="sos-category" name="category" required>
              <option value="">Válassz kategóriát</option>
              <?php foreach ($sosCategoryList as $sosKey => $sosCategory): ?>
                <?php $sosTitle = is_array($sosCategory) ? ($sosCategory['title'] ?? $sosKey) : $sosCategory; ?>
                <option value="<?= $sosEsc($sosKey) ?>"><?= $sosEsc($sosTitle) ?></option>
              <?php endforeach; ?>
            </select>
          </div>

          <div class="sos-field-row">
            <div class="sos-field"><label for="sos-province">Megye</label><input id="sos-province" name="province" type="text" maxlength="100" autocomplete="address-level1" placeholder="Például: Pest"></div>
            <div class="sos-field"><label for="sos-city">Település <span class="sos-required">Kötelező</span></label><input id="sos-city" name="city" type="text" maxlength="120" autocomplete="address-level2" required placeholder="Például: Vác"></div>
          </div>

          <div class="sos-field">
            <label for="sos-description">Rövid leírás <span class="sos-required">Kötelező</span></label>
            <textarea id="sos-description" name="description" rows="3" maxlength="1800" required placeholder="Mi hibásodott meg, és mi a legsürgetőbb teendő?"></textarea>
            <div class="sos-field-hint"><span>Ne írj be bankkártyaadatot vagy más érzékeny információt.</span><span id="sos-description-count">0 / 1800</span></div>
          </div>

          <div class="sos-location-box">
            <div class="sos-location-title"><span class="sos-location-pin" aria-hidden="true"></span><div><b>Pontos hely a távolsághoz</b><small>A település neve önmagában nem elég a mester távolságának kiszámításához.</small></div></div>
            <button class="sos-button sos-button-location" id="sos-locate" type="button"><span aria-hidden="true">⌖</span> Helyzetem meghatározása</button>
            <div class="sos-coordinate-fields">
              <div class="sos-field"><label for="sos-lat">Szélesség</label><input id="sos-lat" name="lat" type="number" step="any" min="-90" max="90" inputmode="decimal" placeholder="Például: 47.4979"></div>
              <div class="sos-field"><label for="sos-lng">Hosszúság</label><input id="sos-lng" name="lng" type="number" step="any" min="-180" max="180" inputmode="decimal" placeholder="Például: 19.0402"></div>
            </div>
            <p class="sos-location-status" id="sos-location-status" aria-live="polite">A helyzetmeghatározás csak a gomb megnyomásakor indul. Engedély nélkül a koordináták kézzel is megadhatók.</p>
          </div>

          <div class="sos-field-row sos-contact-row">
            <div class="sos-field"><label for="sos-contact-name">Neved</label><input id="sos-contact-name" name="contactName" type="text" maxlength="120" autocomplete="name" placeholder="Kapcsolattartó neve"></div>
            <div class="sos-field"><label for="sos-contact-phone">Telefonszámod</label><input id="sos-contact-phone" name="contactPhone" type="tel" maxlength="40" autocomplete="tel" placeholder="+36 ..."></div>
          </div>
          <label class="sos-consent"><input id="sos-consent" name="consent" type="checkbox" required><span>Hozzájárulok, hogy a megadott elérhetőségemet és a bejelentés részleteit a megfelelő mesterek megkapják a segítségkéréshez.</span></label>

          <div class="sos-form-error" id="sos-form-error" role="alert" hidden></div>
          <button class="sos-button sos-button-primary" id="sos-dispatch" type="submit"><span class="sos-button-label">Bejelentés küldése mestereknek</span><span class="sos-button-arrow" aria-hidden="true">→</span></button>
          <p class="sos-button-note">Csak a rendszerben egyező, aktív készenléti beállítással rendelkező mesterek kapnak belső értesítést.</p>
          <div class="sos-result" id="sos-dispatch-result" role="status" aria-live="polite" hidden></div>
        </form>
      </section>

      <aside class="sos-side-column">
        <section class="sos-panel sos-share-panel" aria-labelledby="sos-share-title">
          <div class="sos-panel-heading sos-panel-heading-compact"><div><p class="sos-kicker">02 / Közvetlen megosztás</p><h2 id="sos-share-title">Te választod a címzettet</h2></div></div>
          <p class="sos-panel-lead">A gombok csak előre kitöltött üzenetet nyitnak meg. Címzettet te választasz, a küldést pedig az alkalmazásban erősíted meg.</p>
          <div class="sos-share-actions">
            <button class="sos-button sos-button-share" type="button" data-share="whatsapp"><span class="sos-share-mark">W</span> WhatsApp üzenet összeállítása <span aria-hidden="true">↗</span></button>
            <button class="sos-button sos-button-share" type="button" data-share="viber"><span class="sos-share-mark sos-viber-mark">V</span> Viber üzenet összeállítása <span aria-hidden="true">↗</span></button>
            <button class="sos-button sos-button-native" id="sos-native-share" type="button" hidden>Megosztás más alkalmazással <span aria-hidden="true">↗</span></button>
          </div>
          <div class="sos-share-status" id="sos-share-status" aria-live="polite"></div>
          <div class="sos-divider-label"><span></span><small>Nem szükséges koordináta</small><span></span></div>
          <p class="sos-share-foot">A megosztott szöveg a beírt adatokat tartalmazza, és csak akkor jut el bárkihez, ha te elküldöd.</p>
        </section>

        <section class="sos-panel sos-inbox-panel" id="sos-master-area" aria-labelledby="sos-master-title">
          <div class="sos-master-topline"><p class="sos-kicker">03 / Mesterek felülete</p><span class="sos-inbox-status" id="sos-master-status"><i></i> Kapcsolódás…</span></div>
          <h2 id="sos-master-title">Készenlét és bejövő jelzések</h2>
          <p class="sos-panel-lead">A készenlét bekapcsolása hozzájárulásos, legfeljebb 12 órára szól. Bejövő bejelentések csak belső inboxban jelennek meg.</p>

          <div id="sos-master-guest" class="sos-master-guest" hidden>
            <p>Jelentkezz be a meglévő mesterfiókoddal az inbox megtekintéséhez. A belépés önmagában nem jelent jóváhagyott vagy aktív profilt.</p>
            <form id="sos-login-form" class="sos-field">
              <label for="sos-login-email">Mesterfiók e-mail-címe</label>
              <input id="sos-login-email" type="email" autocomplete="username" required>
              <label for="sos-login-password">Jelszó</label>
              <input id="sos-login-password" type="password" autocomplete="current-password" required>
              <button class="sos-button sos-button-login" type="submit">Belépés a meglévő fiókba</button>
              <p id="sos-login-error" role="alert" hidden></p>
            </form>
          </div>

          <div id="sos-master-auth" hidden>
            <div class="sos-master-welcome"><span class="sos-master-avatar" id="sos-master-avatar">M</span><span><small>Bejelentkezve</small><b id="sos-master-name">Mesterfiók</b></span><button type="button" id="sos-logout">Kilépés</button></div>
            <div class="sos-standby-block">
              <div class="sos-standby-label"><div><b>Készenléti fogadás</b><small id="sos-standby-expiry">Jelenleg kikapcsolva</small></div><label class="sos-switch"><input id="sos-standby-toggle" type="checkbox" disabled><span aria-hidden="true"></span><span class="sos-sr-only">Készenléti fogadás be- vagy kikapcsolása</span></label></div>
              <p class="sos-approval-note" id="sos-approval-note" hidden>Ehhez jóváhagyott, aktív és összekapcsolt mesterprofil szükséges. A fiók belépése ezt önmagában nem igazolja.</p>
              <div class="sos-standby-categories" id="sos-standby-categories">
                <p class="sos-field-label">Vállalt kategóriák</p>
                <?php foreach ($sosCategoryList as $sosKey => $sosCategory): ?>
                  <?php $sosTitle = is_array($sosCategory) ? ($sosCategory['title'] ?? $sosKey) : $sosCategory; ?>
                  <label class="sos-category-option"><input type="checkbox" name="standbyCategory" value="<?= $sosEsc($sosKey) ?>"><span><?= $sosEsc($sosTitle) ?></span></label>
                <?php endforeach; ?>
              </div>
              <div class="sos-coordinate-fields sos-master-coordinates">
                <div class="sos-field"><label for="sos-master-lat">Szélesség</label><input id="sos-master-lat" type="number" step="any" min="-90" max="90" inputmode="decimal" placeholder="Koordináta"></div>
                <div class="sos-field"><label for="sos-master-lng">Hosszúság</label><input id="sos-master-lng" type="number" step="any" min="-180" max="180" inputmode="decimal" placeholder="Koordináta"></div>
              </div>
              <button class="sos-button sos-button-standby" id="sos-save-standby" type="button" disabled>Készenléti beállítás mentése <span aria-hidden="true">→</span></button>
              <div class="sos-master-error" id="sos-master-error" role="alert" hidden></div>
            </div>

            <div class="sos-inbox-heading"><div><b>Bejövő bejelentések</b><small id="sos-inbox-updated">Frissítés betöltése…</small></div><button class="sos-refresh-button" id="sos-inbox-refresh" type="button" aria-label="Bejövő bejelentések frissítése">Frissítés</button></div>
            <div class="sos-notification-optin" id="sos-notification-optin" hidden><span>Új inbox jelzésekről értesítés az oldalon</span><button id="sos-notification-enable" type="button">Engedélyezés</button></div>
            <div class="sos-inbox-list" id="sos-inbox-list" aria-live="polite"><div class="sos-inbox-skeleton"><span></span><span></span><span></span></div></div>
          </div>
          <div class="sos-context-error" id="sos-context-error" role="status" hidden>
            <p>A fiókadatokat most nem sikerült betölteni.</p><button type="button" id="sos-context-retry">Újrapróbálás</button>
          </div>
        </section>
      </aside>
    </div>

    <?php require __DIR__.'/master-suite-footer-view.php'; ?>
    <footer class="sos-footer">
      <div class="sos-footer-grid">
        <div class="sos-footer-about">
          <a class="sos-footer-brand" href="<?= $sosSiteHref('/') ?>" aria-label="Szakmester.hu főoldal"><span class="sos-brand-name"><span class="sos-brand-first">SZAK</span><b>MESTER</b><small>.HU</small></span></a>
          <p>Magyarország szakemberkeresője. Találja meg a megfelelő mestert, vagy jelentkezzen kivitelezőnek!</p>
          <p class="sos-footer-sos-tagline">Helyi szakipari segítségkérés, egyértelműen.</p>
        </div>
        <div class="sos-footer-column">
          <h2>Navigáció</h2>
          <a href="<?= $sosSiteHref('/') ?>">Főoldal</a>
          <a href="<?= $sosSiteHref('/szakmesterek_mesterek_szakemberek_szakik_jomesterek_joszakember_ugyes-mester') ?>">Szakmester kereső</a>
          <a href="<?= $sosSiteHref('/munkaborze-hirdetesek_mestereknek_munkafeladatok_csinald_meg_javitasok') ?>">Munkabörze</a>
          <a href="<?= $sosSiteHref('/munkat-keresok') ?>">Munkát keresők</a>
          <a href="<?= $sosSiteHref('/tippek-trukkok') ?>">Tippek és trükkök</a>
          <a href="<?= $sosSiteHref('/szakember-kategoria-mester-kategoriak-mestersegek-leirasai') ?>">Mesterségek leírása</a>
          <a href="<?= $sosSiteHref('/hirdetes-feladasa') ?>">Hirdetés feladása</a>
          <a href="<?= $sosSiteHref('/mesterek-hirdetesei') ?>">Mesterek hirdetései</a>
          <a href="<?= $sosSiteHref('/webshop') ?>">Webshop</a>
          <a href="<?= $sosSiteHref('/kontakt') ?>">Kontakt</a>
          <a href="<?= $sosSiteHref('/master/dashboard.php') ?>">Mesteri felület</a>
        </div>
        <div class="sos-footer-column">
          <h2>Jogi információk</h2>
          <a href="<?= $sosSiteHref('/aszf') ?>">ÁSZF</a>
          <a href="<?= $sosSiteHref('/adatvedelem') ?>">Adatvédelem (GDPR)</a>
          <a href="<?= $sosSiteHref('/cookie-kezeles') ?>">Cookie kezelés</a>
          <a href="<?= $sosSiteHref('/arjegyzek') ?>">Árjegyzék</a>
          <a href="<?= $sosSiteHref('/impresszum') ?>">Impresszum</a>
          <a href="<?= $sosSiteHref('/rolunk') ?>">Rólunk</a>
          <a href="<?= $sosSiteHref('/szabalyzat') ?>">Szabályzat</a>
        </div>
        <div class="sos-footer-column sos-footer-contact">
          <h2>Elérhetőség</h2>
          <a href="<?= $sosSiteHref('/kontakt') ?>">Kapcsolatfelvétel a Szakmester.hu-val</a>
        </div>
      </div>
      <div class="sos-footer-bottom">
        <span>© <?= date('Y') ?> SZAKMESTER.HU — Minden jog fenntartva.</span>
        <span>Megbízható Magyar Szolgáltatói Platform</span>
        <span class="sos-footer-domain"><?= $sosEsc($sosContext['domain'] ?? 'szakmester.hu') ?></span>
      </div>
    </footer>
  </div>
</main>
<script src="<?= $sosEsc($sosBasePath) ?>/js/sos.js?v=sos-20261009" defer></script>
</body>
</html>
