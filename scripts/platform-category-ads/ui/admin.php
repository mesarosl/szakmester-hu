<?php
/*
 * Include this template from the authenticated admin page. The host admin
 * supplies $platformAdsAdminConfig = ['csrf' => ..., 'countries' => [...]].
 * Keep authorization and country visibility decisions on the server.
 */
$platformAdsAdminConfig = isset($platformAdsAdminConfig) && is_array($platformAdsAdminConfig)
    ? $platformAdsAdminConfig
    : [];
$platformAdsBoot = [
    'endpoint' => isset($platformAdsAdminConfig['endpoint']) && is_string($platformAdsAdminConfig['endpoint'])
        ? $platformAdsAdminConfig['endpoint']
        : '/php/platform-category-ads.php',
    'csrf' => isset($platformAdsAdminConfig['csrf']) && is_string($platformAdsAdminConfig['csrf'])
        ? $platformAdsAdminConfig['csrf']
        : '',
    'countries' => isset($platformAdsAdminConfig['countries']) && is_array($platformAdsAdminConfig['countries'])
        ? array_values($platformAdsAdminConfig['countries'])
        : [],
];
$platformAdsBootJson = json_encode(
    $platformAdsBoot,
    JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT | JSON_UNESCAPED_UNICODE
);
?>
<link rel="stylesheet" href="/services/platform-category-ads/ui/admin.css">
<main class="platform-ads-admin" id="platform-ads-admin">
  <header class="paa-header">
    <div>
      <p class="paa-kicker">Platform operations</p>
      <h1>Category promotions</h1>
      <p class="paa-intro">Review platform-owned listings, publication progress and generation history.</p>
    </div>
    <label class="paa-country-control" for="paa-country">
      <span>Country</span>
      <select id="paa-country" data-testid="select-platform-country" aria-label="Country"></select>
    </label>
  </header>

  <section class="paa-progress" aria-labelledby="paa-progress-title">
    <div class="paa-section-heading">
      <div><p class="paa-kicker">Publishing pipeline</p><h2 id="paa-progress-title">Current progress</h2></div>
      <span id="paa-revision" class="paa-revision" aria-live="polite"></span>
    </div>
    <div class="paa-progress-track" aria-hidden="true"><span id="paa-progress-fill"></span></div>
    <div class="paa-progress-stats" id="paa-progress-stats" aria-live="polite"></div>
  </section>

  <div id="paa-error" class="paa-error" role="alert" hidden></div>
  <div id="paa-loading" class="paa-loading" role="status" hidden>
    <span class="paa-skeleton paa-skeleton-wide"></span><span class="paa-skeleton"></span><span class="paa-skeleton"></span>
    <span>Loading country records…</span>
  </div>

  <section class="paa-workspace" aria-label="Platform promotion records">
    <div class="paa-list-pane">
      <div class="paa-list-toolbar">
        <label class="paa-search-label" for="paa-search">Search records</label>
        <input id="paa-search" type="search" placeholder="Search ID, category or title" autocomplete="off" data-testid="input-platform-search">
        <label class="paa-search-label" for="paa-status-filter">Status</label>
        <select id="paa-status-filter" data-testid="select-platform-status">
          <option value="">All statuses</option>
          <option value="approved">Approved</option>
          <option value="paused">Paused</option>
          <option value="pending">Pending</option>
          <option value="error">Errors</option>
        </select>
      </div>
      <div id="paa-record-count" class="paa-record-count" aria-live="polite"></div>
      <div id="paa-records" class="paa-records"></div>
    </div>

    <aside class="paa-detail-pane" aria-label="Selected promotion">
      <div id="paa-empty" class="paa-empty">
        <span class="paa-empty-mark" aria-hidden="true"></span>
        <h2>Select a promotion</h2>
        <p>Choose a country record to inspect its copy, image and publication history.</p>
      </div>
      <div id="paa-editor" hidden>
        <div class="paa-editor-heading">
          <div><p class="paa-kicker">Promotion record</p><h2 id="paa-editor-id"></h2></div>
          <span id="paa-editor-country" class="paa-country-pill"></span>
        </div>
        <div id="paa-generation" class="paa-generation"></div>
        <div class="paa-preview" aria-label="Advertisement preview">
          <div class="paa-preview-top"><span id="paa-preview-own"></span><span id="paa-preview-category"></span></div>
          <img id="paa-preview-image" alt="" hidden>
          <h3 id="paa-preview-title"></h3>
          <p id="paa-preview-body"></p>
          <div class="paa-preview-brand" id="paa-preview-brand"></div>
        </div>
        <form id="paa-edit-form" class="paa-edit-form">
          <label for="paa-title">Title</label>
          <input id="paa-title" name="title" maxlength="220" required data-testid="input-platform-title">
          <label for="paa-body">Full local-language body</label>
          <textarea id="paa-body" name="body" rows="8" required data-testid="textarea-platform-body"></textarea>
          <label for="paa-edit-status">Publication status</label>
          <select id="paa-edit-status" name="status" data-testid="select-platform-edit-status">
            <option value="approved">Approved</option>
            <option value="paused">Paused</option>
          </select>
          <div class="paa-form-actions">
            <button id="paa-save" type="submit" class="paa-primary-button" data-testid="button-platform-save">Save record</button>
            <span id="paa-save-state" aria-live="polite"></span>
          </div>
        </form>
        <section class="paa-audit-section" aria-labelledby="paa-audit-title">
          <h3>Számla a megrendelőnek és a tulajdonosnak</h3>
          <p>Saját reklámhoz nem készítünk kitalált tartozást vagy jogi számlát. A ténylegesen kiállított PDF itt tárolható és küldhető. Tulajdonosi másolat: szamla@szakmester.hu.</p>
          <label for="paa-invoice-email">Megrendelő e-mail-címe</label>
          <input id="paa-invoice-email" type="email" autocomplete="email">
          <label for="paa-invoice-file">Kiállított számla (PDF, legfeljebb 1 MB)</label>
          <input id="paa-invoice-file" type="file" accept="application/pdf,.pdf">
          <div class="paa-form-actions">
            <button type="button" id="paa-invoice-upload">Számla feltöltése</button>
            <button type="button" id="paa-invoice-download">Számla letöltése</button>
            <button type="button" id="paa-invoice-send">Küldés megrendelőnek + tulajdonosi másolat</button>
          </div>
          <p id="paa-invoice-status" role="status"></p>
          <div class="paa-section-heading"><div><p class="paa-kicker">Record history</p><h3 id="paa-audit-title">Generation &amp; audit</h3></div></div>
          <ol id="paa-audit" class="paa-audit"></ol>
        </section>
      </div>
    </aside>
  </section>
</main>
<script>window.PlatformAdsAdmin = <?= $platformAdsBootJson ?: '{"endpoint":"/php/platform-category-ads.php","csrf":"","countries":[]}' ?>;</script>
<script src="/services/platform-category-ads/ui/admin.js?v=approved-city-invoice-20261012" defer></script>
<script src="/services/platform-category-ads/ui/invoices.js?v=approved-city-invoice-20261012" defer></script>
