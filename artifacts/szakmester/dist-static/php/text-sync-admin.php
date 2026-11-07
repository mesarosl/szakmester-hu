<?php
declare(strict_types=1);

require_once __DIR__ . '/text-sync-core.php';
huTextSyncNoStore();
header_remove('X-Powered-By');
header('X-Frame-Options: DENY');
header('Referrer-Policy: no-referrer');
header("Content-Security-Policy: default-src 'self'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'");
header('Content-Type: text/html; charset=utf-8');
if (strtolower((string)($_SERVER['HTTP_HOST'] ?? '')) !== 'www.szakmester.hu'
    || (isset($_SERVER['HTTP_ORIGIN']) && $_SERVER['HTTP_ORIGIN'] !== 'https://www.szakmester.hu')
    || ($_SERVER['HTTP_SEC_FETCH_SITE'] ?? '') === 'cross-site') {
    http_response_code(403);
    exit('A főadmin oldalt csak a kanonikus Szakmester-origin használhatja.');
}
if (!huTextSyncAdminIsValid()) {
    http_response_code(401);
    exit('Érvényes Szakmester főadmin munkamenet szükséges.');
}

$lock = huTextSyncLock();
if (!$lock) {
    http_response_code(503);
    exit('A szövegelőzmények privát tárhelye vagy zárolása nem biztonságos; nincs módosítás végrehajtva.');
}
try {
    $state = huTextSyncLoadState();
    $records = huTextSyncEnumerate($state);
    if (!huTextSyncAtomicJson(huTextSyncStatePath(), $state)) {
        throw new RuntimeException('A szövegelőzmények nem menthetők.');
    }
} catch (Throwable) {
    huTextSyncUnlock($lock);
    http_response_code(503);
    exit('A szövegverziók most nem olvashatók. A tartalom változatlan maradt.');
}
huTextSyncUnlock($lock);

$csrf = hash_hmac('sha256', 'szakmester-text-sync', (string)$_COOKIE['sz_adm4']);
$escape = static fn(string $value): string => htmlspecialchars($value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
?><!doctype html>
<html lang="hu">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <meta name="sync-csrf" content="<?= $escape($csrf) ?>">
  <title>Szövegelőzmények – Szakmester főadmin</title>
  <style>
    :root{font-family:system-ui,-apple-system,Segoe UI,sans-serif;color:#17233d;background:#f4f6fa}
    body{margin:0;padding:24px}.wrap{max-width:1120px;margin:auto}
    header,.item{background:#fff;border:1px solid #dce3ee;border-radius:12px;padding:18px;margin-bottom:14px}
    header{display:flex;gap:16px;align-items:center;justify-content:space-between}
    h1{font-size:1.35rem;margin:0}.muted{color:#66748b;font-size:.9rem}
    a{color:#174ea6}.item h2{font-size:1rem;margin:0 0 8px;overflow-wrap:anywhere}
    .current,.history-value{white-space:pre-wrap;overflow-wrap:anywhere;max-height:240px;overflow:auto;background:#f7f9fc;padding:10px;border-radius:8px}
    details{margin-top:12px}summary{cursor:pointer;font-weight:700}ol{padding-left:24px}
    li{margin:14px 0}button{border:0;border-radius:7px;background:#a83232;color:#fff;padding:8px 12px;font-weight:700;cursor:pointer}
    button:disabled{opacity:.55;cursor:wait}.meta{font-size:.82rem;color:#64748b;margin:5px 0}
    #status{font-weight:700;margin:12px 0}.empty{padding:28px;text-align:center;background:#fff;border-radius:12px}
    @media(max-width:600px){body{padding:12px}header{align-items:flex-start;flex-direction:column}}
  </style>
</head>
<body>
<main class="wrap">
  <header>
    <div><h1>Szövegverziók és visszaállítás</h1><div class="muted">Csak a Szakmester főadmin által kezelhető nyilvános szövegek.</div></div>
    <a href="/admin/">← Vissza az adminhoz</a>
  </header>
  <div id="status" role="status" aria-live="polite"></div>
  <?php if ($records === []): ?>
    <div class="empty">Nincs elérhető, szerkeszthető szövegelem.</div>
  <?php else: foreach ($records as $record):
      $id = (string)$record['element_id'];
      $history = $state['history'][$id] ?? [];
      $history = is_array($history) ? $history : [];
  ?>
    <section class="item">
      <h2><?= $escape($id) ?> <span class="muted">· aktuális v<?= (int)$record['version'] ?></span></h2>
      <div class="current"><?= $escape((string)$record['content']) ?></div>
      <details>
        <summary><?= count($history) ?> korábbi verzió</summary>
        <?php if ($history === []): ?><p class="muted">Ehhez az elemhez még nincs archivált régi szöveg.</p>
        <?php else: ?><ol>
          <?php foreach (array_reverse($history) as $entry):
              if (!is_array($entry) || !is_int($entry['version'] ?? null) || !is_string($entry['content'] ?? null)) continue;
              $actor = is_array($entry['actor'] ?? null) ? $entry['actor'] : [];
          ?>
            <li>
              <div class="meta">v<?= (int)$entry['version'] ?> · <?= $escape((string)($entry['saved_at'] ?? '')) ?>
                · <?= $escape((string)($entry['operation'] ?? '')) ?>
                · <?= $escape((string)($actor['type'] ?? '')) ?> / <?= $escape((string)($actor['id'] ?? '')) ?>
                <?php if (is_int($entry['rollback_target_version'] ?? null)): ?> · cél v<?= (int)$entry['rollback_target_version'] ?><?php endif; ?>
              </div>
              <div class="history-value"><?= $escape($entry['content']) ?></div>
              <button type="button" data-rollback
                data-id="<?= $escape($id) ?>"
                data-target="<?= (int)$entry['version'] ?>"
                data-current="<?= (int)$record['version'] ?>">Visszaállítás erre a verzióra</button>
            </li>
          <?php endforeach; ?>
        </ol><?php endif; ?>
      </details>
    </section>
  <?php endforeach; endif; ?>
</main>
<script>
(() => {
  const csrf = document.querySelector('meta[name="sync-csrf"]').content;
  const status = document.getElementById('status');
  document.querySelectorAll('[data-rollback]').forEach((button) => {
    button.addEventListener('click', async () => {
      const target = button.dataset.target;
      if (!window.confirm(`Biztosan visszaállítja a szöveget a v${target} verzióra? A jelenlegi tartalom is megmarad új verzióként.`)) return;
      button.disabled = true;
      status.textContent = 'Visszaállítás…';
      try {
        const response = await fetch('/php/db-rollback-sync.php', {
          method: 'POST',
          credentials: 'same-origin',
          headers: {'Content-Type': 'application/json', 'X-Admin-CSRF': csrf},
          body: JSON.stringify({
            element_id: button.dataset.id,
            target_version: Number(target),
            current_known_version: Number(button.dataset.current)
          })
        });
        const result = await response.json();
        if (!response.ok || result.success !== true) throw new Error(result.error || `HTTP ${response.status}`);
        status.textContent = 'A visszaállítás sikerült. Az oldal frissül…';
        window.location.reload();
      } catch (error) {
        status.textContent = error instanceof Error ? error.message : 'A visszaállítás nem sikerült.';
        button.disabled = false;
      }
    });
  });
})();
</script>
</body>
</html>
