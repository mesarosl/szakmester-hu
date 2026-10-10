<?php
/** ADRIAGROUP owner database setup fallback. All values are supplied by the controller. */
$assetPrefix = isset($assetPrefix) ? (string) $assetPrefix : '../services/adriagroup/';
$escapedAssetPrefix = htmlspecialchars($assetPrefix, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
$setup = isset($setup) && is_array($setup) ? $setup : [];
$authenticated = !empty($setup['authenticated']);
$csrf = htmlspecialchars((string) ($setup['csrf'] ?? ''), ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
$status = htmlspecialchars((string) ($setup['status'] ?? 'config'), ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
$message = htmlspecialchars((string) ($setup['message'] ?? ''), ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
$saved = !empty($setup['saved']);
$values = isset($setup['values']) && is_array($setup['values']) ? $setup['values'] : [];
$host = htmlspecialchars((string) ($values['DB_HOST'] ?? ''), ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
$name = htmlspecialchars((string) ($values['DB_NAME'] ?? ''), ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
$user = htmlspecialchars((string) ($values['DB_USER'] ?? ''), ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
$connected = $status === 'connected';
$statusLabels = [
  'dns' => 'A kiszolgáló címe nem oldható fel',
  'credentials' => 'Az adatbázis-hitelesítés sikertelen',
  'database' => 'Az adatbázis nem érhető el',
  'connection' => 'A kapcsolat nem jött létre',
  'missing' => 'Hiányzó adatbázis-beállítás',
  'connected' => 'SQL-kapcsolat sikeres',
  'config' => 'Adatbázis-beállítás szükséges',
  'configured' => 'Mentett konfiguráció · ellenőrzésre vár',
];
$statusLabel = $statusLabels[$status] ?? 'Adatbázis-állapot';
?>
<!doctype html>
<html lang="hu">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="light">
  <title>Adatbázis beállítása · ADRIAGROUP</title>
  <link rel="stylesheet" href="<?= $escapedAssetPrefix ?>module/setup.css">
</head>
<body>
  <main class="setup-shell">
    <header class="masthead">
      <a class="brand-lockup" href="#" aria-label="ADRIAGROUP tulajdonosi beállítások">
        <span class="brand-mark" aria-hidden="true">A</span>
        <span class="brand-name">ADRIA<span>GROUP</span></span>
      </a>
      <div class="mast-meta"><span class="status-pip" aria-hidden="true"></span>TULAJDONOSI VEZÉRLŐPULT</div>
    </header>

    <section class="brand-rail" aria-label="A csoport piacterei">
      <span>SZAKMESTER</span><span>BERABER</span><span>MASTERBUN</span><span>MANITASPRO</span><span>MOJMAJSTOR</span>
    </section>
    <div class="blueprint-rule" aria-hidden="true"></div>

    <?php if (!$authenticated): ?>
      <section class="setup-panel login-panel" aria-labelledby="page-title">
        <div class="eyebrow">PRIVÁT HOZZÁFÉRÉS <span>/ 01</span></div>
        <h1 id="page-title">Tulajdonosi<br><em>belépés.</em></h1>
        <p class="intro">Ez a beállítási felület kizárólag az ADRIAGROUP tulajdonosának készült.</p>
        <?php if ($message !== ''): ?>
          <div class="notice notice-error" role="alert"><?= $message ?></div>
        <?php endif; ?>
        <form method="post" class="stack-form">
          <input type="hidden" name="action" value="login">
          <input type="hidden" name="csrf" value="<?= $csrf ?>">
          <label for="owner_password">Tulajdonosi jelszó</label>
          <input id="owner_password" name="owner_password" type="password" autocomplete="current-password" required>
          <button class="button button-primary" type="submit">Belépés <span aria-hidden="true">↗</span></button>
        </form>
      </section>
    <?php else: ?>
      <section class="setup-content" aria-labelledby="page-title">
        <p><a href="adriagroup-nexus.php">Vissza a működő fájlos vezérlőpulthoz</a> · Ez a MySQL-beállítás csak későbbi használatra szolgál.</p>
        <div class="page-heading">
          <div>
            <div class="eyebrow">RENDSZERBEÁLLÍTÁS <span>/ OWNER</span></div>
            <h1 id="page-title">Adatbázis<br><em>kapcsolat.</em></h1>
          </div>
          <div class="connection-badge <?= $connected ? 'is-connected' : 'is-disconnected' ?>">
            <span class="connection-dot" aria-hidden="true"></span>
            <span><small><?= !empty($setup['checked_at']) ? 'LEGUTÓBBI KÉZI ELLENŐRZÉS' : 'KÉZI KONFIGURÁCIÓ' ?></small><strong><?= $connected ? 'Kapcsolódva' : (!empty($setup['checked_at']) ? 'Nincs kapcsolat' : 'Ellenőrzésre vár') ?></strong></span>
          </div>
        </div>

        <section class="status-card <?= $connected ? 'status-success' : 'status-attention' ?>" aria-live="polite">
          <span class="status-symbol" aria-hidden="true"><?= $connected ? '✓' : '!' ?></span>
          <div>
            <div class="eyebrow">ÁLLAPOT / <?= $status ?></div>
            <h2><?= $statusLabel ?></h2>
            <?php if ($message !== ''): ?><p><?= $message ?></p><?php endif; ?>
            <?php if (!empty($setup['checked_at'])): ?><p>Utolsó ellenőrzés: <?= htmlspecialchars((string)$setup['checked_at'], ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8') ?></p><?php endif; ?>
            <?php if ($connected): ?>
              <p>Az SQL-kapcsolat sikeres. A meglévő országos bejelentkezések változatlanok; az adatmigráció külön lépés.</p>
            <?php endif; ?>
          </div>
        </section>

        <?php if ($connected): ?>
          <aside class="migration-warning" aria-label="Fontos tudnivaló">
            <span class="warning-mark" aria-hidden="true">i</span>
            <p><strong>Csak az ADRIAGROUP beállításait módosítja.</strong> Ez a konfiguráció nem aktiválja és nem migrálja a meglévő országos bejelentkezéseket.</p>
          </aside>
        <?php endif; ?>

        <div class="form-layout">
          <form method="post" class="setup-form">
            <div class="form-heading">
              <div><div class="eyebrow">01 / ADATBÁZIS</div><h2>MySQL beállítása</h2><p>Az elérhető korábbi adatokat előtöltjük; jelszót soha nem jelenítünk meg. A halvány minták csak példák.</p></div>
              <span class="form-index">SQL</span>
            </div>
            <input type="hidden" name="action" value="save-database">
            <input type="hidden" name="csrf" value="<?= $csrf ?>">
            <input type="hidden" name="config_revision" value="<?= htmlspecialchars((string)($setup['config_revision'] ?? 'missing'), ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8') ?>">
            <?php if (($setup['prefill_source'] ?? '') === 'partial'): ?>
              <p class="notice notice-error">Csak a korábbi használható adatokat töltöttük elő. A kiszolgálócím vagy az adatbázisnév nem áll rendelkezésre ellenőrzött formában; ezeket nem találgatjuk.</p>
            <?php endif; ?>
            <div class="fields">
              <div class="field field-wide">
                <label for="DB_HOST">Database Host (Kiszolgáló)</label>
                <input id="DB_HOST" name="DB_HOST" type="text" value="<?= $host ?>" placeholder="pl. mysqlXXX.loopia.se" autocomplete="off" required>
              </div>
              <div class="field">
                <label for="DB_NAME">Database Name (Adatbázis név)</label>
                <input id="DB_NAME" name="DB_NAME" type="text" value="<?= $name ?>" placeholder="pl. szakmester_db" autocomplete="off" required>
              </div>
              <div class="field">
                <label for="DB_USER">Database User (Felhasználónév)</label>
                <input id="DB_USER" name="DB_USER" type="text" value="<?= $user ?>" placeholder="pl. szakmester_u" autocomplete="off" required>
              </div>
              <div class="field field-wide">
                <label for="DB_PASS">Database Password (Jelszó)</label>
                <input id="DB_PASS" name="DB_PASS" type="password" placeholder="*******" autocomplete="new-password" required aria-describedby="password-hint">
                <small id="password-hint">A jelszómező mindig üresen nyílik meg; új mentéshez add meg a pontos jelszót is.</small>
              </div>
            </div>
            <div class="form-actions">
              <span class="form-hint">A jelszót az űrlap soha nem tölti vissza.</span>
              <button class="button button-primary" type="submit">Mentés és tesztelés <span aria-hidden="true">↗</span></button>
            </div>
          </form>

          <aside class="actions-panel">
            <div class="eyebrow">02 / MŰVELETEK</div>
            <h2>Kapcsolat ellenőrzése</h2>
            <p>A mentett beállításokkal újra megpróbálja az SQL-kapcsolatot.</p>
            <form method="post">
              <input type="hidden" name="action" value="check-database">
              <input type="hidden" name="csrf" value="<?= $csrf ?>">
              <button class="button button-outline" type="submit">Ellenőrzés most</button>
            </form>
            <div class="action-divider"></div>
            <div class="eyebrow">03 / MUNKAMENET</div>
            <p>A tulajdonosi beállítások elhagyása.</p>
            <form method="post">
              <input type="hidden" name="action" value="logout">
              <input type="hidden" name="csrf" value="<?= $csrf ?>">
              <button class="button button-quiet" type="submit">Kijelentkezés</button>
            </form>
          </aside>
        </div>
      </section>
    <?php endif; ?>

    <footer class="page-footer"><span>ADRIAGROUP <i>—</i> PRIVÁT TULAJDONOSI FELÜLET</span><span>SETUP / <b>01</b></span></footer>
  </main>
</body>
</html>
