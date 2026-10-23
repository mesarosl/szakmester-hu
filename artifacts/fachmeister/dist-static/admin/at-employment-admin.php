<?php
declare(strict_types=1);
// Included by the existing workers tab only. Direct access and all DE requests do nothing.
if (!defined('COUNTRY') || COUNTRY !== 'at' || !function_exists('loggedIn') || !loggedIn()
    || !function_exists('canDo') || !canDo('workers') || !function_exists('validAdminCsrf')) return;
require_once dirname(__DIR__) . '/php/at-employment-core.php';
$atEmploymentMessage = '';
$atEmploymentError = '';
$atEmploymentEscape = static fn($s) => htmlspecialchars((string)$s, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
try {
    atEmploymentHost();
    if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'POST' && isset($_POST['at_employment_action'])) {
        if (!validAdminCsrf()) throw new DomainException('Die Sicherheitsprüfung ist abgelaufen. Bitte laden Sie die Seite erneut.');
        $atEmploymentId = atEmploymentText($_POST, 'at_employment_id', 34, 34);
        $atEmploymentAction = atEmploymentText($_POST, 'at_employment_action', 1, 20);
        $atEmploymentVersion = atEmploymentText($_POST, 'at_employment_version', 64, 64);
        atEmploymentStore(static function (&$state) use ($atEmploymentId, $atEmploymentAction, $atEmploymentVersion): void {
            atEmploymentModerate($state, $atEmploymentId, $atEmploymentAction, $atEmploymentVersion, 'AT admin', time());
        }, true);
        $atEmploymentMessage = 'Der Status des Stelleninserats wurde aktualisiert.';
    }
    $atEmploymentRows = atEmploymentStore(static fn(&$state) => array_reverse(array_values(array_filter(
        $state['offers'], static fn($row) => is_array($row) && ($row['country'] ?? null) === 'AT'
    ))));
} catch (Throwable $e) {
    $atEmploymentError = $e instanceof DomainException || $e instanceof InvalidArgumentException
        ? $e->getMessage() : 'Die Stelleninserate sind derzeit nicht erreichbar. Vorhandene Daten wurden nicht überschrieben.';
    $atEmploymentRows = [];
}
$atEmploymentStatuses = ['pending' => 'Wartet auf Freigabe', 'approved' => 'Freigegeben', 'rejected' => 'Abgelehnt',
    'hidden' => 'Ausgeblendet', 'withdrawn' => 'Zurückgezogen'];
?>
<section class="card my-4" id="at-employment-admin" aria-labelledby="at-employment-admin-title">
  <div class="card-body">
    <h2 id="at-employment-admin-title" class="h5">Stelleninserate von Arbeitgebern</h2>
    <p>Diese Stelleninserate sind von Aufträgen in der Auftragsbörse getrennt.
      Öffentlich sind nur freigegebene, nicht abgelaufene und nicht zurückgezogene Inserate mit Zustimmung zur Veröffentlichung.</p>
    <?php if ($atEmploymentMessage): ?><p role="status" class="alert alert-success"><?= $atEmploymentEscape($atEmploymentMessage) ?></p><?php endif ?>
    <?php if ($atEmploymentError): ?><p role="alert" class="alert alert-danger"><?= $atEmploymentEscape($atEmploymentError) ?></p><?php endif ?>
    <?php if (!$atEmploymentRows && !$atEmploymentError): ?><p>Derzeit liegen keine Stelleninserate vor.</p><?php endif ?>
    <?php foreach ($atEmploymentRows as $atEmploymentRow): $atEmploymentStatus = $atEmploymentRow['status'] ?? 'pending'; ?>
      <article class="border p-3 mb-3">
        <h3 class="h6"><?= $atEmploymentEscape($atEmploymentRow['title']) ?> — <?= $atEmploymentEscape($atEmploymentRow['company']) ?></h3>
        <p><?= $atEmploymentEscape($atEmploymentRow['county'] . ' · ' . $atEmploymentRow['city']) ?> ·
          Offene Stellen: <?= (int)($atEmploymentRow['positions'] ?? 1) ?> ·
          Gültig bis: <?= $atEmploymentEscape($atEmploymentRow['expiresAt']) ?></p>
        <p><?= nl2br($atEmploymentEscape($atEmploymentRow['description'])) ?></p>
        <p>Öffentlicher Kontakt: <?= $atEmploymentEscape($atEmploymentRow['phone'] . ' ' . $atEmploymentRow['email']) ?></p>
        <p>Status: <strong><?= $atEmploymentEscape($atEmploymentStatuses[$atEmploymentStatus] ?? $atEmploymentStatus) ?></strong></p>
        <form method="post" action="?tab=workers#at-employment-admin" class="d-flex gap-2 flex-wrap">
          <input type="hidden" name="csrf_token" value="<?= $atEmploymentEscape($adminCsrfToken) ?>">
          <input type="hidden" name="at_employment_id" value="<?= $atEmploymentEscape($atEmploymentRow['id']) ?>">
          <input type="hidden" name="at_employment_version" value="<?= $atEmploymentEscape(atEmploymentVersion($atEmploymentRow)) ?>">
          <?php if ($atEmploymentStatus === 'pending'): ?>
            <button class="btn btn-success btn-sm" name="at_employment_action" value="approve">Freigeben</button>
            <button class="btn btn-outline-danger btn-sm" name="at_employment_action" value="reject">Ablehnen</button>
          <?php elseif ($atEmploymentStatus === 'approved'): ?>
            <button class="btn btn-outline-secondary btn-sm" name="at_employment_action" value="hide">Ausblenden</button>
          <?php endif ?>
        </form>
      </article>
    <?php endforeach ?>
  </div>
</section>
