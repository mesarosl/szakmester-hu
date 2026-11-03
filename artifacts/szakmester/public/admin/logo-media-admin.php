<?php
declare(strict_types=1);

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
$logoUser = function_exists('getAuthUser') ? getAuthUser() : null;
if (!$logoUser || !in_array($logoUser['role'] ?? null, ['admin', 'moderator'], true)) {
    http_response_code(403);
    exit('A logótár csak főadminnak és aktív moderátornak érhető el.');
}
require_once dirname(__DIR__) . '/services/LogoFactory.php';
$logoActiveContext = SloganEngine::active();
$logoFactory = new LogoFactory(null, null, $logoActiveContext['host'],
    (string)($_SERVER['REQUEST_URI'] ?? ''));
$logoGenerationError = '';
try {
    $logoFactory->generateAll();
} catch (Throwable $e) {
    $logoGenerationError = 'A logók automatikus ellenőrzése/generálása nem sikerült. A hiányzó fájl nem tölthető le; kérje a rendszergazda ellenőrzését.';
}
$logoAdminPath = (string)(parse_url((string)($_SERVER['REQUEST_URI'] ?? '/admin/index.php'), PHP_URL_PATH) ?? '');
$logoPublicRelative = preg_match('~/admin/(?!index\.php(?:/|$))[^/]+(?:/|$)~', $logoAdminPath) ? '../../' : '../';
$logoAssetBaseUrl = $logoPublicRelative . 'assets/logos/';
$logoAssets = $logoFactory->assets($logoAssetBaseUrl);
?>
<div data-logo-factory-gd="<?= extension_loaded('gd') ? 'yes' : 'no' ?>" data-logo-factory-freetype="<?= function_exists('imagettftext') ? 'yes' : 'no' ?>">
<?php if ($logoGenerationError): ?>
<p role="alert"><?= htmlspecialchars($logoGenerationError, ENT_QUOTES, 'UTF-8') ?></p>
<?php endif; ?>
<?php require __DIR__ . '/logo-media-panel.php'; ?>
</div>
