<?php
declare(strict_types=1);
// Do not remove existing private login. New registration has no issued codes.

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
if (($_GET['mode'] ?? '') === 'login') return;
require_once __DIR__.'/hu-live-launch.php';
if (huLiveLaunchEnabled()) {
    $script = basename((string)($_SERVER['SCRIPT_FILENAME'] ?? ''));
    if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'GET') {
        if ($script === 'munkakereso-jelentkezes.php' && huLiveLaunchAccount(['worker'])) return;
        $role = $script === 'munkakereso-jelentkezes.php' ? 'worker'
            : (($_GET['role'] ?? '') === 'megrendelo' ? 'megrendelo' : 'master');
        header('Cache-Control: no-store, private');
        header('Location: /registration.php?country=hu&role='.$role, true, 302);
        exit;
    }
    // The page itself does not grant account access; its APIs enforce it.
    return;
}
require_once __DIR__ . '/registration-access-gate.php';
if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'GET') registrationAccessDeny();
$host = preg_replace('/^www\./', '', strtolower((string)($_SERVER['HTTP_HOST'] ?? '')));
$languages = ['szakmester.hu'=>'hu', 'fachmeister.eu'=>'de', 'mojmajstor.eu'=>'hr', 'werkbijons.eu'=>'nl', 'masterbun.ro'=>'ro', 'dobrymistrz.pl'=>'pl', 'mastrolavoro.it'=>'it'];
$lang = $languages[$host] ?? 'hu';
$all = json_decode((string)file_get_contents(__DIR__ . '/registration-access-copy.json'), true);
$copy = $all[$lang] ?? $all['hu'];
function registrationPageEscape(string $value): string { return htmlspecialchars($value, ENT_QUOTES, 'UTF-8'); }
header('Content-Type: text/html; charset=utf-8');
header('Cache-Control: no-store, private');
header('X-Content-Type-Options: nosniff');
header('X-Robots-Tag: noindex, follow');
?>
<!doctype html>
<html lang="<?= registrationPageEscape($lang) ?>">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, follow">
<title><?= registrationPageEscape($copy['title']) ?></title>
<link rel="stylesheet" href="/css/public-launch-v1.css?v=public-code-gate-final-20261008">
<script defer src="/js/public-launch-v1.js?v=hu-open-543b883b7f92"></script>
</head>
<body>
<header><a href="/"><?= registrationPageEscape($host) ?></a></header>
<main>
<section><h1><?= registrationPageEscape($copy['title']) ?></h1>
<p><?= registrationPageEscape($copy['intro']) ?></p></section>
<noscript><p><?= registrationPageEscape($copy['error']) ?></p></noscript>
</main>
</body>
</html>
<?php exit;
