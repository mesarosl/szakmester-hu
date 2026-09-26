<?php
/**
 * Dedicated moderator panel for master-owned classified ads.
 * Shares the public endpoint's lock and protected admin-data JSON store.
 */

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
            || !in_array($item['type'], ['team', 'accommodation', 'events', 'tools'], true)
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

function renderMasterAdsPanel(string $csrf): void
{
    $items = masterAdsPanelRead();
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
    ];
    $statusLabels = ['pending' => '⏳ Moderálásra vár', 'approved' => '✅ Jóváhagyva – nyilvános', 'rejected' => '❌ Elutasítva – nem nyilvános'];
?>
<div class="topbar">
  <h5 class="mb-0 fw-black" style="color:var(--navy)">🛠️ Mesterhirdetések moderálása</h5>
</div>
<div class="alert alert-info">Ezeket a hirdetéseket mesterek saját tulajdonú csapat-, szállás-, esemény- vagy eszközhirdetésként küldték be. Jóváhagyás előtt semmilyen mező nem nyilvános.</div>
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
      <?php if ($ad['status'] === 'approved'): ?><span class="text-success fw-bold">Nyilvánosan látható</span><?php else: ?><span class="text-muted">Nem nyilvános</span><?php endif; ?>
    </div>
    <h5 class="fw-bold"><?= h($ad['title'] ?? '') ?></h5>
    <p class="mb-3" style="white-space:pre-wrap"><?= h($ad['description'] ?? '') ?></p>
    <div class="row small g-2 mb-3">
      <div class="col-md-6"><strong>Név:</strong> <?= h($ad['name'] ?? '') ?></div>
      <div class="col-md-6"><strong>Város:</strong> <?= h($ad['city'] ?? '') ?></div>
      <div class="col-md-6"><strong>Email:</strong> <a href="mailto:<?= h($ad['email'] ?? '') ?>"><?= h($ad['email'] ?? '') ?></a></div>
      <div class="col-md-6"><strong>Telefon:</strong> <?= h($ad['phone'] ?? '') ?></div>
      <div class="col-md-6"><strong>Tulajdonjog megerősítve:</strong> <?= !empty($ad['ownerConfirmed']) ? 'Igen' : 'Nem' ?></div>
      <div class="col-md-6"><strong>Nyilvános kapcsolatfelvételi hozzájárulás:</strong> <?= !empty($ad['consent']) ? 'Igen' : 'Nem' ?></div>
    </div>
    <div class="d-flex gap-2 flex-wrap">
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