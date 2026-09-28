<?php
declare(strict_types=1);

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

function workerAccountSendVerification(string $email, string $firstName, string $token): bool
{
    $base = workerAccountPublicBaseUrl();
    if ($base === null) {
        return false;
    }
    $url = $base . '/regisztracio/munkas?worker_verify=' . rawurlencode($token);
    $body = "Kedves {$firstName}!\n\n"
        . "A munkakeresői fiók létrehozásához erősítse meg az e-mail-címét az alábbi oldalon:\n"
        . $url . "\n\n"
        . "A hivatkozás 48 órán át használható, és egyszeri megerősítő kódot tartalmaz. "
        . "Ha nem Ön kérte a regisztrációt, hagyja figyelmen kívül ezt az üzenetet.\n";
    return workerAccountMail($email, 'Szakmester.hu – e-mail-cím megerősítése', $body);
}

function workerAccountSendReset(string $email, string $firstName, string $token): bool
{
    $base = workerAccountPublicBaseUrl();
    if ($base === null) {
        return false;
    }
    $url = $base . '/regisztracio/munkas?worker_reset=' . rawurlencode($token);
    $body = "Kedves {$firstName}!\n\n"
        . "A munkakeresői fiók jelszavának megújításához nyissa meg az alábbi oldalt:\n"
        . $url . "\n\n"
        . "A hivatkozás egy órán át és egyszer használható. Ha nem Ön kérte a jelszó megújítását, "
        . "hagyja figyelmen kívül ezt az üzenetet; a jelszava változatlan marad.\n";
    return workerAccountMail($email, 'Szakmester.hu – jelszó megújítása', $body);
}

if (!workerAccountIsHttps()) {
    workerAccountJsonResponse(503, ['error' => 'A biztonságos fiókszolgáltatás jelenleg nem érhető el.']);
}
$storageProbe = workerAccountWithStore(static fn(array &$state): array => [true, false]);
if ($storageProbe === null) {
    workerAccountJsonResponse(503, ['error' => 'A fióktárhely nincs biztonságosan beállítva. Fiókművelet nem történt.']);
}
if (!workerAccountStartSession()) {
    workerAccountJsonResponse(503, ['error' => 'A biztonságos fiókszolgáltatás jelenleg nem érhető el.']);
}

$action = isset($_GET['action']) && is_string($_GET['action'])
    ? trim($_GET['action'])
    : '';
$allowedActions = ['status', 'register', 'login', 'logout', 'verify', 'reset-request', 'reset'];
if (!in_array($action, $allowedActions, true)) {
    workerAccountJsonResponse(404, ['error' => 'A kért fiókművelet nem található.']);
}

if ($action === 'status') {
    $account = workerCurrentAccount();
    if ($account === null && isset($_SESSION['worker_account_id'])) {
        workerAccountRotateSession();
    }
    workerAccountJsonResponse(200, [
        'authenticated' => $account !== null,
        'csrfToken' => (string)($_SESSION['worker_csrf'] ?? ''),
        'account' => $account,
    ]);
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Allow: GET, POST');
    workerAccountJsonResponse(405, ['error' => 'Ehhez a fiókművelethez POST kérés szükséges.']);
}

$contentType = strtolower(trim(explode(';', (string)($_SERVER['CONTENT_TYPE'] ?? ''))[0]));
if ($contentType !== 'application/json' || !workerAccountSameOriginRequest()) {
    workerAccountJsonResponse(403, ['error' => 'A fiókműveletet csak biztonságos, azonos webhelyről indított kérés hajthatja végre.']);
}
$raw = file_get_contents('php://input');
$raw = is_string($raw) ? $raw : '';
if (strlen($raw) > 8192) {
    workerAccountJsonResponse(413, ['error' => 'A kérés túl nagy.']);
}
$request = json_decode($raw, true);
if (!is_array($request)) {
    workerAccountJsonResponse(400, ['error' => 'A kérés formátuma hibás.']);
}
$csrf = $request['csrfToken'] ?? null;
if (!is_string($csrf) || !workerValidCsrf($csrf)) {
    workerAccountJsonResponse(403, ['error' => 'A biztonsági munkamenet lejárt. Frissítse az oldalt, majd próbálja újra.']);
}

if ($action === 'register') {
    $firstName = workerAccountNormalizeName($request['firstName'] ?? null);
    $lastName = workerAccountNormalizeName($request['lastName'] ?? null);
    $email = workerAccountNormalizeEmail($request['email'] ?? null);
    $phone = workerAccountNormalizePhone($request['phone'] ?? null);
    $county = workerAccountNormalizeLocation($request['county'] ?? null);
    $city = workerAccountNormalizeLocation($request['city'] ?? null);
    $password = workerAccountValidatePassword($request['password'] ?? null);
    $countyNames = [
        'Budapest', 'Baranya', 'Bács-Kiskun', 'Békés', 'Borsod-Abaúj-Zemplén',
        'Csongrád-Csanád', 'Fejér', 'Győr-Moson-Sopron', 'Hajdú-Bihar', 'Heves',
        'Jász-Nagykun-Szolnok', 'Komárom-Esztergom', 'Nógrád', 'Pest', 'Somogy',
        'Szabolcs-Szatmár-Bereg', 'Tolna', 'Vas', 'Veszprém', 'Zala',
    ];
    if ($firstName === null || $lastName === null || $email === null || $phone === null
        || $county === null || $city === null || $password === null
        || !in_array($county, $countyNames, true)) {
        workerAccountJsonResponse(422, [
            'error' => 'Adja meg a valós nevét, működő e-mail-címét, telefonszámát és magyarországi lakóhelyét, valamint egy legalább 12 karakteres jelszót.',
        ]);
    }
    $ip = workerAccountRequestIp();
    if ($ip === null) {
        workerAccountJsonResponse(503, ['error' => 'A fiókregisztráció biztonságos ellenőrzése jelenleg nem érhető el.']);
    }

    $passwordHash = password_hash($password, PASSWORD_DEFAULT);
    if (!is_string($passwordHash) || $passwordHash === '') {
        workerAccountJsonResponse(503, ['error' => 'A fiók biztonságos létrehozása jelenleg nem sikerült.']);
    }
    $token = workerAccountNewOpaqueToken();
    $now = time();
    $result = workerAccountWithStore(static function (array &$state) use (
        $ip, $email, $firstName, $lastName, $phone, $county, $city, $passwordHash, $token, $now
    ): array {
        if (!workerAccountConsumeLimit($state, 'register-ip', $ip, 3, 3600)
            || !workerAccountConsumeLimit($state, 'register-email', $email, 5, 3600)) {
            return [['error' => 'Túl sok fiókregisztrációs kísérlet történt. Próbálja újra később.', 'sendVerification' => false], true];
        }
        $existing = workerAccountFindByEmail($state, $email);
        if ($existing !== null) {
            // Do not replace an account's pending credentials before email
            // ownership is proven. Its owner can use the reset-token flow.
            return [['sendVerification' => false], true];
        }
        if (count($state['accounts']) >= 50000) {
            return [['error' => 'A fióktárhely jelenleg megtelt.', 'sendVerification' => false], false];
        }
        $account = [
            'id' => bin2hex(random_bytes(16)),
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
        workerAccountJsonResponse(503, ['error' => 'A fiók biztonságos tárolása jelenleg nem érhető el.']);
    }
    $outcome = $result[0];
    if (isset($outcome['error'])) {
        $status = str_starts_with($outcome['error'], 'Túl sok') ? 429 : 503;
        workerAccountJsonResponse($status, ['error' => $outcome['error']]);
    }
    if (($outcome['sendVerification'] ?? false) !== true) {
        workerAccountJsonResponse(200, [
            'ok' => true,
            'message' => 'Ha új fiók hozható létre, érkezik megerősítő levél. Ha már van fiókja vagy nem kap levelet, kérjen jelszó-megújító hivatkozást.',
        ]);
    }
    $emailSent = workerAccountSendVerification($email, (string)$outcome['firstName'], $token);
    if (!$emailSent) {
        error_log('Worker-account verification email delivery failed.');
        workerAccountJsonResponse(503, [
            'error' => 'A fiók még nincs aktiválva: a megerősítő levelet most nem sikerült elküldeni. Próbáljon később jelszó-megújító hivatkozást kérni.',
        ]);
    }
    workerAccountJsonResponse(200, [
        'ok' => true,
        'message' => 'A fiók létrejött. A használathoz nyissa meg az e-mailben kapott megerősítő hivatkozást.',
    ]);
}

if ($action === 'login') {
    $email = workerAccountNormalizeEmail($request['email'] ?? null);
    $password = workerAccountValidatePassword($request['password'] ?? null);
    $ip = workerAccountRequestIp();
    if ($email === null || $password === null || $ip === null) {
        workerAccountJsonResponse(422, ['error' => 'Adja meg a regisztrált e-mail-címét és jelszavát.']);
    }
    $result = workerAccountWithStore(static function (array &$state) use ($ip, $email): array {
        $ipAllowed = workerAccountConsumeLimit($state, 'login-ip', $ip, 12, 900);
        $emailAllowed = workerAccountConsumeLimit($state, 'login-email', $email, 6, 900);
        if (!$ipAllowed || !$emailAllowed) {
            return [['error' => 'Túl sok belépési kísérlet történt. Várjon, majd próbálja újra.'], true];
        }
        $account = workerAccountFindByEmail($state, $email);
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
        ], true];
    });
    if ($result === null || !is_array($result[0] ?? null)) {
        workerAccountJsonResponse(503, ['error' => 'A fiókszolgáltatás jelenleg nem érhető el.']);
    }
    $outcome = $result[0];
    if (isset($outcome['error'])) {
        $status = str_starts_with($outcome['error'], 'Túl sok') ? 429 : 401;
        workerAccountJsonResponse($status, ['error' => $outcome['error']]);
    }
    $passwordMatches = password_verify($password, (string)$outcome['passwordHash']);
    if (!$passwordMatches || ($outcome['verified'] ?? false) !== true || !is_string($outcome['id'] ?? null)) {
        workerAccountJsonResponse(401, ['error' => 'A megadott e-mail-cím vagy jelszó nem megfelelő, vagy a fiók még nincs megerősítve.']);
    }
    if (!workerAccountRotateSession((string)$outcome['id'], (int)$outcome['sessionVersion'])) {
        workerAccountJsonResponse(503, ['error' => 'A biztonságos munkamenetet nem sikerült létrehozni. Próbálja újra.']);
    }
    $account = workerCurrentAccount();
    if ($account === null) {
        workerAccountEndSession();
        workerAccountJsonResponse(401, ['error' => 'A fiók hitelesítési állapota közben megváltozott. Jelentkezzen be újra.']);
    }
    workerAccountJsonResponse(200, [
        'ok' => true,
        'csrfToken' => (string)$_SESSION['worker_csrf'],
        'account' => $account,
    ]);
}

if ($action === 'logout') {
    if (workerCurrentAccount() === null) {
        workerAccountJsonResponse(401, ['error' => 'Nincs aktív, ellenőrzött munkakeresői fiók.']);
    }
    workerAccountEndSession();
    workerAccountJsonResponse(200, ['ok' => true, 'authenticated' => false]);
}

if ($action === 'verify') {
    $token = $request['token'] ?? null;
    if (!is_string($token) || preg_match('/^[a-f0-9]{64}$/', $token) !== 1) {
        workerAccountJsonResponse(422, ['error' => 'A megerősítő hivatkozás hibás vagy lejárt.']);
    }
    $tokenHash = workerAccountTokenHash($token);
    $now = time();
    $result = workerAccountWithStore(static function (array &$state) use ($tokenHash, $now): array {
        foreach ($state['accounts'] as $index => $account) {
            if (!is_array($account) || !is_string($account['verificationTokenHash'] ?? null)) {
                continue;
            }
            if (!hash_equals($account['verificationTokenHash'], $tokenHash)
                || !is_int($account['verificationExpiresAt'] ?? null)
                || $account['verificationExpiresAt'] < $now
                || ($account['verified'] ?? false) !== false) {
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
        workerAccountJsonResponse(503, ['error' => 'A fiókszolgáltatás jelenleg nem érhető el.']);
    }
    $outcome = $result[0];
    if (!is_array($outcome)) {
        workerAccountJsonResponse(422, ['error' => 'A megerősítő hivatkozás hibás, lejárt vagy már felhasznált.']);
    }
    if (!workerAccountRotateSession($outcome['id'], $outcome['sessionVersion'])) {
        workerAccountJsonResponse(503, ['error' => 'A megerősítés sikerült, de a bejelentkezést nem sikerült elindítani. Jelentkezzen be az oldalon.']);
    }
    $account = workerCurrentAccount();
    if ($account === null) {
        workerAccountEndSession();
        workerAccountJsonResponse(401, ['error' => 'A fiók hitelesítési állapota közben megváltozott. Jelentkezzen be újra.']);
    }
    workerAccountJsonResponse(200, [
        'ok' => true,
        'message' => 'Az e-mail-cím megerősítése sikerült.',
        'csrfToken' => (string)$_SESSION['worker_csrf'],
        'account' => $account,
    ]);
}

if ($action === 'reset-request') {
    $email = workerAccountNormalizeEmail($request['email'] ?? null);
    $ip = workerAccountRequestIp();
    if ($email === null || $ip === null) {
        workerAccountJsonResponse(422, ['error' => 'Adjon meg érvényes e-mail-címet.']);
    }
    $token = workerAccountNewOpaqueToken();
    $now = time();
    $result = workerAccountWithStore(static function (array &$state) use ($ip, $email, $token, $now): array {
        $ipAllowed = workerAccountConsumeLimit($state, 'reset-ip', $ip, 4, 3600);
        $emailAllowed = workerAccountConsumeLimit($state, 'reset-email', $email, 3, 86400);
        if (!$ipAllowed || !$emailAllowed) {
            return [['error' => 'Túl sok jelszó-megújítási kérés érkezett. Próbálja újra később.'], true];
        }
        $account = workerAccountFindByEmail($state, $email);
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
        workerAccountJsonResponse(503, ['error' => 'A jelszó-megújítás jelenleg nem érhető el.']);
    }
    $outcome = $result[0];
    if (isset($outcome['error'])) {
        workerAccountJsonResponse(429, ['error' => $outcome['error']]);
    }
    $sent = ($outcome['sent'] ?? false) === true
        ? workerAccountSendReset($outcome['email'], $outcome['firstName'], $token)
        : true;
    if (!$sent) {
        // Keep the public response indistinguishable from an unknown address.
        // The token is unusable until a new successful request is issued.
        error_log('Worker-account reset email delivery failed.');
        workerAccountJsonResponse(200, [
            'ok' => true,
            'message' => 'Ha az e-mail-címhez fiók tartozik, elküldtük a jelszó-megújítási tájékoztatót.',
        ]);
    }
    workerAccountJsonResponse(200, [
        'ok' => true,
        'message' => 'Ha az e-mail-címhez fiók tartozik, elküldtük a jelszó-megújítási hivatkozást.',
    ]);
}

if ($action === 'reset') {
    $token = $request['token'] ?? null;
    $password = workerAccountValidatePassword($request['newPassword'] ?? null);
    if (!is_string($token) || preg_match('/^[a-f0-9]{64}$/', $token) !== 1 || $password === null) {
        workerAccountJsonResponse(422, ['error' => 'Adjon meg érvényes jelszó-megújító hivatkozást és legalább 12 karakteres új jelszót.']);
    }
    $passwordHash = password_hash($password, PASSWORD_DEFAULT);
    if (!is_string($passwordHash) || $passwordHash === '') {
        workerAccountJsonResponse(503, ['error' => 'Az új jelszót jelenleg nem sikerült biztonságosan menteni.']);
    }
    $tokenHash = workerAccountTokenHash($token);
    $now = time();
    $result = workerAccountWithStore(static function (array &$state) use ($tokenHash, $passwordHash, $now): array {
        foreach ($state['accounts'] as $index => $account) {
            if (!is_array($account) || !is_string($account['resetTokenHash'] ?? null)
                || !hash_equals($account['resetTokenHash'], $tokenHash)
                || !is_int($account['resetExpiresAt'] ?? null)
                || $account['resetExpiresAt'] < $now) {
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
        workerAccountJsonResponse(503, ['error' => 'A jelszó-megújítás jelenleg nem érhető el.']);
    }
    if (($result[0] ?? false) !== true) {
        workerAccountJsonResponse(422, ['error' => 'A jelszó-megújító hivatkozás hibás, lejárt vagy már felhasznált.']);
    }
    workerAccountEndSession();
    workerAccountJsonResponse(200, [
        'ok' => true,
        'message' => 'A jelszó megújítása sikerült. Jelentkezzen be az új jelszóval.',
    ]);
}

workerAccountJsonResponse(404, ['error' => 'A kért fiókművelet nem található.']);