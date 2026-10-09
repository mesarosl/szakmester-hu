<?php
declare(strict_types=1);
$logoUser = function_exists('getAuthUser') ? getAuthUser() : null;
if (!$logoUser || !in_array($logoUser['role'] ?? null, ['admin', 'moderator'], true)) {
    http_response_code(403);
    exit('A logótár csak főadminnak és aktív moderátornak érhető el.');
}
require_once dirname(__DIR__) . '/services/LogoFactory.php';
$logoFactory = new LogoFactory();
$logoGenerationError = '';
try {
    $logoFactory->generateAll();
} catch (Throwable $e) {
    $logoGenerationError = 'A logók automatikus ellenőrzése/generálása nem sikerült. A hiányzó fájl nem tölthető le; kérje a rendszergazda ellenőrzését.';
}
$logoAssets = $logoFactory->assets();
?>
<div data-logo-factory-gd="<?= extension_loaded('gd') ? 'yes' : 'no' ?>" data-logo-factory-freetype="<?= function_exists('imagettftext') ? 'yes' : 'no' ?>">
<?php if ($logoGenerationError): ?>
<p role="alert"><?= htmlspecialchars($logoGenerationError, ENT_QUOTES, 'UTF-8') ?></p>
<?php endif; ?>
<?php require __DIR__ . '/logo-media-panel.php'; ?>
</div>
