<?php
/** Shared authenticated owner overview fragment for native admin and Nexus. */
$ownerOverviewEndpoint = isset($ownerOverviewEndpoint) ? (string) $ownerOverviewEndpoint : '';
$ownerOverviewCsrf = isset($ownerOverviewCsrf) ? (string) $ownerOverviewCsrf : '';
$ownerOverviewCountries = isset($ownerOverviewCountries) && is_array($ownerOverviewCountries) ? $ownerOverviewCountries : [];
$ownerOverviewCountry = isset($_GET['country']) ? strtolower((string) $_GET['country']) : '';
$safe = static fn($value) => htmlspecialchars((string) $value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
?>
<link rel="stylesheet" href="../services/adriagroup/overview-ui/panel.css?v=owner-overview-1">
<p><a href="adriagroup-nexus.php?view=insurance">Biztosítás – fogadó e-mail-cím beállítása (szakmester.hu)</a></p>
<section class="owner-overview" id="owner-overview"
  data-endpoint="<?= $safe($ownerOverviewEndpoint) ?>"
  data-csrf="<?= $safe($ownerOverviewCsrf) ?>"
  data-countries="<?= $safe(json_encode(array_values($ownerOverviewCountries), JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES)) ?>"
  data-initial-country="<?= $safe($ownerOverviewCountry) ?>"
  aria-labelledby="owner-overview-title">
  <header class="oo-heading">
    <div><span class="oo-kicker">NEXUS / PIACFELÜGYELET</span><h1 id="owner-overview-title">Tulajdonosi áttekintés</h1>
      <p>Országonkénti regisztrációk, jóváhagyások és ténylegesen elérhető forgalmi adatok.</p></div>
    <div class="oo-controls"><label for="oo-country">Piac</label><select id="oo-country" aria-label="Ország kiválasztása"></select>
      <label for="oo-days">Időszak</label><select id="oo-days"><option value="30">30 nap</option><option value="7">7 nap</option><option value="1">Ma</option></select>
      <button type="button" class="oo-button oo-button-dark" data-refresh>Frissítés</button></div>
  </header>
  <div class="oo-message" role="status" aria-live="polite" hidden></div>
  <div class="oo-loading" aria-live="polite"><span></span><span></span><span></span><span class="oo-sr">Áttekintés betöltése</span></div>
  <div class="oo-content" hidden>
    <section class="oo-country-overview" aria-labelledby="oo-countries-heading">
      <div class="oo-section-head"><div><span class="oo-kicker">ORSZÁGONKÉNTI KONTROLL</span><h2 id="oo-countries-heading">Minden beállított piac</h2></div>
        <p class="oo-country-caption">A munkamenet nem igazolja az egyedi személyek számát.</p></div>
      <div class="oo-table-scroll"><table class="oo-country-table"><thead><tr>
        <th>Ország</th><th>Mesterek</th><th>Munkavállalók</th><th>Ügyfelek</th><th>E-mail nincs igazolva</th><th>Függőben</th><th>Oldalmegtekintések</th><th>Munkamenetek</th><th>Forrásállapot</th>
      </tr></thead><tbody data-country-results></tbody></table></div>
    </section>
    <section class="oo-totals" aria-label="Országos összesítések">
      <article class="oo-total oo-total-featured"><span>Mesterek</span><strong data-total="master">—</strong></article>
      <article class="oo-total"><span>Munkavállalók</span><strong data-total="worker">—</strong></article>
      <article class="oo-total"><span>Ügyfelek</span><strong data-total="customer">—</strong></article>
      <article class="oo-total"><span>E-mail nincs igazolva</span><strong data-total="unverified">—</strong></article>
      <article class="oo-total"><span>Függőben</span><strong data-total="pending">—</strong></article>
    </section>
    <section class="oo-traffic" aria-labelledby="oo-traffic-heading">
      <div class="oo-section-head"><div><span class="oo-kicker">MÉRÉSI ÁLLAPOT</span><h2 id="oo-traffic-heading">Forgalom és lefedettség</h2></div><span class="oo-status" data-analytics-status>Állapot: ismeretlen</span></div>
      <p class="oo-traffic-caveat">A munkamenetek mérési egységek, nem igazoltan különálló emberek.</p>
      <div class="oo-traffic-top">
        <article class="oo-traffic-number"><span>Oldalmegtekintések · kiválasztott időszak</span><strong data-metric="pageViews">—</strong><small data-period="today">Ma: ismeretlen</small><small data-period="7d">7 nap: ismeretlen</small><small data-period="30d">30 nap: ismeretlen</small></article>
        <article class="oo-traffic-number"><span>Munkamenetek · kiválasztott időszak</span><strong data-metric="sessions">—</strong><small>Az időszakot a fenti szűrő állítja.</small></article>
        <article class="oo-coverage"><h3>Lefedettség</h3><dl data-coverage><div><dt>Adatforrás</dt><dd>Ismeretlen</dd></div></dl></article>
      </div>
      <div class="oo-breakdowns" data-breakdowns></div>
      <section class="oo-daily"><h3>Napi alakulás</h3><div class="oo-table-scroll"><table><thead><tr><th>Dátum</th><th>Oldalmegtekintések</th><th>Munkamenetek</th></tr></thead><tbody data-daily></tbody></table></div></section>
    </section>
    <section class="oo-registrations" aria-labelledby="oo-reg-heading">
      <div class="oo-section-head oo-reg-head"><div><span class="oo-kicker">REGISZTRÁCIÓK</span><h2 id="oo-reg-heading">Jóváhagyási sor</h2></div>
        <div class="oo-tools"><label class="oo-search-label" for="oo-search">Keresés</label><input id="oo-search" type="search" placeholder="Név, e-mail, azonosító…" autocomplete="off">
          <button type="button" class="oo-button oo-button-light" data-export>CSV export · látható sorok</button></div></div>
      <p class="oo-result-count" data-result-count></p>
      <div class="oo-table-scroll oo-registration-scroll"><table class="oo-registration-table">
        <thead><tr><th>Ország</th><th>Szerepkör</th><th>Név</th><th>E-mail</th><th>E-mail igazolva</th><th>Létrehozva</th><th>Állapot</th><th>Alkalmazás ID</th><th>Fiók ID</th><th>Eredet</th><th>Művelet</th></tr></thead>
        <tbody data-registrations></tbody>
      </table></div>
      <div class="oo-empty" data-empty hidden><strong>Nincs találat.</strong><span>Módosítsd a keresést, vagy töröld a keresőmezőt.</span></div>
    </section>
  </div>
  <dialog class="oo-dialog" data-dialog aria-labelledby="oo-dialog-title">
    <form method="dialog" class="oo-dialog-close"><button value="cancel" aria-label="Bezárás">×</button></form>
    <span class="oo-kicker">ELSZÁMOLTATHATÓ MŰVELET</span><h2 id="oo-dialog-title">Regisztráció kezelése</h2>
    <p data-dialog-person></p><form data-action-form>
      <div data-form-fields></div>
      <label class="oo-confirm"><input type="checkbox" name="confirm" required><span>Megerősítem a fenti, elkülönített műveletet.</span></label>
      <div class="oo-dialog-actions"><button type="button" class="oo-button oo-button-light" data-dialog-cancel>Mégse</button><button type="submit" class="oo-button oo-button-dark">Művelet rögzítése</button></div>
      <p class="oo-form-error" data-form-error role="alert" hidden></p>
    </form>
  </dialog>
</section>
<script src="../services/adriagroup/overview-ui/panel.js?v=owner-overview-1" defer></script>
