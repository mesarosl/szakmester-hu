<?php
require_once __DIR__ . '/php/registration-page-gate.php';

header('Content-Type: text/html; charset=UTF-8');
header('Cache-Control: no-store, private');
header('Pragma: no-cache');
header('X-Content-Type-Options: nosniff');
header('X-Frame-Options: DENY');
header('Referrer-Policy: no-referrer');
header("Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self'; connect-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'");

$role = isset($_GET['role']) && is_string($_GET['role']) ? $_GET['role'] : '';
if (!in_array($role, ['master', 'megrendelo'], true)) {
  http_response_code(400);
  $role = '';
}
$isMaster = $role === 'master';
$title = $isMaster ? 'Szakemberi fiók' : 'Megrendelői fiók';
$roleLabel = $isMaster ? 'SZAKEMBERI FIÓK' : 'MEGRENDELŐI FIÓK';
$headline = $isMaster ? 'Hozz létre szakemberi fiókot' : 'Hozz létre megrendelői fiókot';
$intro = 'A fiók létrehozásához add meg a nevedet és az e-mail-címedet. A regisztráció után e-mailben kell megerősítened a címedet.';
$notice = $isMaster
  ? 'Az e-mail-cím megerősítése most csak a fiókhoz ad hozzáférést. A szakmai profil összeállítása és a csomagigénylés későbbi lépés lesz, jelenleg nem aktív.'
  : 'A fiók nem hoz létre hirdetést vagy nyilvános profilt. A munkabörzén a hirdetésfeladás jelenleg szünetel.';
$next = $isMaster
  ? 'Ellenőrzött fiókkal később, amikor elérhetővé válik, folytathatod a szakmai profil és a csomagigénylés lépéseivel.'
  : 'A munkabörze hirdetésfeladása jelenleg szünetel; ellenőrzött fiók létrehozása nem jelenti a hirdetés közzétételét.';
?>
<!doctype html>
<html lang="hu">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex">
  <meta name="description" content="Hozz létre megerősített e-mail-című Szakmester.hu fiókot.">
  <title><?= htmlspecialchars($title, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8') ?> | SZAKMESTER.hu</title>
  <link rel="stylesheet" href="/css/account-register-live-v1.css">
  <?php if ($role !== ''): ?>
  <script defer src="/js/account-register-live-v1.js"></script>
  <?php endif; ?>
<link rel="stylesheet" href="/css/public-launch-v1.css?v=public-code-gate-final-20261008">
<script defer src="/js/public-launch-v1.js?v=public-code-gate-final-20261008"></script>
<script defer data-master-new-advertisers src="/js/master-new-advertisers.js?v=master-stats-20261021"></script>
</head>
<body>
  <header class="account-header">
    <a class="account-brand" href="/">SZAK<span>MESTER</span><small>.HU</small></a>
    <nav aria-label="Fő navigáció"><a href="/">Főoldal</a><a href="/adatvedelem">Adatvédelem</a></nav>
  </header>
  <main class="account-main">
    <?php if ($role === ''): ?>
      <section class="account-error" role="alert">
        <h1>Érvénytelen fióktípus</h1>
        <p>Válassz a támogatott szakemberi vagy megrendelői fiókoldalak közül.</p>
        <p><a href="/account-jelentkezes.php?role=master">Szakemberi fiók</a> · <a href="/account-jelentkezes.php?role=megrendelo">Megrendelői fiók</a></p>
      </section>
    <?php else: ?>
      <section class="account-hero">
        <p class="account-eyebrow"><?= htmlspecialchars($roleLabel, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8') ?></p>
        <h1><?= htmlspecialchars($headline, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8') ?></h1>
        <p><?= htmlspecialchars($intro, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8') ?></p>
        <p class="account-notice"><strong>Fontos:</strong> <?= htmlspecialchars($notice, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8') ?></p>
        <p class="account-next"><?= htmlspecialchars($next, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8') ?></p>
      </section>
      <section class="account-card" id="account-app" data-role="<?= htmlspecialchars($role, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8') ?>" aria-labelledby="account-title">
        <div class="account-card-heading">
          <span class="account-mark" aria-hidden="true">✓</span>
          <h2 id="account-title">Fiók létrehozása</h2>
        </div>
        <div class="account-tabs" id="account-tabs" aria-label="Fiókműveletek">
          <button type="button" data-mode="register" aria-pressed="true">Fiók létrehozása</button>
          <button type="button" data-mode="login" aria-pressed="false">Belépés</button>
          <button type="button" data-mode="reset-request" aria-pressed="false">Elfelejtett jelszó</button>
        </div>
        <form id="account-register" class="account-form" novalidate>
          <div class="account-grid">
            <label>Vezetéknév<input name="lastName" autocomplete="family-name" maxlength="80" required></label>
            <label>Keresztnév<input name="firstName" autocomplete="given-name" maxlength="80" required></label>
            <label class="account-wide">E-mail-cím<input name="email" type="email" autocomplete="email" maxlength="200" required></label>
            <label class="account-wide">Jelszó<input name="password" type="password" autocomplete="new-password" minlength="12" maxlength="128" required><small>Legalább 12 karakter.</small></label>
            <label class="account-wide">Jelszó ismét<input name="passwordConfirm" type="password" autocomplete="new-password" minlength="12" maxlength="128" required></label>
          </div>
          <details class="account-optional">
            <summary>További adatok (nem kötelező)</summary>
            <div class="account-grid">
              <label>Telefonszám<input name="phone" type="tel" autocomplete="tel" maxlength="40"></label>
              <label>Megye<input name="county" autocomplete="address-level1" maxlength="80"></label>
              <label class="account-wide">Település<input name="city" autocomplete="address-level2" maxlength="100"></label>
            </div>
          </details>
          <button class="account-submit" type="submit">Fiók létrehozása</button>
        </form>
        <form id="account-login" class="account-form" hidden novalidate>
          <label>E-mail-cím<input name="email" type="email" autocomplete="username" maxlength="200" required></label>
          <label>Jelszó<input name="password" type="password" autocomplete="current-password" required></label>
          <button class="account-submit" type="submit">Belépés</button>
        </form>
        <form id="account-reset-request" class="account-form" hidden novalidate>
          <label>Regisztrált e-mail-cím<input name="email" type="email" autocomplete="email" maxlength="200" required></label>
          <button class="account-submit" type="submit">Visszaállító e-mail kérése</button>
        </form>
        <form id="account-reset" class="account-form" hidden novalidate>
          <label class="token-label">Visszaállító kód<input name="token" autocomplete="one-time-code"></label>
          <label>Új jelszó<input name="password" type="password" autocomplete="new-password" minlength="12" maxlength="128" required></label>
          <label>Új jelszó ismét<input name="passwordConfirm" type="password" autocomplete="new-password" minlength="12" maxlength="128" required></label>
          <button class="account-submit" type="submit">Jelszó mentése</button>
        </form>
        <form id="account-verify" class="account-form" hidden novalidate>
          <p class="account-help">A belépéshez erősítsd meg az e-mail-címedet a levélben kapott hivatkozással vagy kóddal.</p>
          <label class="token-label">Megerősítő kód<input name="token" autocomplete="one-time-code" maxlength="160"></label>
          <button class="account-submit" type="submit">E-mail-cím megerősítése</button>
        </form>
        <p id="account-message" class="account-message" role="status" aria-live="polite" hidden></p>
        <p id="account-error" class="account-message account-message--error" role="alert" aria-live="assertive" hidden></p>
        <section id="account-session" class="account-session" hidden aria-live="polite">
          <h2>Ellenőrzött fiók</h2>
          <p id="account-session-status"></p>
          <p class="account-session-next"><?= htmlspecialchars($next, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8') ?></p>
          <button id="account-logout" type="button">Kilépés</button>
        </section>
      </section>
    <?php endif; ?>
  </main>
  <footer class="account-footer">SZAKMESTER.HU · <a href="/adatvedelem">Adatvédelem</a> · <a href="/kontakt">Kapcsolat</a></footer>
</body>
</html>