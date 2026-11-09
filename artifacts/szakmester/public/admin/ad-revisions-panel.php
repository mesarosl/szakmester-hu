<?php
/**
 * Ad revision review panel, included from the authenticated main administrator.
 * The panel uses the existing admin session and its API endpoint; it is not a login surface.
 */
if (!function_exists('isAdmin') || !isAdmin()) {
  http_response_code(403);
  echo '<section role="alert">Ehhez az adminisztrációs felülethez nincs hozzáférése.</section>';
  return;
}
?>
<link rel="stylesheet" href="/css/ad-revisions.css?v=1">
<section class="ar-panel" id="ar-admin-panel" data-ad-revisions-admin aria-labelledby="ar-admin-title">
  <header class="ar-panel-heading">
    <div><p class="ar-kicker">Szakmester.hu · tulajdonosi munkafelület</p><h2 id="ar-admin-title">Hirdetésjavítások</h2></div>
    <span id="ar-admin-count" class="ar-count">Betöltés…</span>
  </header>
  <div id="ar-admin-message" class="ar-message" role="status" aria-live="polite" hidden></div>
  <div id="ar-admin-list" class="ar-list" aria-live="polite">
    <div class="ar-empty" role="status">A javítási kérelmek betöltése…</div>
  </div>
</section>
<dialog id="ar-review-dialog" class="ar-dialog" aria-labelledby="ar-dialog-title">
  <header class="ar-dialog-head">
    <div><p class="ar-kicker">Ellenőrzés és összehasonlítás</p><h2 id="ar-dialog-title">Javítás részletei</h2><div id="ar-dialog-meta" class="ar-meta"></div></div>
    <button class="ar-close" type="button" data-ar-close aria-label="Összehasonlítás bezárása">×</button>
  </header>
  <div class="ar-dialog-body">
    <div id="ar-dialog-status" class="ar-message" role="status" aria-live="polite" hidden></div>
    <section aria-labelledby="ar-compare-title"><h3 id="ar-compare-title" class="ar-current-label">Korábbi és javasolt értékek</h3><div id="ar-comparison" class="ar-comparison"></div></section>
    <section><h3 class="ar-current-label">Korábbi képek</h3><div id="ar-before-images" class="ar-image-grid"></div></section>
    <section><h3 class="ar-current-label">Javasolt képek</h3><div id="ar-review-images" class="ar-image-grid"></div>
      <label class="ar-upload">Kép hozzáadása
        <input id="ar-admin-image-file" type="file" accept="image/jpeg,image/png,image/webp" aria-label="JPG, PNG vagy WebP kép hozzáadása">
      </label><p class="ar-helper" id="ar-admin-image-limit"></p>
    </section>
    <label class="ar-field">Főadmin megjegyzése
      <textarea id="ar-review-note" class="ar-note" maxlength="3000" rows="3"></textarea>
    </label>
    <div class="ar-actions">
      <button type="button" class="ar-button ar-button--secondary" data-ar-action="save">Privát javítás mentése</button>
      <button type="button" class="ar-button ar-button--primary" data-ar-action="approve">Javítás mentése és jóváhagyása</button>
      <button type="button" class="ar-button ar-reject" data-ar-action="reject">Elutasítás · régi hirdetés marad</button>
    </div>
    <p class="ar-helper">A privát mentés nem teszi közzé az új adatokat. Jóváhagyáskor a javított változat válik nyilvánossá; elutasításkor a régi hirdetés marad meg.</p>
  </div>
</dialog>
<script defer src="/js/ad-revisions-admin.js?v=1"></script>
