<?php
declare(strict_types=1);

// There are intentionally no issued codes and no allow branch.
// Run before account modules, email delivery or stores are opened.
function registrationAccessDeny(): never
{
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store, private');
    header('X-Content-Type-Options: nosniff');
    http_response_code(403);
    echo json_encode([
        'ok' => false,
        'code' => 'REGISTRATION_CODE_INVALID',
        'error' => 'Für die Registrierung ist ein gültiger Registrierungscode erforderlich.',
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

$registrationScript = basename((string)($_SERVER['SCRIPT_FILENAME'] ?? ''));
$registrationAction = is_string($_GET['action'] ?? null) ? $_GET['action'] : '';
$registrationType = is_string($_GET['type'] ?? null) ? trim($_GET['type']) : '';
if ($registrationScript === 'registration-access.php'
    || ($registrationScript === 'submit.php' && str_starts_with($registrationType, 'register-'))
    || ($registrationScript === 'worker-account.php' && in_array($registrationAction, ['register', 'verify'], true))
    || ($registrationScript === 'master-onboarding.php' && in_array($registrationAction, ['start', 'complete'], true))) {
    registrationAccessDeny();
}
