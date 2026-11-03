<?php
declare(strict_types=1);

// Outside the owner-approved HU launch, no access codes have been issued.
// Run before account modules, email delivery or stores are opened.

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
function registrationAccessDeny(): never
{
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store, private');
    header('X-Content-Type-Options: nosniff');
    http_response_code(403);
    echo json_encode([
        'ok' => false,
        'code' => 'REGISTRATION_CODE_INVALID',
        'error' => 'A regisztrációhoz érvényes regisztrációs kód szükséges.',
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

$registrationScript = basename((string)($_SERVER['SCRIPT_FILENAME'] ?? ''));
$registrationAction = is_string($_GET['action'] ?? null) ? $_GET['action'] : '';
$registrationType = is_string($_GET['type'] ?? null) ? trim($_GET['type']) : '';
// HU no longer requires a prelaunch code. Account/session checks remain in
// the actual handlers; the worker review queue still requires verified identity.
if (in_array(strtolower((string)($_SERVER['HTTP_HOST'] ?? '')), ['szakmester.hu', 'www.szakmester.hu'], true)) {
    if ($registrationScript === 'submit.php' && str_starts_with($registrationType, 'register-')) {
        require_once __DIR__.'/hu-live-launch.php';
        if ($registrationType === 'register-worker') huLiveLaunchWorkerAuthorize();
        else {
            $roles = $registrationType === 'register-master' ? ['master'] : ['megrendelo'];
            if (!huLiveLaunchAccount($roles)) {
                header('Content-Type: application/json; charset=utf-8');
                header('Cache-Control: no-store, private');
                http_response_code(401);
                echo json_encode(['error'=>'Először igazolja e-mail-címét, és lépjen be a megfelelő fiókba. Regisztrációs hozzáférési kód nem szükséges.'], JSON_UNESCAPED_UNICODE);
                exit;
            }
            if (!workerAccountSameOriginRequest() || !workerValidCsrf((string)($_SERVER['HTTP_X_CSRF_TOKEN'] ?? ''))) {
                header('Content-Type: application/json; charset=utf-8');
                header('Cache-Control: no-store, private');
                http_response_code(403);
                echo json_encode(['error'=>'A beküldési munkamenet lejárt. Frissítse az oldalt.'], JSON_UNESCAPED_UNICODE);
                exit;
            }
        }
    }
    return;
}
if ($registrationScript === 'registration-access.php'
    || ($registrationScript === 'submit.php' && str_starts_with($registrationType, 'register-'))
    || ($registrationScript === 'worker-account.php' && in_array($registrationAction, ['register', 'verify'], true))
    || ($registrationScript === 'master-onboarding.php' && in_array($registrationAction, ['start', 'complete'], true))) {
    require_once __DIR__.'/hu-live-launch.php';
    // A verified worker submits only to the existing authenticated review queue.
    // Never restore unauthenticated password/account creation endpoints.
    if ($registrationScript === 'submit.php' && $registrationType === 'register-worker'
        && huLiveLaunchEnabled()) {
        huLiveLaunchWorkerAuthorize();
        return;
    }
    registrationAccessDeny();
}
