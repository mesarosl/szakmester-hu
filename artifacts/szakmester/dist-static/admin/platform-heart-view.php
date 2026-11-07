<?php
declare(strict_types=1);

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
if (!isset($heart) || !function_exists('isAdmin') || !isAdmin()) { http_response_code(403); exit('Főadmin-belépés szükséges.'); }
$he = static fn($value) => htmlspecialchars((string)$value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
$labels = ['awaiting-approval'=>'Tulajdonosi alapjóváhagyásra vár','healthy'=>'A védett fájlok egyeznek a jóváhagyott változattal','drift'=>'Eltérés van a jóváhagyott változattól','check-error'=>'Az ellenőrzés nem fejeződött be'];
?>
<section class="card" id="platform-heart-panel">
  <h2>Rendszervédelem – a szakmester.hu központi vezérlője</h2>
  <p><strong><?= $he($labels[$heartStatus['state']] ?? 'Ismeretlen állapot') ?></strong></p>
  <?php if ($heartError !== ''): ?><p role="alert"><?= $he($heartError) ?></p><?php endif; ?>
  <?php if ($heartNotice !== ''): ?><p role="status"><?= $he($heartNotice) ?></p><?php endif; ?>
  <p>A kinézet, a programfájlok és a központi bekötések csak tulajdonosi jóváhagyással adhatók ki ezen a rendszeren keresztül. Az adminból szerkesztett tartalmak, hirdetések, fiókok és eredmények nem kerülnek a fájlzár alá.</p>
  <p>Védett fájlok: <strong><?= (int)$heartStatus['protectedFiles'] ?></strong> · Utolsó ellenőrzés: <?= $he($heartStatus['checkedAt'] ?? 'még nem történt') ?></p>
  <?php if ($heartActive): ?>
    <p>Jóváhagyás: <?= $he($heartActive['approvedAt']) ?> · Változat: <code><?= $he($heartActive['version']) ?></code></p>
  <?php endif; ?>
  <form method="post" action="?tab=platform-heart">
    <input type="hidden" name="heart_csrf" value="<?= $he($heartCsrf) ?>">
    <button class="btn btn-primary" name="heart_action" value="check">Ellenőrzés most</button>
  </form>
  <?php if ($heartStatus['changes']): ?>
    <h3>Eltérő fájlok</h3>
    <ul><?php foreach ($heartStatus['changes'] as $name): ?><li><code><?= $he($name) ?></code></li><?php endforeach; ?></ul>
    <p>Automatikus visszaállítás nem történt. A központi rendszeren keresztüli kiadás az eltérés rendezéséig tiltott.</p>
  <?php endif; ?>
  <details>
    <summary><?= $heartActive ? 'A jelenlegi élő állapot új referenciaként történő felvétele' : 'A hivatalos alapváltozat felvétele' ?></summary>
    <p>Ez először csak ellenőrizhető javaslatot készít. Az elfogadás külön, az alábbi listában történik. Meglévő eltérés elfogadásával azt engedélyezetté teszi; ez nem javítja és nem állítja vissza a fájlokat.</p>
    <form method="post" action="?tab=platform-heart">
      <input type="hidden" name="heart_csrf" value="<?= $he($heartCsrf) ?>">
      <label>Indoklás <input name="heart_reason" maxlength="500" required></label>
      <button class="btn" name="heart_action" value="capture">Referenciajavaslat készítése</button>
    </form>
  </details>
</section>
<section class="card">
  <h2>Jóváhagyásra váró változatok</h2>
  <?php if (!$heartPending): ?><p>Nincs függő javaslat. A Python-vezérlő előkészített módosításai itt jelennek meg.</p><?php endif; ?>
  <?php foreach ($heartPending as $proposal):
    $request = $proposal['request']; $files = $request['manifest']['files'];
    $changed = array_keys(array_filter($files, static fn($fingerprint,$name) => ($heartActive['manifest']['files'][$name] ?? null) !== $fingerprint, ARRAY_FILTER_USE_BOTH));
  ?>
    <article class="card">
      <h3><?= ($request['kind'] ?? '') === 'reference' ? 'Hivatalos referencia elfogadása' : 'Előkészített programfrissítés' ?></h3>
      <p><?= $he($request['reason']) ?></p>
      <p>Azonosító: <code><?= $he($proposal['id']) ?></code></p>
      <p>Oldal: <?= $he($request['manifest']['registry']['origin']) ?> · Nyelv: <?= $he($request['manifest']['registry']['locale']) ?> · Jegyzék: <?= count($files) ?> fájl</p>
      <details><summary>Érintett fájlok és ellenőrzőösszegek (<?= count($changed) ?>)</summary>
        <ul><?php foreach ($changed as $name): ?><li><code><?= $he($name) ?></code> – <?= $he($files[$name]['sha256']) ?></li><?php endforeach; ?></ul>
      </details>
      <form method="post" action="?tab=platform-heart">
        <input type="hidden" name="heart_csrf" value="<?= $he($heartCsrf) ?>">
        <input type="hidden" name="heart_id" value="<?= $he($proposal['id']) ?>">
        <p><?= ($request['kind'] ?? '') === 'release' ? 'Jóváhagyáskor a felsorolt előkészített programfájlok azonnal élesednek.' : 'Jóváhagyáskor a jelenlegi ellenőrzött fájlok hivatalos referenciává válnak.' ?></p>
        <label>Elfogadáshoz írja be: <strong>JÓVÁHAGYOM</strong>
          <input name="heart_confirmation" autocomplete="off" aria-label="Tulajdonosi jóváhagyó szöveg">
        </label>
        <button class="btn btn-primary" name="heart_action" value="approve">Jóváhagyás és alkalmazás</button>
        <button class="btn" name="heart_action" value="reject">Elutasítás</button>
      </form>
    </article>
  <?php endforeach; ?>
</section>
<section class="card">
  <h2>Modulok, adminok és kapcsolódások</h2>
  <?php $registry = $heartActive['manifest']['registry'] ?? json_decode((string)file_get_contents(dirname(__DIR__).'/platform-heart/registry.json'), true); ?>
  <ul><?php foreach (($registry['modules'] ?? []) as $key => $module): ?>
    <li><strong><?= $he($key) ?></strong>: <?= $he($module['route']) ?> · Admin: <?= $he($module['adminTab']) ?>
      <?php foreach (($module['endpoints'] ?? []) as $action => $path): ?> · <?= $he($action) ?>: <code><?= $he($path) ?></code><?php endforeach; ?>
    </li>
  <?php endforeach; ?></ul>
  <p>A fordítások külön nyelvi csomagban, azonos kulcsokkal szerepelnek. Az országbeállítás nem vonja össze a fiókokat vagy az adminjogosultságokat.</p>
  <h3>Legutóbbi döntések</h3>
  <ul><?php foreach ($heartHistory as $decision): ?><li><?= $he($decision['approvedAt'] ?? $decision['at'] ?? '') ?> – <?= $he($decision['decision']) ?> – <?= $he($decision['reason']) ?></li><?php endforeach; ?></ul>
  <p><strong>Védelmi határ:</strong> a közvetlen FTP- vagy szerverhozzáférést ez nem vonja vissza. Az ilyen átírást az ellenőrzés jelzi. A fájlegyezés nem helyettesít teljes működési vagy képernyős tesztet.</p>
</section>
