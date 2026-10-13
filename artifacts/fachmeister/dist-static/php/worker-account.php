<?php
declare(strict_types=1);
require_once __DIR__ . '/registration-access-gate.php';


require_once __DIR__ . '/worker-account-core.php';

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, private');
header('Pragma: no-cache');
header('X-Content-Type-Options: nosniff');
header('Referrer-Policy: no-referrer');
header('X-Frame-Options: DENY');

function workerAccountJsonResponse(int $status, array $payload): never
{
    http_response_code($status);
    echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE);
    exit;
}

function workerAccountPublicBaseUrl(): ?string
{
    if (!workerAccountIsHttps()) {
        return null;
    }
    $host = strtolower(preg_replace('/:\d+$/', '', (string)($_SERVER['HTTP_HOST'] ?? '')));
    if (!in_array($host, ['szakmester.hu', 'www.szakmester.hu'], true)) {
        return null;
    }
    return 'https://' . $host;
}

function workerAccountRolePath(string $role): string
{
    return $role === 'worker' ? 'munkas' : ($role === 'master' ? 'mester' : 'megrendelo');
}

function workerAccountSendVerification(string $email, string $firstName, string $token, string $role): bool
{
    $base = workerAccountPublicBaseUrl();
    if ($base === null) {
        return false;
    }
    $url = $role === 'worker'
        ? $base . '/teszteredmenyek.php?worker_verify=' . rawurlencode($token)
        : $base . '/regisztracio/' . workerAccountRolePath($role) . '?worker_verify=' . rawurlencode($token);
    $roleName = $role === 'master' ? 'mesteri' : ($role === 'megrendelo' ? 'Auftraggeber' : 'Arbeitssuchender');
    $body = "Kedves {$firstName}!\n\n"
        . "A {$roleName} fiók létrehozásához erősítse meg az e-mail-címét az alábbi oldalon:\n"
        . $url . "\n\n"
        . 'Der Link ist 48 Stunden lang gültig und enthält einen einmaligen Bestätigungscode. '
        . 'Wenn Sie die Registrierung nicht angefordert haben, ignorieren Sie diese Nachricht.\\n';
    return workerAccountMail($email, 'Fachmeister.eu – E-Mail-Adresse bestätigen', $body);
}

function workerAccountSendReset(string $email, string $firstName, string $token, string $role): bool
{
    $base = workerAccountPublicBaseUrl();
    if ($base === null) {
        return false;
    }
    $url = $role === 'worker'
        ? $base . '/teszteredmenyek.php?worker_reset=' . rawurlencode($token)
        : $base . '/regisztracio/' . workerAccountRolePath($role) . '?worker_reset=' . rawurlencode($token);
    $roleName = $role === 'master' ? 'mesteri' : ($role === 'megrendelo' ? 'Auftraggeber' : 'Arbeitssuchender');
    $body = "Kedves {$firstName}!\n\n"
        . "A {$roleName} fiók jelszavának megújításához nyissa meg az alábbi oldalt:\n"
        . $url . "\n\n"
        . 'Der Link ist eine Stunde lang und einmalig verwendbar. Wenn Sie die Passwortzurücksetzung nicht angefordert haben, '
        . 'ignorieren Sie diese Nachricht; Ihr Passwort bleibt unverändert.\\n';
    return workerAccountMail($email, 'Fachmeister.eu – Passwort zurücksetzen', $body);
}

if (!workerAccountIsHttps()) {
    workerAccountJsonResponse(503, ['error' => 'Der sichere Kontodienst steht derzeit nicht zur Verfügung.']);
}
$storageProbe = workerAccountWithStore(static fn(array &$state): array => [true, false]);
if ($storageProbe === null) {
    workerAccountJsonResponse(503, ['error' => 'Der Kontospeicher ist nicht sicher konfiguriert. Keine Kontovorgänge wurden durchgeführt.']);
}
if (!workerAccountStartSession()) {
    workerAccountJsonResponse(503, ['error' => 'Der sichere Kontodienst steht derzeit nicht zur Verfügung.']);
}

$action = isset($_GET['action']) && is_string($_GET['action'])
    ? trim($_GET['action'])
    : '';
$allowedActions = ['status', 'register', 'login', 'logout', 'verify', 'reset-request', 'reset'];
if (!in_array($action, $allowedActions, true)) {
    workerAccountJsonResponse(404, ['error' => 'Die angeforderte Kontoaktion wurde nicht gefunden.']);
}
$role = isset($_GET['role']) && is_string($_GET['role']) ? trim($_GET['role']) : 'worker';
if (!in_array($role, ['worker', 'master', 'megrendelo'], true)) {
    workerAccountJsonResponse(400, ['error' => 'Der angegebene Kontotyp wird nicht unterstützt.']);
}

if ($action === 'status') {
    $account = workerCurrentAccount($role);
    workerAccountJsonResponse(200, [
        'authenticated' => $account !== null,
        'csrfToken' => (string)($_SESSION['worker_csrf'] ?? ''),
        'account' => $account,
    ]);
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Allow: GET, POST');
    workerAccountJsonResponse(405, ['error' => 'Für diese Kontoaktion ist eine POST-Anfrage erforderlich.']);
}

$contentType = strtolower(trim(explode(';', (string)($_SERVER['CONTENT_TYPE'] ?? ''))[0]));
if ($contentType !== 'application/json' || !workerAccountSameOriginRequest()) {
    workerAccountJsonResponse(403, ['error' => 'Kontoaktionen können nur durch sichere Anfragen von derselben Website ausgeführt werden.']);
}
$raw = file_get_contents('php://input');
$raw = is_string($raw) ? $raw : '';
if (strlen($raw) > 8192) {
    workerAccountJsonResponse(413, ['error' => 'Die Anfrage ist zu groß.']);
}
$request = json_decode($raw, true);
if (!is_array($request)) {
    workerAccountJsonResponse(400, ['error' => 'Das Format der Anfrage ist fehlerhaft.']);
}
$csrf = $request['csrfToken'] ?? null;
if (!is_string($csrf) || !workerValidCsrf($csrf)) {
    workerAccountJsonResponse(403, ['error' => 'Die Sicherheits-Sitzung ist abgelaufen. Aktualisieren Sie die Seite und versuchen Sie es erneut.']);
}

if ($action === 'register') {
    $masterVideoPreference = null;
    if ($role === 'master') {
        require_once __DIR__ . '/master-video-preferences.php';
        try { $masterVideoPreference = masterVideoNormalize($request['videoPreferences'] ?? null); }
        catch (InvalidArgumentException $error) {
            workerAccountJsonResponse(422, ['error' => $error->getMessage()]);
        }
    }
    $firstName = workerAccountNormalizeName($request['firstName'] ?? null);
    $lastName = workerAccountNormalizeName($request['lastName'] ?? null);
    $email = workerAccountNormalizeEmail($request['email'] ?? null);
    $phoneInput = $request['phone'] ?? '';
    $countyInput = $request['county'] ?? '';
    $cityInput = $request['city'] ?? '';
    if ($role !== 'worker') {
        $phone = $phoneInput === null || (is_string($phoneInput) && trim($phoneInput) === '')
            ? ''
            : workerAccountNormalizePhone($phoneInput);
        $county = $countyInput === null || (is_string($countyInput) && trim($countyInput) === '')
            ? ''
            : workerAccountNormalizeLocation($countyInput);
        $city = $cityInput === null || (is_string($cityInput) && trim($cityInput) === '')
            ? ''
            : workerAccountNormalizeLocation($cityInput);
    } else {
        $phone = workerAccountNormalizePhone($phoneInput);
        $county = workerAccountNormalizeLocation($countyInput);
        $city = workerAccountNormalizeLocation($cityInput);
    }
    $password = workerAccountValidatePassword($request['password'] ?? null);
    $countyNames = [
        'Budapest', 'Baranya', 'Bács-Kiskun', 'Békés', 'Borsod-Abaúj-Zemplén',
        'Csongrád-Csanád', 'Fejér', 'Győr-Moson-Sopron', 'Hajdú-Bihar', 'Heves',
        'Jász-Nagykun-Szolnok', 'Komárom-Esztergom', 'Nógrád', 'Pest', 'Somogy',
        'Szabolcs-Szatmár-Bereg', 'Tolna', 'Vas', 'Veszprém', 'Zala',
    ];
    if ($firstName === null || $lastName === null || $email === null || $phone === null
        || $county === null || $city === null || $password === null
        || ($role === 'worker' && !in_array($county, $countyNames, true))) {
        workerAccountJsonResponse(422, [
            'error' => $role === 'worker'
                ? 'Geben Sie Ihren echten Namen, eine funktionierende E-Mail-Adresse, Ihre Telefonnummer und Ihren Wohnsitz in Ungarn sowie ein Passwort mit mindestens 12 Zeichen an.'
                : 'Geben Sie Ihren Vor- und Nachnamen, eine gültige E-Mail-Adresse und ein Passwort mit mindestens 12 Zeichen an.',
        ]);
    }
    $ip = workerAccountRequestIp();
    if ($ip === null) {
        workerAccountJsonResponse(503, ['error' => 'Die sichere Überprüfung der Kontoerstellung ist derzeit nicht verfügbar.']);
    }

    $passwordHash = password_hash($password, PASSWORD_DEFAULT);
    if (!is_string($passwordHash) || $passwordHash === '') {
        workerAccountJsonResponse(503, ['error' => 'Die sichere Erstellung des Kontos ist derzeit fehlgeschlagen.']);
    }
    $token = workerAccountNewOpaqueToken();
    $now = time();
    $result = workerAccountWithStore(static function (array &$state) use (
        $ip, $email, $firstName, $lastName, $phone, $county, $city, $password, $passwordHash, $token, $now, $role, $masterVideoPreference
    ): array {
        if (!workerAccountConsumeLimit($state, 'register-ip', $ip, 3, 3600)
            || !workerAccountConsumeLimit($state, 'register-email', $email, 5, 3600)) {
            return [['error' => 'Zu viele Versuche zur Kontoerstellung. Bitte versuchen Sie es später erneut.', 'sendVerification' => false], true];
        }
        $existing = workerAccountFindByEmail($state, $email);
        if ($existing !== null) {
            // A pending registration can only be retried by proving possession
            // of its original password. Never replace its profile or credentials.
            $pending = workerAccountRotatePendingVerification(
                $state,
                $email,
                $role,
                $password,
                $token,
                $now
            );
            if ($pending !== null) {
                return [[
                    'sendVerification' => true,
                    'firstName' => $pending['firstName'],
                ], true];
            }
            return [['sendVerification' => false], true];
        }
        if (count($state['accounts']) >= 50000) {
            return [['error' => 'Der Kontospeicher ist derzeit voll.', 'sendVerification' => false], false];
        }
        $account = [
            'id' => bin2hex(random_bytes(16)),
            'role' => $role,
            'videoPreferences' => $masterVideoPreference,
            'verified' => false,
            'sessionVersion' => 1,
            'firstName' => $firstName,
            'lastName' => $lastName,
            'email' => $email,
            'phone' => $phone,
            'county' => $county,
            'city' => $city,
            'passwordHash' => $passwordHash,
            'verificationTokenHash' => workerAccountTokenHash($token),
            'verificationExpiresAt' => $now + WORKER_ACCOUNT_VERIFY_TTL,
            'resetTokenHash' => null,
            'resetExpiresAt' => null,
            'createdAt' => gmdate('c', $now),
            'updatedAt' => gmdate('c', $now),
        ];
        $state['accounts'][] = $account;
        return [[
            'sendVerification' => true,
            'firstName' => $firstName,
        ], true];
    });
    if ($result === null || !is_array($result[0] ?? null)) {
        workerAccountJsonResponse(503, ['error' => 'Die sichere Speicherung des Kontos ist derzeit nicht verfügbar.']);
    }
    $outcome = $result[0];
    if (isset($outcome['error'])) {
        $status = str_starts_with($outcome['error'], 'Zu viele') ? 429 : 503;
        workerAccountJsonResponse($status, ['error' => $outcome['error']]);
    }
    if (($outcome['sendVerification'] ?? false) !== true) {
        workerAccountJsonResponse(200, [
            'ok' => true,
            'message' => 'Wenn ein neues Konto erstellt werden kann, erhalten Sie eine Bestätigungs-E-Mail. Wenn Sie bereits ein Konto haben oder keine E-Mail erhalten, fordern Sie einen Link zur Passwortzurücksetzung an.',
        ]);
    }
    $emailSent = workerAccountSendVerification($email, (string)$outcome['firstName'], $token, $role);
    if (!$emailSent) {
        error_log('Worker-account verification email delivery failed.');
        workerAccountJsonResponse(503, [
            'error' => 'Das Konto ist noch nicht aktiviert: Die Bestätigungs-E-Mail konnte jetzt nicht gesendet werden. Bitte versuchen Sie es später noch einmal mit derselben E-Mail-Adresse und demselben Passwort.',
        ]);
    }
    workerAccountJsonResponse(200, [
        'ok' => true,
        'message' => 'Das Konto wurde erstellt. Öffnen Sie den Bestätigungslink in der E-Mail, um es zu verwenden.',
    ]);
}

if ($action === 'login') {
    $email = workerAccountNormalizeEmail($request['email'] ?? null);
    $password = workerAccountValidatePassword($request['password'] ?? null);
    $ip = workerAccountRequestIp();
    if ($email === null || $password === null || $ip === null) {
        workerAccountJsonResponse(422, ['error' => 'Geben Sie Ihre registrierte E-Mail-Adresse und Ihr Passwort ein.']);
    }
    $result = workerAccountWithStore(static function (array &$state) use ($ip, $email, $role): array {
        $ipAllowed = workerAccountConsumeLimit($state, 'login-ip', $ip, 12, 900);
        $emailAllowed = workerAccountConsumeLimit($state, 'login-email', $email, 6, 900);
        if (!$ipAllowed || !$emailAllowed) {
            return [['error' => 'Zu viele Anmeldeversuche. Warten Sie bitte und versuchen Sie es erneut.'], true];
        }
        $account = workerAccountFindByEmailAndRole($state, $email, $role);
        if ($account === null) {
            return [[
                'passwordHash' => '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2uheWG/igi.',
                'verified' => false,
                'id' => null,
                'sessionVersion' => 0,
            ], true];
        }
        return [[
            'passwordHash' => (string)($account['passwordHash'] ?? ''),
            'verified' => ($account['verified'] ?? false) === true,
            'id' => $account['id'],
            'sessionVersion' => (int)($account['sessionVersion'] ?? 1),
            'role' => workerAccountRole($account),
        ], true];
    });
    if ($result === null || !is_array($result[0] ?? null)) {
        workerAccountJsonResponse(503, ['error' => 'Der Kontodienst ist derzeit nicht verfügbar.']);
    }
    $outcome = $result[0];
    if (isset($outcome['error'])) {
        $status = str_starts_with($outcome['error'], 'Zu viele') ? 429 : 401;
        workerAccountJsonResponse($status, ['error' => $outcome['error']]);
    }
    $passwordMatches = password_verify($password, (string)$outcome['passwordHash']);
    if (!$passwordMatches || ($outcome['verified'] ?? false) !== true
        || ($outcome['role'] ?? null) !== $role || !is_string($outcome['id'] ?? null)) {
        workerAccountJsonResponse(401, ['error' => 'Die angegebene E-Mail-Adresse oder das Passwort ist nicht korrekt, oder das Konto ist noch nicht bestätigt.']);
    }
    if (!workerAccountRotateSession((string)$outcome['id'], (int)$outcome['sessionVersion'])) {
        workerAccountJsonResponse(503, ['error' => 'Die sichere Sitzung konnte nicht erstellt werden. Bitte versuchen Sie es erneut.']);
    }
    $account = workerCurrentAccount($role);
    if ($account === null) {
        workerAccountEndSession();
        workerAccountJsonResponse(401, ['error' => 'Der Authentifizierungsstatus des Kontos hat sich währenddessen geändert. Bitte melden Sie sich erneut an.']);
    }
    workerAccountJsonResponse(200, [
        'ok' => true,
        'csrfToken' => (string)$_SESSION['worker_csrf'],
        'account' => $account,
    ]);
}

if ($action === 'logout') {
    if (workerCurrentAccount($role) === null) {
        workerAccountJsonResponse(401, ['error' => 'Kein aktives, bestätigtes Arbeitssuchendenkonto vorhanden.']);
    }
    workerAccountEndSession();
    workerAccountJsonResponse(200, ['ok' => true, 'authenticated' => false]);
}

if ($action === 'verify') {
    $token = $request['token'] ?? null;
    if (!is_string($token) || preg_match('/^[a-f0-9]{64}$/', $token) !== 1) {
        workerAccountJsonResponse(422, ['error' => 'Der Bestätigungslink ist fehlerhaft oder abgelaufen.']);
    }
    $tokenHash = workerAccountTokenHash($token);
    $now = time();
    $result = workerAccountWithStore(static function (array &$state) use ($tokenHash, $now, $role): array {
        foreach ($state['accounts'] as $index => $account) {
            if (!is_array($account) || !is_string($account['verificationTokenHash'] ?? null)) {
                continue;
            }
            if (!hash_equals($account['verificationTokenHash'], $tokenHash)
                || !is_int($account['verificationExpiresAt'] ?? null)
                || $account['verificationExpiresAt'] < $now
                || ($account['verified'] ?? false) !== false
                || workerAccountRole($account) !== $role) {
                continue;
            }
            $account['verified'] = true;
            $account['verifiedAt'] = gmdate('c', $now);
            $account['verificationTokenHash'] = null;
            $account['verificationExpiresAt'] = null;
            $state['accounts'][$index] = $account;
            return [[
                'id' => (string)$account['id'],
                'sessionVersion' => (int)($account['sessionVersion'] ?? 1),
            ], true];
        }
        return [null, false];
    });
    if ($result === null) {
        workerAccountJsonResponse(503, ['error' => 'Der Kontodienst ist derzeit nicht verfügbar.']);
    }
    $outcome = $result[0];
    if (!is_array($outcome)) {
        workerAccountJsonResponse(422, ['error' => 'Der Bestätigungslink ist fehlerhaft, abgelaufen oder bereits verwendet worden.']);
    }
    if (!workerAccountRotateSession($outcome['id'], $outcome['sessionVersion'])) {
        workerAccountJsonResponse(503, ['error' => 'Die Bestätigung war erfolgreich, aber die Anmeldung konnte nicht initiiert werden. Bitte melden Sie sich auf der Seite an.']);
    }
    $account = workerCurrentAccount($role);
    if ($account === null) {
        workerAccountEndSession();
        workerAccountJsonResponse(401, ['error' => 'Der Authentifizierungsstatus des Kontos hat sich währenddessen geändert. Bitte melden Sie sich erneut an.']);
    }
    workerAccountJsonResponse(200, [
        'ok' => true,
        'message' => 'Die E-Mail-Adresse wurde erfolgreich bestätigt.',
        'csrfToken' => (string)$_SESSION['worker_csrf'],
        'account' => $account,
    ]);
}

if ($action === 'reset-request') {
    $email = workerAccountNormalizeEmail($request['email'] ?? null);
    $ip = workerAccountRequestIp();
    if ($email === null || $ip === null) {
        workerAccountJsonResponse(422, ['error' => 'Geben Sie eine gültige E-Mail-Adresse an.']);
    }
    $token = workerAccountNewOpaqueToken();
    $now = time();
    $result = workerAccountWithStore(static function (array &$state) use ($ip, $email, $token, $now, $role): array {
        $ipAllowed = workerAccountConsumeLimit($state, 'reset-ip', $ip, 4, 3600);
        $emailAllowed = workerAccountConsumeLimit($state, 'reset-email', $email, 3, 86400);
        if (!$ipAllowed || !$emailAllowed) {
            return [['error' => 'Zu viele Anfragen zur Passwortzurücksetzung. Bitte versuchen Sie es später erneut.'], true];
        }
        $account = workerAccountFindByEmailAndRole($state, $email, $role);
        if ($account === null) {
            return [['sent' => false], true];
        }
        $account['resetTokenHash'] = workerAccountTokenHash($token);
        $account['resetExpiresAt'] = $now + WORKER_ACCOUNT_RESET_TTL;
        $account['updatedAt'] = gmdate('c', $now);
        $state['accounts'][$account['_index']] = $account;
        return [[
            'sent' => true,
            'email' => (string)$account['email'],
            'firstName' => (string)$account['firstName'],
        ], true];
    });
    if ($result === null || !is_array($result[0] ?? null)) {
        workerAccountJsonResponse(503, ['error' => 'Die Passwortzurücksetzung ist derzeit nicht verfügbar.']);
    }
    $outcome = $result[0];
    if (isset($outcome['error'])) {
        workerAccountJsonResponse(429, ['error' => $outcome['error']]);
    }
    $sent = ($outcome['sent'] ?? false) === true
        ? workerAccountSendReset($outcome['email'], $outcome['firstName'], $token, $role)
        : true;
    if (!$sent) {
        // Keep the public response indistinguishable from an unknown address.
        // The token is unusable until a new successful request is issued.
        error_log('Worker-account reset email delivery failed.');
        workerAccountJsonResponse(200, [
            'ok' => true,
            'message' => 'Wenn zur E-Mail-Adresse ein Konto gehört, haben wir Ihnen Informationen zur Passwortzurücksetzung gesendet.',
        ]);
    }
    workerAccountJsonResponse(200, [
        'ok' => true,
        'message' => 'Wenn zur E-Mail-Adresse ein Konto gehört, haben wir Ihnen einen Link zur Passwortzurücksetzung gesendet.',
    ]);
}

if ($action === 'reset') {
    $token = $request['token'] ?? null;
    $password = workerAccountValidatePassword($request['newPassword'] ?? $request['password'] ?? null);
    $confirmationMatches = isset($request['newPassword'])
        || ($request['passwordConfirm'] ?? null) === $password;
    if (!is_string($token) || preg_match('/^[a-f0-9]{64}$/', $token) !== 1 || $password === null || !$confirmationMatches) {
        workerAccountJsonResponse(422, ['error' => 'Geben Sie einen gültigen Passwortzurücksetzungslink und ein neues Passwort mit mindestens 12 Zeichen ein.']);
    }
    $passwordHash = password_hash($password, PASSWORD_DEFAULT);
    if (!is_string($passwordHash) || $passwordHash === '') {
        workerAccountJsonResponse(503, ['error' => 'Das neue Passwort konnte derzeit nicht sicher gespeichert werden.']);
    }
    $tokenHash = workerAccountTokenHash($token);
    $now = time();
    $result = workerAccountWithStore(static function (array &$state) use ($tokenHash, $passwordHash, $now, $role): array {
        foreach ($state['accounts'] as $index => $account) {
            if (!is_array($account) || !is_string($account['resetTokenHash'] ?? null)
                || !hash_equals($account['resetTokenHash'], $tokenHash)
                || !is_int($account['resetExpiresAt'] ?? null)
                || $account['resetExpiresAt'] < $now
                || workerAccountRole($account) !== $role) {
                continue;
            }
            $account['passwordHash'] = $passwordHash;
            $account['verified'] = true;
            $account['verifiedAt'] = $account['verifiedAt'] ?? gmdate('c', $now);
            $account['verificationTokenHash'] = null;
            $account['verificationExpiresAt'] = null;
            $account['sessionVersion'] = (int)($account['sessionVersion'] ?? 1) + 1;
            $account['resetTokenHash'] = null;
            $account['resetExpiresAt'] = null;
            $account['updatedAt'] = gmdate('c', $now);
            $state['accounts'][$index] = $account;
            return [true, true];
        }
        return [false, false];
    });
    if ($result === null) {
        workerAccountJsonResponse(503, ['error' => 'Die Passwortzurücksetzung ist derzeit nicht verfügbar.']);
    }
    if (($result[0] ?? false) !== true) {
        workerAccountJsonResponse(422, ['error' => 'Der Passwortzurücksetzungslink ist fehlerhaft, abgelaufen oder bereits verwendet worden.']);
    }
    workerAccountEndSession();
    workerAccountJsonResponse(200, [
        'ok' => true,
        'message' => 'Die Passwortzurücksetzung war erfolgreich. Melden Sie sich mit dem neuen Passwort an.',
    ]);
}

workerAccountJsonResponse(404, ['error' => 'Die angeforderte Kontoaktion wurde nicht gefunden.']);