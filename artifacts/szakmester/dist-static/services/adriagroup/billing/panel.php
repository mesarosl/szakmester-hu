<?php
declare(strict_types=1);

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
if (!function_exists('isAdmin') || !isAdmin()) return;
$invoiceCountry = strtolower(defined('ADRIA_INVOICE_COUNTRY') ? (string)ADRIA_INVOICE_COUNTRY : (defined('COUNTRY') ? (string)COUNTRY : 'hu'));
$invoiceCountries = [$invoiceCountry];
$invoiceConfigPath = dirname(__DIR__, 3).'/admin-data/adriagroup-bridge/config.php';
if (is_file($invoiceConfigPath)) {
    $invoiceConfig = require $invoiceConfigPath;
    $invoiceCountries = array_values(array_filter($invoiceConfig['countries'] ?? [], static fn($c) => is_string($c) && preg_match('/^[a-z]{2}$/D', $c)));
    sort($invoiceCountries);
    unset($invoiceConfig);
}
?>
<section class="card my-4 data-panel" id="adr-invoice-panel" data-country="<?= htmlspecialchars($invoiceCountry, ENT_QUOTES, 'UTF-8') ?>" style="padding:20px;border:1px solid #888;border-radius:0">
  <h2 style="font-size:1.25rem">Fizetős mester-adatlapok számlázása</h2>
  <p>A zöld jelzés a számlázási adatok SMTP-átvételét igazolja, nem a számla kiállítását. Ingyenes munkakeresői profilok itt nem jelennek meg.</p>
  <label for="adr-invoice-country">Ország</label>
  <select id="adr-invoice-country" style="margin:0 12px">
    <?php foreach ($invoiceCountries as $invoiceCode): ?>
      <option value="<?= htmlspecialchars($invoiceCode, ENT_QUOTES, 'UTF-8') ?>" <?= $invoiceCode === $invoiceCountry ? 'selected' : '' ?>><?= htmlspecialchars(strtoupper($invoiceCode), ENT_QUOTES, 'UTF-8') ?></option>
    <?php endforeach; ?>
  </select>
  <button type="button" id="adr-invoice-refresh" class="button btn btn-outline-secondary">Számlázási adatok betöltése / frissítése</button>
  <p id="adr-invoice-notice" role="status"></p>
  <div id="adr-invoice-rows"></div>
</section>
<script src="../services/adriagroup/billing/panel.js?v=invoice-registry-20261018" defer></script>
