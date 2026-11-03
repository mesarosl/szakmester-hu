<?php
declare(strict_types=1);

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
if (!function_exists('isAdmin') || !isAdmin() || (getAuthUser()['role'] ?? '') !== 'admin') {
    http_response_code(403);
    exit('A rendszervédelemhez tulajdonosi főadmin-belépés szükséges.');
}
require_once __DIR__.'/../php/platform-heart/core.php';
header('Cache-Control: private, no-store');
$heart = new PlatformHeart(dirname(__DIR__));
$heartCsrf = hash_hmac('sha256', 'szakmester-platform-heart-v1', (string)($_COOKIE[AUTH_COOKIE] ?? ''));
$heartNotice = '';
$heartError = '';
if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'POST' && isset($_POST['heart_action'])) {
    try {
        if (!is_string($_POST['heart_csrf'] ?? null) || !hash_equals($heartCsrf, $_POST['heart_csrf'])) throw new RuntimeException('A biztonsági azonosító lejárt.');
        $origin = (string)($_SERVER['HTTP_ORIGIN'] ?? '');
        if ($origin !== '' && $origin !== SITE_URL) throw new RuntimeException('Másik oldalról érkező módosítás nem engedélyezett.');
        $action = (string)$_POST['heart_action'];
        if ($action === 'capture') {
            $heart->captureReference(trim((string)($_POST['heart_reason'] ?? '')));
        } elseif ($action === 'approve') {
            $heart->approve((string)($_POST['heart_id'] ?? ''), (string)($_POST['heart_confirmation'] ?? ''));
        } elseif ($action === 'reject') {
            $heart->reject((string)($_POST['heart_id'] ?? ''));
        } elseif ($action === 'check') {
            $heart->status(true);
        } else throw new InvalidArgumentException('Ismeretlen művelet.');
        header('Location: ?tab=platform-heart&heart_saved=1', true, 303); exit;
    } catch (Throwable $error) {
        http_response_code(400);
        $heartError = $error->getMessage();
    }
}
if (isset($_GET['heart_saved'])) $heartNotice = 'A művelet sikeresen befejeződött.';
try { $heartStatus = $heart->status(); $heartActive = $heart->active(); $heartPending = $heart->pending(); $heartHistory = $heart->history(); }
catch (Throwable $error) { $heartError = $error->getMessage(); $heartStatus = ['state'=>'check-error','changes'=>[],'protectedFiles'=>0]; $heartActive = null; $heartPending = []; $heartHistory = []; }
