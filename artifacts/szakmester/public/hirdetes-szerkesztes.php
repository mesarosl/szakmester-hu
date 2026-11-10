<?php
declare(strict_types=1);
if (!headers_sent()) { header_remove('X-Powered-By'); }
require_once __DIR__ . '/php/hu-live-launch.php';
header('Content-Type: text/html; charset=utf-8');
header('Cache-Control: no-store, private');
header('X-Robots-Tag: noindex, nofollow');
header('X-Content-Type-Options: nosniff');
header('X-Frame-Options: DENY');
if (!huLiveLaunchEnabled()) { http_response_code(404); exit; }
try { $account = huLiveLaunchAccount(['master', 'worker', 'megrendelo']); }
catch (Throwable $e) { http_response_code(503); echo 'A biztonságos szerkesztő átmenetileg nem érhető el.'; exit; }
if (!$account) {
    $loginRole=($_GET['role']??'')==='megrendelo'?'megrendelo':'master';
    header('Location: /registration.php?mode=login&role='.$loginRole, true, 302); exit;
}
$kind = isset($_GET['kind']) && is_string($_GET['kind']) ? $_GET['kind'] : '';
$id = isset($_GET['id']) && is_string($_GET['id']) ? $_GET['id'] : '';
$bucket = isset($_GET['bucket']) && is_string($_GET['bucket']) ? $_GET['bucket'] : '';
if (!in_array($kind, ['master', 'job', 'worker'], true) || $id === '' || !in_array($bucket, ['pending', 'approved'], true)) {
  http_response_code(400);
  $invalid = true;
} else { $invalid = false; }
$escape = static fn(string $v): string => htmlspecialchars($v, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
$brand = 'Szakmester.hu';
$home = '/';
?><!doctype html>
<html lang="hu">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex,nofollow">
  <title>Hirdetés javítása · <?= $escape($brand) ?></title>
  <link rel="stylesheet" href="/css/platform-shell-v1.css?v=public-frame-1360-1">
  <link rel="stylesheet" href="/css/registration-site-header.css?v=1">
  <link rel="stylesheet" href="/css/ad-revisions.css?v=1">
  <script defer src="/js/market-site-shell.js?v=sos-shared-20261102"></script>
  <script defer src="/js/ad-revisions-owner.js?v=1"></script>
</head>
<body class="ar-owner">
  <div class="registration-site-header"><?php
    $header = file_get_contents(__DIR__ . '/php/templates/market-site-header.html');
    if (!is_string($header)) { throw new RuntimeException('A közös fejléc nem olvasható.'); }
    $header = preg_replace('~<a\b[^>]*href="/(?:\#/)?szakember-kategoria-mester-kategoriak-mestersegek-leirasai/?\"[^>]*>Kategóriák</a>~u', '', $header);
    $header = preg_replace('~<a\b([^>]*?)href="[^"]*"([^>]*?)>Munkát keresők</a>~u', '<a $1href="/#/allasborze-allashirdetesek-allas-kereses"$2>Állásbörze</a>', $header);
    $header = str_replace('Mesterek hirdetései', 'Szakember hirdetések', $header);
    echo preg_replace('/\sstyle="[^"]*"/u', '', $header);
  ?></div>
  <main>
    <?php if(($account['role']??'')==='megrendelo'): ?>
      <p><a href="/registration.php?role=megrendelo#work">Vissza a munkáimhoz</a></p>
    <?php endif; ?>
    <header class="ar-intro">
      <div><p class="ar-kicker">Saját hirdetés · biztonságos javítás</p><h1>Hirdetés javítása</h1>
        <p class="ar-lede">A módosítás először ellenőrzésre kerül. Csak jóváhagyás után válik nyilvánossá; addig a jelenleg látható hirdetés változatlan marad.</p>
      </div>
      <aside class="ar-aside"><strong>A kapcsolatok és a csomag változatlan</strong>Ezen a felületen kizárólag a hirdetés mezői és képei javíthatók.</aside>
    </header>
    <?php if ($invalid): ?>
      <div class="ar-notice" data-kind="error" role="alert">A hirdetés hivatkozása hiányos vagy érvénytelen. Nyissa meg a szerkesztést a saját hirdetései listájából.</div>
    <?php else: ?>
      <div id="ar-owner-status" class="ar-notice" role="status" aria-live="polite"></div>
      <section class="ar-card" aria-labelledby="ar-listing-title">
        <header class="ar-card-head"><h2 id="ar-listing-title">Hirdetés adatai</h2><span id="ar-listing-ref" class="ar-listing-ref">Adatok betöltése…</span></header>
        <div id="ar-owner-loading" class="ar-skeleton" role="status" aria-label="Hirdetés betöltése"></div>
        <form id="ar-owner-form" class="ar-form" hidden novalidate>
          <div id="ar-owner-fields" class="ar-fields"></div>
          <section class="ar-media-block" aria-labelledby="ar-owner-images-title">
            <div class="ar-media-head"><h3 id="ar-owner-images-title">Hirdetés képei</h3><p id="ar-image-limit-copy"></p></div>
            <label class="ar-upload">Kép hozzáadása
              <input id="ar-image-file" type="file" accept="image/jpeg,image/png,image/webp" aria-label="JPG, PNG vagy WebP kép hozzáadása">
            </label>
            <div id="ar-owner-images" class="ar-image-grid" aria-live="polite"></div>
          </section>
          <div class="ar-actions"><button class="ar-button ar-button--primary" id="ar-submit" type="submit">Javítás beküldése</button>
            <span class="ar-disclosure">A beküldés nem teszi közzé a módosítást. A hirdetés a főadmin jóváhagyására vár.</span></div>
        </form>
      </section>
    <?php endif; ?>
  </main>
  <footer class="site-footer"><a class="footer-brand" href="<?= $escape($home) ?>"><?= $escape($brand) ?></a><a href="/adatvedelem">Adatvédelem</a><a href="/kontakt">Kapcsolat</a><span>A javítás jóváhagyás után jelenik meg.</span></footer>
</body>
</html>
