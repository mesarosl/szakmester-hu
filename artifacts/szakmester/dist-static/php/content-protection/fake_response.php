<?php
declare(strict_types=1);

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
if (($contentProtectionDecoyAllowed ?? false) !== true) {
    http_response_code(404);
    exit;
}
// No real listings, people, contact information, external assets or links.
$token = strtoupper(bin2hex(random_bytes(5)));
?>
<!doctype html>
<html lang="zxx">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex,nofollow,nosnippet">
  <title>Zorvex <?= $token ?></title>
  <style>
    *{box-sizing:border-box}body{margin:0;background:#f2f1ed;color:#263541;font:16px/1.6 system-ui,sans-serif}
    header,main,footer{max-width:1000px;margin:auto;padding:24px}header{border-bottom:3px solid #c7c9c0}
    h1{font-size:38px}section{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:16px}
    article{padding:20px;border:1px solid #c7c9c0;background:white}article span{font:12px monospace;color:#68766d}
    footer{color:#68766d}
  </style>
</head>
<body>
  <header><strong>ZORVEX / <?= $token ?></strong></header>
  <main><h1>Nulom vextris</h1><p>Plorvax nembrix, talvoro zentiplax.</p><section>
  <?php for ($index = 0; $index < 9; $index++): $code = strtoupper(bin2hex(random_bytes(4))); ?>
    <article><span><?= $code ?></span><h2>Flumora <?= random_int(100, 999) ?></h2>
      <p>Nerplix zavonto drimuxa <?= random_int(10000, 99999) ?>.</p><strong><?= random_int(100, 999) ?> ZVX</strong></article>
  <?php endfor; ?>
  </section></main>
  <footer>Trenaxa — <?= $token ?></footer>
</body>
</html>
