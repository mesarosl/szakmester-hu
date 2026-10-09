<?php
declare(strict_types=1);
// Private partial only: preserve the application's existing Field-Sales gate.
if (!function_exists('canDo') || !canDo('field-sales')) {
    http_response_code(404);
    exit;
}
require_once dirname(__DIR__) . '/services/SloganEngine.php';
$invitationSlogan = SloganEngine::active();
$invitationEscape = static fn(string $value): string =>
    htmlspecialchars($value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
?>
<footer class="field-sales-footer mt-4 text-center" data-field-sales-footer>
  <strong><?= $invitationEscape((string)($fieldSalesSiteName ?? '')) ?></strong>
  <p data-platform-slogan lang="<?= $invitationEscape($invitationSlogan['language']) ?>"><?= $invitationEscape($invitationSlogan['slogan']) ?></p>
</footer>
