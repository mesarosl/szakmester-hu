<?php
// Included only inside the authenticated, main-admin analytics tab.
if (!isset($analyticsHistory) || !function_exists('isAdmin') || !isAdmin()) {
    http_response_code(403);
    exit;
}
$historySummary = szAnalyticsHistorySummary($analyticsHistory['events']);
$historyMonths = $historySummary['months'];
$historySelected = is_string($_GET['month'] ?? null) ? $_GET['month'] : '';
if (!isset($historyMonths[$historySelected])) $historySelected = (string)(array_key_first($historyMonths) ?? '');
?>
<div class="form-card mb-3" id="analytics-history" style="scroll-margin-top:20px">
  <h6 class="fw-black mb-2" style="color:var(--navy)">Havi előzmények – megőrzött látogatottság</h6>
  <p class="text-muted small">A korábbi és az újonnan rögzített oldalmegnyitások együtt, a mentések átfedéseit csak egyszer számolva. Ez az előzmény nem korlátozódik az utolsó 8000 eseményre vagy 30 napra.</p>
  <?php foreach ($analyticsHistory['warnings'] as $warning): ?>
    <div class="alert alert-warning"><?= h($warning) ?></div>
  <?php endforeach; ?>
  <?php if (!$historyMonths): ?>
    <p class="text-muted">Nincs elérhető megőrzött előzmény. Ez nem bizonyítja, hogy korábban nem volt látogató.</p>
  <?php else: ?>
    <div class="table-responsive">
      <table class="table table-sm">
        <thead><tr><th>Hónap</th><th>Oldalmegnyitás</th><th>Rögzített munkamenet</th><th>Megőrzött napok tartománya</th></tr></thead>
        <tbody>
        <?php foreach ($historyMonths as $month => $row): ?>
          <tr><td><a href="?tab=analytics&amp;month=<?= h($month) ?>#analytics-history"><?= h($month) ?></a></td><td><?= number_format($row['views'],0,',',' ') ?></td><td><?= number_format(count($row['sessions']),0,',',' ') ?></td><td><?= h($row['first']) ?> – <?= h($row['last']) ?></td></tr>
        <?php endforeach; ?>
        </tbody>
      </table>
    </div>
    <form method="get" class="d-flex flex-wrap align-items-center gap-2 mb-3">
      <input type="hidden" name="tab" value="analytics">
      <label for="analytics-history-month">Napi bontás hónapja</label>
      <select id="analytics-history-month" name="month" class="form-select form-select-sm" style="width:auto">
        <?php foreach ($historyMonths as $month => $row): ?><option value="<?= h($month) ?>"<?= $month === $historySelected ? ' selected' : '' ?>><?= h($month) ?></option><?php endforeach; ?>
      </select>
      <button class="btn btn-orange btn-sm" type="submit">Megjelenítés</button>
    </form>
    <p class="text-muted small">„—” = nincs megőrzött oldalmegnyitási adat erre a napra; nem állítjuk, hogy senki nem járt az oldalon. A mentésekből nem igazolható látogatásokat nem pótoljuk kitalált számokkal.</p>
    <div class="table-responsive" style="max-height:360px;overflow:auto">
      <table class="table table-sm"><thead><tr><th>Nap</th><th>Rögzített oldalmegnyitás</th></tr></thead><tbody>
      <?php
      $historyStart = new DateTimeImmutable($historySelected . '-01');
      $historyEnd = $historyStart->modify('last day of this month');
      for ($historyDay = $historyStart; $historyDay <= $historyEnd; $historyDay = $historyDay->modify('+1 day')):
          $historyDate = $historyDay->format('Y-m-d');
      ?>
        <tr><td><?= h($historyDate) ?></td><td><?= isset($historySummary['days'][$historyDate]) ? number_format($historySummary['days'][$historyDate],0,',',' ') : '—' ?></td></tr>
      <?php endfor; ?>
      </tbody></table>
    </div>
  <?php endif; ?>
</div>
