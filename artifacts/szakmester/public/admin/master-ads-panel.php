<?php
/**
 * Dedicated moderator panel for master-owned classified ads.
 * Shares the public endpoint's lock and protected admin-data JSON store.
 */

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
require_once __DIR__ . '/../php/master-ads-eligibility.php';
require_once __DIR__ . '/../services/MasterB2BCatalog.php';

function masterAdsPanelRead()
{
    $file = __DIR__ . '/../admin-data/master-ads.json';
    if (!file_exists($file)) return [];
    $raw = @file_get_contents($file);
    $items = is_string($raw) ? json_decode($raw, true) : null;
    if (!is_array($items) || !masterAdsPanelIsList($items)) {
        throw new RuntimeException('A mesterhirdetések adatfájlja hibás. A biztonság kedvéért nem módosítható.');
    }
    foreach ($items as $item) {
        if (!is_array($item) || !isset($item['id'], $item['status'])
            || !is_int($item['id']) || $item['id'] < 1
            || !in_array($item['status'], ['pending', 'approved', 'rejected'], true)
            || !isset($item['type'], $item['title'], $item['description'], $item['name'], $item['city'], $item['email'], $item['phone'], $item['createdAt'])
            || !is_string($item['type']) || !is_string($item['title']) || !is_string($item['description'])
            || !is_string($item['name']) || !is_string($item['city']) || !is_string($item['email'])
            || !is_string($item['phone']) || !is_string($item['createdAt'])
            || !in_array($item['type'], ['team', 'accommodation', 'events', 'tools', 'premises', 'business'], true)
            || ($item['consent'] ?? false) !== true || ($item['ownerConfirmed'] ?? false) !== true) {
            throw new RuntimeException('A mesterhirdetések adatfájlja hibás rekordot tartalmaz.');
        }
    }
    return $items;
}

function masterAdsPanelIsList(array $items): bool
{
    $expected = 0;
    foreach ($items as $key => $_) {
        if ($key !== $expected++) return false;
    }
    return true;
}

function masterAdsPanelWrite(array $items): bool
{
    $file = __DIR__ . '/../admin-data/master-ads.json';
    $json = json_encode($items, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE);
    if ($json === false) return false;
    $temp = @tempnam(dirname($file), 'master-ads-');
    if ($temp === false) return false;
    $ok = @file_put_contents($temp, $json) === strlen($json)
        && @chmod($temp, 0640)
        && @rename($temp, $file);
    if (!$ok) @unlink($temp);
    return $ok;
}

function masterAdsPanelMutate(string $actionName, int $id): string
{
    $lock = @fopen(__DIR__ . '/../admin-data/master-ads.lock', 'c');
    if (!$lock || !flock($lock, LOCK_EX)) {
        if ($lock) fclose($lock);
        throw new RuntimeException('A hirdetések zárolása nem sikerült. Próbálja újra.');
    }
    try {
        $items = masterAdsPanelRead();
        $found = false;
        foreach ($items as &$item) {
            if ($item['id'] !== $id) continue;
            $found = true;
            if ($actionName === 'delete') {
                $item = null;
            } else {
                if ($actionName === 'approve' && (!masterAdsEligible($item)
                    || (isset($item['expiresAt']) && $item['expiresAt'] < gmdate('Y-m-d')))) {
                    throw new RuntimeException('Jóváhagyás csak aktív Profi vagy Maximalista csomagú mester nem lejárt hirdetésénél lehetséges.');
                }
                if ($actionName === 'approve') masterAdsAssertQuota($items, $item['ownerEmail'], $item['id']);
                $item['status'] = $actionName === 'approve' ? 'approved' : 'rejected';
                $item[$actionName === 'approve' ? 'approvedAt' : 'rejectedAt'] = gmdate('c');
            }
            break;
        }
        unset($item);
        if (!$found) throw new RuntimeException('A kiválasztott mesterhirdetés nem található.');
        if ($actionName === 'delete') $items = array_values(array_filter($items, static function ($item) { return $item !== null; }));
        if (!masterAdsPanelWrite($items)) throw new RuntimeException('A módosítás mentése sikertelen.');
        return $actionName === 'approve' ? 'A hirdetés jóváhagyva, nyilvánosan megjelenik.'
            : ($actionName === 'reject' ? 'A hirdetés elutasítva, nem nyilvános.' : 'A hirdetés törölve.');
    } finally {
        flock($lock, LOCK_UN);
        fclose($lock);
    }
}

function masterAdsPanelSave(array $input, int $id, bool $isMainAdmin): string
{
    if (!$isMainAdmin) throw new RuntimeException('Hirdetést csak a főadmin hozhat létre és módosíthat.');
    $fields = ['type', 'title', 'description', 'name', 'city', 'email', 'phone', 'ownerEmail', 'expiresAt', 'logoUrl', 'imageUrl'];
    $data = [];
    foreach ($fields as $field) {
        if (!is_string($input[$field] ?? null)) throw new RuntimeException('Hiányzó vagy hibás hirdetési adat.');
        $data[$field] = trim($input[$field]);
    }
    foreach (['title' => 120, 'description' => 3000, 'name' => 100, 'city' => 100, 'phone' => 35] as $field => $max) {
        $len = function_exists('mb_strlen') ? mb_strlen($data[$field], 'UTF-8') : preg_match_all('/./us', $data[$field]);
        if ($len < ($field === 'description' ? 10 : 2) || $len > $max
            || strpbrk($data[$field], '<>') !== false
            || preg_match('/[\x00-\x09\x0B-\x1F\x7F]/', $data[$field])) {
            throw new RuntimeException('Ellenőrizze a hirdetés szöveges mezőit és azok hosszát.');
        }
    }
    if (!in_array($data['type'], ['team', 'accommodation', 'events', 'tools', 'premises', 'business'], true)
        || !filter_var($data['email'], FILTER_VALIDATE_EMAIL)
        || !filter_var($data['ownerEmail'], FILTER_VALIDATE_EMAIL)
        || !preg_match('/^\+?[0-9 ()-]{6,35}$/D', $data['phone'])) {
        throw new RuntimeException('Érvénytelen kategória vagy kapcsolattartási adat.');
    }
    foreach (['expiresAt'] as $field) {
        if ($data[$field] === '') continue;
        if (!preg_match('/^\d{4}-\d{2}-\d{2}$/D', $data[$field])) throw new RuntimeException('Érvénytelen dátum.');
        [$year, $month, $day] = array_map('intval', explode('-', $data[$field]));
        if (!checkdate($month, $day, $year)) throw new RuntimeException('Érvénytelen dátum.');
    }
    if ($data['expiresAt'] !== '' && $data['expiresAt'] < gmdate('Y-m-d')) throw new RuntimeException('Lejárt hirdetés nem menthető.');
    foreach (['logoUrl', 'imageUrl'] as $field) {
        if ($data[$field] === '') continue;
        if (!preg_match('~^/images/[a-zA-Z0-9/_-]+\.(?:png|jpe?g|webp)$~D', $data[$field])
            || !is_file(__DIR__ . '/..' . $data[$field])) {
            throw new RuntimeException('A logó vagy a kép nem található a helyi /images/ mappában.');
        }
    }
    if (($input['consent'] ?? '') !== '1') throw new RuntimeException('A hirdető nyilvános kapcsolatfelvételi hozzájárulása szükséges.');
    $lock = @fopen(__DIR__ . '/../admin-data/master-ads.lock', 'c');
    if (!$lock || !flock($lock, LOCK_EX)) {
        if ($lock) fclose($lock);
        throw new RuntimeException('A hirdetések zárolása nem sikerült.');
    }
    try {
        $items = masterAdsPanelRead();
        $index = null;
        foreach ($items as $key => $item) if ($item['id'] === $id) $index = $key;
        if ($id && $index === null) throw new RuntimeException('A hirdetés nem található.');
        if (count($items) >= 5000 && $index === null) throw new RuntimeException('A hirdetési tárhely megtelt.');
        $old = $index === null ? [] : $items[$index];
        $categoryKey = $input['categoryKey'] ?? ($old['categoryKey'] ?? '');
        if (!is_string($categoryKey)) throw new RuntimeException('Érvénytelen B2B-kategória.');
        $categoryKey = trim($categoryKey);
        $categoryMeta = [];
        if ($categoryKey !== '') {
            if ($categoryKey === ($old['categoryKey'] ?? '')) {
                $categoryMeta = array_intersect_key($old, array_flip(['categoryKey', 'categoryName', 'categoryGroup']));
                $data['type'] = $old['type'];
            } else {
                try { $category = MasterB2BCatalog::category($categoryKey); }
                catch (Throwable $error) { throw new RuntimeException('A központi B2B-kategóriatár nem érhető el, vagy a kategória érvénytelen.'); }
                $categoryMeta = ['categoryKey' => $category['seed_key'], 'categoryName' => $category['name'], 'categoryGroup' => $category['main_block']];
                $data['type'] = $category['ad_type'];
            }
        } elseif (isset($old['categoryKey']) || (!$id && PremiumShopCatalog::configured())) {
            throw new RuntimeException('Válasszon B2B-kategóriát az új hirdetéshez; meglévő B2B-kategória nem távolítható el.');
        }
        if (!masterAdsAccountExists($data['ownerEmail'])) throw new RuntimeException('A hirdetést valódi, jóváhagyott mesterhez kell kapcsolni.');
        masterAdsAssertQuota($items, $data['ownerEmail'], $id);
        $ad = [
            'id' => $id ?: (max(array_column($items, 'id') ?: [0]) + 1),
            'type' => $data['type'], 'title' => $data['title'], 'description' => $data['description'],
            'name' => $data['name'], 'city' => $data['city'], 'email' => $data['email'],
            'phone' => $data['phone'], 'ownerEmail' => $data['ownerEmail'],
            'consent' => true, 'ownerConfirmed' => true,
            'status' => 'pending', 'createdAt' => $old['createdAt'] ?? gmdate('c'),
        ];
        $ad = array_merge($ad, $categoryMeta);
        if (isset($old['ownerAccountId']) && strcasecmp($old['ownerEmail'], $data['ownerEmail']) === 0) $ad['ownerAccountId'] = $old['ownerAccountId'];
        foreach (['expiresAt', 'logoUrl', 'imageUrl'] as $field) {
            if ($data[$field] !== '') $ad[$field] = $data[$field];
        }
        if ($index === null) $items[] = $ad;
        else $items[$index] = $ad;
        if (!masterAdsPanelWrite($items)) throw new RuntimeException('A hirdetés mentése sikertelen.');
        return 'A hirdetés moderálásra vár. Nem jelent meg automatikusan a nyilvános oldalon.';
    } finally {
        flock($lock, LOCK_UN);
        fclose($lock);
    }
}

function masterAdsPanelSavePackage(array $input, bool $isMainAdmin): string
{
    if (!$isMainAdmin) throw new RuntimeException('Csomagadatot csak a főadmin módosíthat.');
    $email = strtolower(trim(is_string($input['packageEmail'] ?? null) ? $input['packageEmail'] : ''));
    $tier = $input['packageTier'] ?? null;
    $start = $input['packageStart'] ?? null;
    $end = $input['packageEnd'] ?? null;
    if (!filter_var($email, FILTER_VALIDATE_EMAIL) || !masterAdsAccountExists($email)) {
        throw new RuntimeException('A megadott e-mail-címhez nincs jóváhagyott mesterfiók.');
    }
    if (!in_array($tier, ['none', 'minimalista', 'profi', 'maximalista'], true)) {
        throw new RuntimeException('Érvénytelen csomagszint.');
    }
    if ($tier !== 'none' && (!masterAdsDate($start) || !masterAdsDate($end) || $end < $start)) {
        throw new RuntimeException('Adjon meg érvényes csomagkezdést és -lejáratot.');
    }
    $file = __DIR__ . '/../admin-data/master-packages.json';
    // Same lock as insertion/moderation: a tier change cannot race a quota check.
    $lock = @fopen(__DIR__ . '/../admin-data/master-ads.lock', 'c');
    if (!$lock || !flock($lock, LOCK_EX)) {
        if ($lock) fclose($lock);
        throw new RuntimeException('A csomagadat zárolása nem sikerült.');
    }
    try {
        $packages = masterAdsReadList($file);
        $packages = array_values(array_filter($packages, static function ($item) use ($email) {
            return !is_array($item) || !is_string($item['email'] ?? null)
                || strcasecmp($item['email'], $email) !== 0;
        }));
        if ($tier !== 'none') {
            $packages[] = ['email' => $email, 'tier' => $tier, 'startsAt' => $start,
                'endsAt' => $end, 'updatedAt' => gmdate('c')];
        }
        if (!masterAdsPanelWriteFile($file, $packages)) throw new RuntimeException('A csomagadat mentése sikertelen.');
        return $tier === 'none' ? 'A mester csomagjogosultsága törölve; hirdetése azonnal eltűnik a nyilvános listából.'
            : 'A mesterfiók csomagadata mentve. A hirdetések közzétételi jogosultságát a rendszer automatikusan újraellenőrzi.';
    } finally {
        flock($lock, LOCK_UN);
        fclose($lock);
    }
}

function masterAdsPanelWriteFile(string $file, array $items): bool
{
    $json = json_encode($items, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE);
    if ($json === false) return false;
    $temp = @tempnam(dirname($file), 'master-packages-');
    if ($temp === false) return false;
    $ok = @file_put_contents($temp, $json) === strlen($json)
        && @chmod($temp, 0640) && @rename($temp, $file);
    if (!$ok) @unlink($temp);
    return $ok;
}

function renderMasterAdsPanel(string $csrf): void
{
    $items = masterAdsPanelRead();
    $editId = filter_var($_GET['edit'] ?? null, FILTER_VALIDATE_INT, ['options' => ['min_range' => 1]]);
    if ($_SERVER['REQUEST_METHOD'] === 'POST' && ($_POST['master_ads_action'] ?? '') === 'save' && $GLOBALS['msgType'] === 'danger') {
        $editId = filter_var($_POST['master_ads_id'] ?? null, FILTER_VALIDATE_INT, ['options' => ['min_range' => 1]]);
    }
    $editing = null;
    foreach ($items as $item) if ($item['id'] === $editId) $editing = $item;
    $form = ($_SERVER['REQUEST_METHOD'] === 'POST' && ($_POST['master_ads_action'] ?? '') === 'save' && $GLOBALS['msgType'] === 'danger')
        ? $_POST : ($editing ?? []);
    $filter = $_GET['filter'] ?? 'pending';
    if (!in_array($filter, ['pending', 'approved', 'rejected', 'all'], true)) $filter = 'pending';
    $counts = ['pending' => 0, 'approved' => 0, 'rejected' => 0];
    foreach ($items as $item) $counts[$item['status']]++;
    $shown = array_values(array_filter($items, static function ($item) use ($filter) {
        return $filter === 'all' || $item['status'] === $filter;
    }));
    $labels = [
        'team' => 'Csapatot keres / kínál',
        'accommodation' => 'Szállás',
        'events' => 'Esemény',
        'tools' => 'Szerszám / eszköz',
        'premises' => 'Telephely / iroda / raktár',
        'business' => 'Céges könyvelés / jog / finanszírozás',
    ];
    $statusLabels = ['pending' => '⏳ Moderálásra vár', 'approved' => '✅ Jóváhagyva – nyilvános', 'rejected' => '❌ Elutasítva – nem nyilvános'];
    $packages = masterAdsReadList(__DIR__ . '/../admin-data/master-packages.json');
    $accounts = masterAdsReadList(__DIR__ . '/../data/masters.json');
    try { $b2bCategories = MasterB2BCatalog::categories(); }
    catch (Throwable $error) { $b2bCategories = []; }
?>
<div class="topbar">
  <h5 class="mb-0 fw-black" style="color:var(--navy)">📌 Szakember hirdetések</h5>
  <a href="/szakember-hirdetesek" target="_blank" rel="noopener noreferrer" class="btn btn-sm btn-outline-secondary">Nyilvános hirdetőtábla ↗</a>
</div>
<div class="alert alert-info">Profi csomagban 3, Maximalista csomagban 15 hirdetés foglalhat helyet; a moderálásra váró és nyilvános hirdetés együtt számít. A csomagjogosultságot feladáskor, jóváhagyáskor és nyilvános lekéréskor ellenőrizzük. A mesterek saját hirdetéseiket kezelhetik; a főadmin továbbra is szerkeszthet és moderálhat.</div>
<?php if (isAdmin()): ?>
<section class="form-card mb-4" aria-label="Mesterfiók csomagadatának kezelése">
  <h5 class="fw-bold">Mesterfiók csomagja</h5>
  <p class="small text-muted">A csomagot csak tényleges jogosultság ellenőrzése után rögzítse. A korábbi fiókoknak alapból nincs hirdetési jogosultságuk. A „Nincs / visszavonás” választás azonnal leállítja a már jóváhagyott hirdetések nyilvános megjelenését is.</p>
  <form method="post" action="?tab=master-ads" class="row g-3">
    <input type="hidden" name="csrf_token" value="<?= h($csrf) ?>">
    <input type="hidden" name="master_ads_action" value="save-package">
    <div class="col-md-6"><label class="form-label fw-bold" for="package-email">Jóváhagyott mester e-mailje</label>
      <select name="packageEmail" id="package-email" class="form-select" required>
        <option value="">Válasszon mestert</option>
        <?php foreach ($accounts as $account): if (!is_array($account) || !filter_var($account['email'] ?? null, FILTER_VALIDATE_EMAIL) || ($account['isApproved'] ?? true) !== true) continue; ?>
        <option value="<?= h($account['email']) ?>"><?= h($account['name'] ?? 'Mester') ?> – <?= h($account['email']) ?></option>
        <?php endforeach; ?>
      </select>
    </div>
    <div class="col-md-6"><label class="form-label fw-bold" for="package-tier">Csomag</label>
      <select name="packageTier" id="package-tier" class="form-select" required>
        <option value="none">Nincs / visszavonás</option><option value="minimalista">Minimalista</option><option value="profi">Profi</option><option value="maximalista">Maximalista</option>
      </select>
    </div>
    <div class="col-md-6"><label class="form-label fw-bold" for="package-start">Csomag kezdete</label><input id="package-start" name="packageStart" type="date" class="form-control"></div>
    <div class="col-md-6"><label class="form-label fw-bold" for="package-end">Csomag lejárata</label><input id="package-end" name="packageEnd" type="date" class="form-control"></div>
    <div class="col-12"><button type="submit" class="btn btn-outline-primary">Csomag mentése</button></div>
  </form>
  <?php if ($packages): ?>
  <div class="mt-4 border-top pt-3 small"><strong>Tárolt csomagadatok</strong>
    <?php foreach ($packages as $package): if (!is_array($package)) continue; ?>
    <div class="py-1"><?= h($package['email'] ?? '') ?> · <?= h($package['tier'] ?? '') ?> · <?= h($package['startsAt'] ?? '') ?> – <?= h($package['endsAt'] ?? '') ?></div>
    <?php endforeach; ?>
  </div>
  <?php endif; ?>
</section>
<section class="form-card mb-4" aria-label="Mesterhirdetés létrehozása vagy szerkesztése">
  <div class="mb-3">
    <label class="form-label fw-bold" for="ad-b2b-category">B2B-kategória — központi SQL</label>
    <select id="ad-b2b-category" name="categoryKey" form="master-ad-editor" class="form-select" <?= !$b2bCategories ? 'disabled' : '' ?>>
      <option value=""><?= $b2bCategories ? 'Válasszon kategóriát' : 'A központi SQL-kategóriatár nem érhető el' ?></option>
      <?php $b2bGroup = ''; foreach ($b2bCategories as $b2bCategory): ?>
        <?php if ($b2bGroup !== $b2bCategory['main_block']): ?>
          <?php if ($b2bGroup !== ''): ?></optgroup><?php endif; ?>
          <optgroup label="<?= h($b2bCategory['main_block']) ?>"><?php $b2bGroup = $b2bCategory['main_block']; ?>
        <?php endif; ?>
        <option value="<?= h($b2bCategory['seed_key']) ?>" <?= ($form['categoryKey'] ?? '') === $b2bCategory['seed_key'] ? 'selected' : '' ?>><?= h($b2bCategory['name']) ?></option>
      <?php endforeach; if ($b2bGroup !== ''): ?></optgroup><?php endif; ?>
    </select>
    <?php if (!$b2bCategories): ?>
      <p class="small text-muted">A 60 új B2B-kategória az éles központi SQL-bekötésre vár. A régi főcsoportos hirdetéskezelés megmarad; a rendszer nem pótolja a kategóriákat kitalált listával.</p>
    <?php endif; ?>
  </div>
  <h5 class="fw-bold"><?= $editing ? 'Hirdetés szerkesztése #' . (int)$editing['id'] : 'Új hirdetés létrehozása' ?></h5>
  <p class="small text-muted">Módosításkor a korábban jóváhagyott hirdetés is visszakerül moderálásra. A feladás dátumát a rendszer állítja be.</p>
   <form id="master-ad-editor" method="post" action="?tab=master-ads&filter=pending" class="row g-3">
    <input type="hidden" name="csrf_token" value="<?= h($csrf) ?>">
    <input type="hidden" name="master_ads_id" value="<?= (int)($editing['id'] ?? 0) ?>">
    <input type="hidden" name="master_ads_action" value="save">
    <div class="col-md-6"><label class="form-label fw-bold" for="ad-type">Téma</label>
      <select id="ad-type" name="type" class="form-select" required>
        <?php foreach ($labels as $value => $label): ?><option value="<?= h($value) ?>" <?= ($form['type'] ?? '') === $value ? 'selected' : '' ?>><?= h($label) ?></option><?php endforeach; ?>
      </select>
    </div>
    <div class="col-md-6"><label class="form-label fw-bold" for="ad-owner-email">Jóváhagyott mester fiókjának e-mailje</label><input id="ad-owner-email" type="email" name="ownerEmail" class="form-control" required maxlength="254" value="<?= h($form['ownerEmail'] ?? '') ?>"></div>
    <div class="col-12"><label class="form-label fw-bold" for="ad-title">Hirdetés címe</label><input id="ad-title" name="title" class="form-control" required minlength="2" maxlength="120" value="<?= h($form['title'] ?? '') ?>"></div>
    <div class="col-12"><label class="form-label fw-bold" for="ad-description">Leírás</label><textarea id="ad-description" name="description" class="form-control" required minlength="10" maxlength="3000" rows="5"><?= h($form['description'] ?? '') ?></textarea></div>
    <div class="col-md-6"><label class="form-label fw-bold" for="ad-name">Hirdető neve</label><input id="ad-name" name="name" class="form-control" required maxlength="100" value="<?= h($form['name'] ?? '') ?>"></div>
    <div class="col-md-6"><label class="form-label fw-bold" for="ad-city">Város / helyszín</label><input id="ad-city" name="city" class="form-control" required maxlength="100" value="<?= h($form['city'] ?? '') ?>"></div>
    <div class="col-md-6"><label class="form-label fw-bold" for="ad-email">Nyilvános kapcsolati e-mail</label><input id="ad-email" type="email" name="email" class="form-control" required maxlength="254" value="<?= h($form['email'] ?? '') ?>"></div>
    <div class="col-md-6"><label class="form-label fw-bold" for="ad-phone">Nyilvános telefonszám</label><input id="ad-phone" type="tel" name="phone" class="form-control" required maxlength="35" value="<?= h($form['phone'] ?? '') ?>"></div>
    <div class="col-md-6"><label class="form-label fw-bold" for="ad-expires">Hirdetés lejárata (opcionális)</label><input id="ad-expires" type="date" name="expiresAt" class="form-control" value="<?= h($form['expiresAt'] ?? '') ?>"></div>
    <div class="col-md-6"><label class="form-label fw-bold" for="ad-logo">Hirdető logója: helyi kép útvonala</label><input id="ad-logo" name="logoUrl" class="form-control" placeholder="/images/logom.png" value="<?= h($form['logoUrl'] ?? '') ?>"></div>
    <div class="col-md-6"><label class="form-label fw-bold" for="ad-image">Hirdetés képe: helyi kép útvonala</label><input id="ad-image" name="imageUrl" class="form-control" placeholder="/images/hirdetes.jpg" value="<?= h($form['imageUrl'] ?? '') ?>"></div>
    <div class="col-12 form-check ms-3"><input id="ad-consent" type="checkbox" class="form-check-input" name="consent" value="1" required <?= !empty($form['consent']) ? 'checked' : '' ?>><label for="ad-consent" class="form-check-label">A hirdető hozzájárult az e-mail, telefon és név nyilvános megjelenítéséhez.</label></div>
    <div class="col-12 d-flex gap-2"><button type="submit" class="btn btn-primary">Mentés moderálásra</button><?php if ($editing): ?><a class="btn btn-outline-secondary" href="?tab=master-ads">Szerkesztés bezárása</a><?php endif; ?></div>
  </form>
</section>
<?php endif; ?>
<details class="form-card mb-4">
<summary class="fw-bold mb-3">Nem valódi próbahirdetés megtekintése</summary>
<article aria-label="Próbahirdetés adminisztrátori előnézete">
  <div class="d-flex justify-content-between align-items-start gap-2 flex-wrap mb-3">
    <div><span class="badge bg-info text-dark">PRÓBA – nem valódi hirdetés</span> <span class="badge bg-secondary">Csapatot keres / kínál</span></div>
    <span class="text-muted small">Nem szerepel az adatbázisban, nem hagyható jóvá</span>
  </div>
  <div class="d-flex flex-wrap gap-3 align-items-center mb-3">
    <div style="background:#0f1f4a;color:#fff;padding:8px 12px;border-radius:4px;font-weight:900"><span style="color:#f97316">SZAK</span>MESTER<span style="font-size:10px">.HU</span></div>
    <strong>Szakmester.hu · Hirdetői logó</strong>
  </div>
  <img src="/images/master-ads-community.jpg" alt="Szakemberek közösen terveznek egy műhelyben – próbahirdetés képe" style="width:100%;max-width:540px;max-height:260px;object-fit:cover;border-radius:5px;margin-bottom:16px">
  <h5 class="fw-bold">Csatlakozzon a Szakmester.hu közösségéhez!</h5>
  <p class="mb-3" style="white-space:pre-wrap">Szeretné, hogy többen megismerjék a munkáját, és új szakmai kapcsolatokat építene? A Szakmester.hu közösségében a mesterek bemutathatják szakértelmüket és egymásra találhatnak a következő feladathoz.

Ez a hirdetés kizárólag a megjelenést szemlélteti; jelenleg nem fogadunk jelentkezést ezen a kártyán.</p>
  <div class="row small g-2">
    <div class="col-md-6"><strong>Hirdető:</strong> Szakmester.hu</div>
    <div class="col-md-6"><strong>Helyszín:</strong> Országos / online</div>
    <div class="col-md-6"><strong>Feladva (minta):</strong> <?= h(date('Y. m. d.')) ?></div>
    <div class="col-md-6"><strong>Lejárat (minta):</strong> <?= h(date('Y. m. d.', strtotime('+30 days'))) ?></div>
    <div class="col-md-6"><strong>E-mail:</strong> info@szakmester.hu</div>
    <div class="col-md-6"><strong>Telefon:</strong> +36 30 654 7123</div>
    <div class="col-md-6"><strong>Állapot:</strong> Csak előnézet, nem nyilvános rekord</div>
  </div>
</article>
</details>
<div class="d-flex gap-2 mb-3 flex-wrap">
  <a href="?tab=master-ads&filter=pending" class="btn btn-sm <?= $filter === 'pending' ? 'btn-warning fw-bold' : 'btn-outline-secondary' ?>">⏳ Várakozik (<?= $counts['pending'] ?>)</a>
  <a href="?tab=master-ads&filter=approved" class="btn btn-sm <?= $filter === 'approved' ? 'btn-success fw-bold' : 'btn-outline-secondary' ?>">✅ Jóváhagyott (<?= $counts['approved'] ?>)</a>
  <a href="?tab=master-ads&filter=rejected" class="btn btn-sm <?= $filter === 'rejected' ? 'btn-danger fw-bold' : 'btn-outline-secondary' ?>">❌ Elutasított (<?= $counts['rejected'] ?>)</a>
  <a href="?tab=master-ads&filter=all" class="btn btn-sm <?= $filter === 'all' ? 'btn-dark fw-bold' : 'btn-outline-secondary' ?>">📋 Összes (<?= count($items) ?>)</a>
</div>
<?php if (!$shown): ?>
  <div class="alert alert-light border">Nincs ebben az állapotban mesterhirdetés.</div>
<?php else: foreach (array_reverse($shown) as $ad): ?>
  <article class="form-card mb-3">
    <div class="d-flex justify-content-between align-items-start gap-2 flex-wrap mb-3">
      <div>
        <span class="badge <?= $ad['status'] === 'pending' ? 'bg-warning text-dark' : ($ad['status'] === 'approved' ? 'bg-success' : 'bg-danger') ?>"><?= h($statusLabels[$ad['status']]) ?></span>
        <span class="badge bg-secondary"><?= h($labels[$ad['type'] ?? ''] ?? ($ad['type'] ?? 'Ismeretlen típus')) ?></span>
        <span class="text-muted small">#<?= (int)$ad['id'] ?> · Beküldve: <?= h($ad['createdAt'] ?? '—') ?></span>
      </div>
       <?php if ($ad['status'] === 'approved' && masterAdsEligible($ad, $accounts, $packages) && in_array($ad['id'], array_slice(masterAdsReservations($items, $ad['ownerEmail']), 0, masterAdsLimit($ad['ownerEmail'], $packages)), true) && (!isset($ad['expiresAt']) || $ad['expiresAt'] >= gmdate('Y-m-d'))): ?><span class="text-success fw-bold">Nyilvánosan látható</span><?php else: ?><span class="text-muted">Nem nyilvános<?= $ad['status'] === 'approved' ? ' – nincs aktuális csomagkeret, vagy a hirdetés lejárt' : '' ?></span><?php endif; ?>
    </div>
    <h5 class="fw-bold"><?= h($ad['title'] ?? '') ?></h5>
    <?php if (!empty($ad['logoUrl']) && preg_match('~^/images/[a-zA-Z0-9/_-]+\.(?:png|jpe?g|webp)$~', $ad['logoUrl'])): ?>
      <img src="<?= h($ad['logoUrl']) ?>" alt="<?= h($ad['name']) ?> logója" style="max-width:130px;max-height:70px;object-fit:contain;margin-bottom:12px">
    <?php endif; ?>
    <?php if (!empty($ad['imageUrl']) && preg_match('~^/images/[a-zA-Z0-9/_-]+\.(?:png|jpe?g|webp)$~', $ad['imageUrl'])): ?>
      <img src="<?= h($ad['imageUrl']) ?>" alt="Hirdetés képe" style="width:100%;max-width:540px;max-height:260px;object-fit:cover;border-radius:5px;margin-bottom:16px">
    <?php endif; ?>
    <p class="mb-3" style="white-space:pre-wrap"><?= h($ad['description'] ?? '') ?></p>
    <div class="row small g-2 mb-3">
      <div class="col-md-6"><strong>Név:</strong> <?= h($ad['name'] ?? '') ?></div>
      <div class="col-md-6"><strong>Város:</strong> <?= h($ad['city'] ?? '') ?></div>
      <div class="col-md-6"><strong>Email:</strong> <a href="mailto:<?= h($ad['email'] ?? '') ?>"><?= h($ad['email'] ?? '') ?></a></div>
      <div class="col-md-6"><strong>Telefon:</strong> <?= h($ad['phone'] ?? '') ?></div>
      <div class="col-md-6"><strong>Mesterfiók e-mailje:</strong> <?= h($ad['ownerEmail'] ?? 'Nincs igazolva') ?></div>
      <div class="col-md-6"><strong>Aktív Profi / Maximalista csomag:</strong> <?= masterAdsEligible($ad, $accounts, $packages) ? 'Igen' : 'Nem' ?></div>
      <div class="col-md-6"><strong>Lejárat:</strong> <?= h($ad['expiresAt'] ?? 'Nincs megadva') ?></div>
      <div class="col-md-6"><strong>Tulajdonjog megerősítve:</strong> <?= !empty($ad['ownerConfirmed']) ? 'Igen' : 'Nem' ?></div>
      <div class="col-md-6"><strong>Nyilvános kapcsolatfelvételi hozzájárulás:</strong> <?= !empty($ad['consent']) ? 'Igen' : 'Nem' ?></div>
    </div>
    <div class="d-flex gap-2 flex-wrap">
      <?php if (isAdmin()): ?><a href="?tab=master-ads&filter=<?= h($filter) ?>&edit=<?= (int)$ad['id'] ?>" class="btn btn-outline-primary btn-sm">✏️ Átnézés / szerkesztés</a><?php endif; ?>
      <?php if ($ad['status'] !== 'approved'): ?>
      <form method="post" action="?tab=master-ads&filter=<?= h($filter) ?>">
        <input type="hidden" name="csrf_token" value="<?= h($csrf) ?>"><input type="hidden" name="master_ads_id" value="<?= (int)$ad['id'] ?>">
        <button class="btn btn-success btn-sm" name="master_ads_action" value="approve">✅ Jóváhagyás</button>
      </form>
      <?php endif; ?>
      <?php if ($ad['status'] !== 'rejected'): ?>
      <form method="post" action="?tab=master-ads&filter=<?= h($filter) ?>">
        <input type="hidden" name="csrf_token" value="<?= h($csrf) ?>"><input type="hidden" name="master_ads_id" value="<?= (int)$ad['id'] ?>">
        <button class="btn btn-outline-danger btn-sm" name="master_ads_action" value="reject">❌ Elutasítás</button>
      </form>
      <?php endif; ?>
      <form method="post" action="?tab=master-ads&filter=<?= h($filter) ?>" onsubmit="return confirm('Biztosan törli ezt a hirdetést?')">
        <input type="hidden" name="csrf_token" value="<?= h($csrf) ?>"><input type="hidden" name="master_ads_id" value="<?= (int)$ad['id'] ?>">
        <button class="btn btn-outline-secondary btn-sm" name="master_ads_action" value="delete">🗑️ Törlés</button>
      </form>
    </div>
  </article>
<?php endforeach; endif;
}