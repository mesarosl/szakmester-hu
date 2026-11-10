<?php
declare(strict_types=1);
/* Included by the authenticated megrendelo route after server-side authorization. */
if (!isset($employer) || !is_array($employer) || !isset($huEsc) || !is_callable($huEsc)) {
    http_response_code(403);
    exit;
}
$employerId = isset($employer['id']) && is_scalar($employer['id']) ? (string)$employer['id'] : '';
$employerEmail = isset($employer['email']) && is_scalar($employer['email']) ? (string)$employer['email'] : '';
$huBrand = isset($context['brand']) && is_string($context['brand']) ? $context['brand'] : 'Szakmester.hu';
$huHome = isset($home) && is_string($home) ? $home : '/';
// Keep the enclosing registration route's strict CSP and private response headers.
?><!doctype html>
<html lang="hu">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex,nofollow">
  <title>Megrendelői fiók · <?= $huEsc($huBrand) ?></title>
  <link rel="stylesheet" href="/css/common-registration-hu.css?v=package-access-20261110-1">
  <link rel="stylesheet" href="/css/platform-shell-v1.css?v=public-frame-1360-1">
  <link rel="stylesheet" href="/css/registration-site-header.css?v=1">
  <link rel="stylesheet" href="/css/employer-account-hu.css?v=1">
  <script defer src="/js/market-site-shell.js?v=sos-shared-20261102"></script>
  <script defer src="/js/employer-account-hu.js?v=1"></script>
</head>
<body data-role="megrendelo" data-employer-id="<?= $huEsc($employerId) ?>" data-employer-email="<?= $huEsc($employerEmail) ?>">
  <div class="registration-site-header"><?php
    $registrationHeader = file_get_contents(__DIR__.'/php/templates/market-site-header.html');
    if (!is_string($registrationHeader)) throw new RuntimeException('A közös fejléc nem olvasható.');
    $registrationHeader = preg_replace('~<a\b[^>]*href="/(?:\#/)?szakember-kategoria-mester-kategoriak-mestersegek-leirasai/?\"[^>]*>Kategóriák</a>~u', '', $registrationHeader);
    $registrationHeader = preg_replace('~<a\b([^>]*?)href="[^"]*"([^>]*?)>Munkát keresők</a>~u', '<a $1href="/#/allasborze-allashirdetesek-allas-kereses"$2>Állásbörze</a>', $registrationHeader);
    $registrationHeader = str_replace('Mesterek hirdetései', 'Szakember hirdetések', $registrationHeader);
    echo preg_replace('/\sstyle="[^"]*"/u', '', $registrationHeader);
  ?></div>
  <main class="page-shell employer-dashboard">
    <section class="employer-intro" aria-labelledby="employer-title">
      <p class="eyebrow">Személyes fiók · megrendelő</p>
      <h1 id="employer-title">Munkái egy helyen.</h1>
      <p class="employer-intro-copy">Kövesse a feladott munkáit, hosszabbítsa meg a szakembereknek szóló időszakot, és kezelje saját álláshirdetéseit.</p>
    </section>

    <div id="employer-account-message" class="notice" role="status" aria-live="polite"></div>
    <section class="panel account-panel employer-account-panel" aria-label="Megrendelői fiók">
      <div class="success-banner">
        <span class="success-mark" aria-hidden="true">✓</span>
        <div><p class="eyebrow">Személyes fiók</p><h2>Üdvözöljük.</h2><p id="employer-account-email"></p></div>
      </div>
      <div class="account-top">
        <div><p class="eyebrow">Saját tevékenység</p><h2>Fiókkezelés</h2></div>
        <button id="employer-logout" class="button button-secondary" type="button">Kilépés</button>
      </div>

      <nav id="employer-tabs" class="account-tabs" role="tablist" aria-label="Fiók fülek" aria-orientation="horizontal">
        <button id="employer-tab-work" class="account-tab" type="button" role="tab" aria-controls="employer-panel-work" aria-selected="true" tabindex="0">Munkáim</button>
        <button id="employer-tab-offers" class="account-tab" type="button" role="tab" aria-controls="employer-panel-offers" aria-selected="false" tabindex="-1">Álláshirdetéseim</button>
      </nav>

      <section id="employer-panel-work" class="account-tab-panel" role="tabpanel" aria-labelledby="employer-tab-work" tabindex="0">
        <p class="employer-panel-intro">A munkák a megrendelő általi lezárásig aktívak maradnak. A szakembereknek szóló időszak hosszabbítása nem módosítja a hirdetés élettartamát; ezalatt a teljes részletek csak szakemberek számára láthatók, az előnézet továbbra is megjelenhet.</p>
        <div class="employer-section-bar">
          <h3>Saját munkák</h3>
          <span id="employer-job-count" class="employer-count"></span>
        </div>
        <p id="employer-jobs-status" class="employer-list-status" role="status" aria-live="polite">Munkái betöltése…</p>
        <div id="employer-jobs-list" class="employer-list" aria-live="polite"></div>
        <p><a class="employer-create-link" href="/munka-feladas.php">Új munka feladása</a></p>
      </section>

      <section id="employer-panel-offers" class="account-tab-panel" role="tabpanel" aria-labelledby="employer-tab-offers" tabindex="0" hidden>
        <p class="employer-panel-intro">Itt a saját munkavállalói álláshirdetéseit kezelheti. A hirdetés ellenőrzés után jelenik meg a Munkabörzében.</p>
        <div class="employer-section-bar">
          <h3>Saját álláshirdetések</h3>
          <button id="employer-refresh-offers" class="button button-secondary" type="button">Lista frissítése</button>
        </div>
        <p id="employer-offers-status" class="employer-list-status" role="status" aria-live="polite">Álláshirdetései betöltése…</p>
        <div id="employer-offers-list" class="employer-list"></div>

        <section class="employer-form-wrap" aria-labelledby="employer-offer-form-title">
          <h3 id="employer-offer-form-title">Új álláshirdetés</h3>
          <p>A megadott elérhetőségek a hirdetéshez tartoznak. Beküldés után a hirdetés ellenőrzésre vár; a lista a beküldés eredményét mutatja.</p>
          <p id="employer-catalog-note" class="employer-catalog-note" role="status" aria-live="polite" hidden></p>
          <form id="employer-offer-form" class="employer-form-grid">
            <label class="field field-wide">A pozíció megnevezése
              <input name="title" type="text" minlength="5" maxlength="120" required>
            </label>
            <label class="field field-wide">Cég neve
              <input name="company" type="text" minlength="2" maxlength="120" required>
            </label>
            <label class="field field-wide">A munka leírása
              <textarea name="description" minlength="40" maxlength="5000" required></textarea>
            </label>
            <label class="field">Megye
              <select name="county" required disabled><option value="">Megyék betöltése…</option></select>
            </label>
            <label class="field">Település
              <input name="city" type="text" maxlength="100" required>
            </label>
            <label class="field">Kategória
              <select name="category" required disabled><option value="">Kategóriák betöltése…</option></select>
            </label>
            <label class="field">Alkategória <span>(nem kötelező)</span>
              <select name="subcategory" disabled><option value="">Nincs megadva</option></select>
            </label>
            <label class="field">Munkaidő
              <select name="workType" required>
                <option value="full">Teljes munkaidő</option>
                <option value="part">Részmunkaidő</option>
                <option value="occasional">Eseti munka</option>
              </select>
            </label>
            <label class="field">Betölthető pozíciók száma
              <input name="positions" type="number" min="1" max="1000" step="1" value="1" required>
            </label>
            <label class="field">Telefonszám
              <input name="phone" type="tel" maxlength="40" autocomplete="tel">
              <small>Telefon vagy e-mail megadása kötelező.</small>
            </label>
            <label class="field">E-mail-cím
              <input name="email" type="email" maxlength="200" autocomplete="email">
            </label>
            <label class="field">Hirdetés lejárata
              <input name="expiresAt" type="date" required>
              <small>Legfeljebb 90 napon belüli dátum választható.</small>
            </label>
            <label class="employer-consent">
              <input name="consent" type="checkbox" required>
              <span>Hozzájárulok az álláshirdetés közzétételéhez, és kijelentem, hogy a megadott adatok a hirdetésben megjelenhetnek.</span>
            </label>
            <div class="employer-form-actions">
              <button id="employer-offer-submit" class="button button-primary" type="submit" disabled>Küldés ellenőrzésre</button>
              <p id="employer-offer-message" class="employer-form-message" role="status" aria-live="polite"></p>
            </div>
          </form>
        </section>
      </section>
    </section>
  </main>
  <footer class="site-footer"><a class="footer-brand" href="<?= $huEsc($huHome) ?>"><?= $huEsc($huBrand) ?></a><a href="/adatvedelem">Adatvédelem</a><span>Megrendelői fiók · munkák és álláshirdetések</span></footer>
</body>
</html>
