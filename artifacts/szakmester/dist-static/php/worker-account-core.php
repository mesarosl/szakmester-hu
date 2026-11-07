<?php
declare(strict_types=1);

/**
 * Private worker-account primitives for the Loopia PHP site.
 *
 * Password hashes and tokens must never be stored under public/admin-data.
 * Account and session data live in an explicitly configured, absolute,
 * writable directory outside DOCUMENT_ROOT (or the sibling private-data
 * directory outside the app's public/ document tree). Missing or unsafe
 * storage fails closed.
 */


/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
const WORKER_ACCOUNT_SESSION_NAME = 'szakmester_worker_session';
const WORKER_ACCOUNT_VERIFY_TTL = 172800; // 48 hours
const WORKER_ACCOUNT_RESET_TTL = 3600;    // 1 hour
const WORKER_ACCOUNT_SESSION_TTL = 28800; // 8 hours

function workerAccountIsHttps(): bool
{
    $https = strtolower(trim((string)($_SERVER['HTTPS'] ?? '')));
    return $https !== '' && $https !== 'off' && $https !== '0';
}

function workerAccountStorageDirectory(): ?string
{
    // A disposable storage override is available to the PHP CLI test only.
    if (PHP_SAPI === 'cli') {
        $testDirectory = getenv('WORKER_ACCOUNT_TEST_STORAGE_DIR');
        if (is_string($testDirectory) && $testDirectory !== '') {
            return workerAccountResolvePrivateDirectory($testDirectory);
        }
    }

    $publicDirectory = realpath(dirname(__DIR__));
    if ($publicDirectory === false) {
        return null;
    }

    $documentRoot = realpath((string)($_SERVER['DOCUMENT_ROOT'] ?? ''));
    if ($documentRoot === false || !is_dir($publicDirectory)) {
        return null;
    }

    $configured = getenv('WORKER_ACCOUNT_PRIVATE_DATA_DIR');
    $candidate = is_string($configured) && trim($configured) !== ''
        ? trim($configured)
        : dirname(__DIR__, 2) . '/private-data/worker-account-data';

    return workerAccountResolvePrivateDirectory(
        $candidate,
        $documentRoot,
        dirname($publicDirectory)
    );
}

function workerAccountSessionStorageDirectory(): ?string
{
    $accountDirectory = workerAccountStorageDirectory();
    if ($accountDirectory === null) {
        return null;
    }
    $documentRoot = realpath((string)($_SERVER['DOCUMENT_ROOT'] ?? ''));
    if ($documentRoot === false) {
        return null;
    }

    $sessionDirectory = $accountDirectory . '/sessions';
    if (is_link($sessionDirectory)) {
        return null;
    }
    if (!is_dir($sessionDirectory)
        && !@mkdir($sessionDirectory, 0700)
        && !is_dir($sessionDirectory)) {
        return null;
    }
    $real = realpath($sessionDirectory);
    if ($real === false || $real !== $sessionDirectory || is_link($sessionDirectory)
        || !is_dir($real) || !is_writable($real)) {
        return null;
    }
    @chmod($real, 0700);
    clearstatcache(true, $real);
    $permissions = @fileperms($real);
    if (!is_int($permissions) || ($permissions & 0077) !== 0) {
        return null;
    }
    $root = rtrim($documentRoot, DIRECTORY_SEPARATOR);
    if ($real === $root || str_starts_with($real, $root . DIRECTORY_SEPARATOR)) {
        return null;
    }

    return $real;
}

function workerAccountResolvePrivateDirectory(
    string $candidate,
    ?string $documentRoot = null,
    ?string $publicParent = null
): ?string {
    if ($candidate === '' || $candidate[0] !== DIRECTORY_SEPARATOR || str_contains($candidate, "\0")) {
        return null;
    }
    $candidate = rtrim($candidate, DIRECTORY_SEPARATOR);
    if ($candidate === '') {
        return null;
    }
    if ($documentRoot === null) {
        $root = realpath((string)($_SERVER['DOCUMENT_ROOT'] ?? ''));
        if ($root === false) {
            return null;
        }
        $documentRoot = $root;
    }
    if (is_link($candidate)) {
        return null;
    }

    $rawParent = dirname($candidate);
    $parent = realpath($rawParent);
    if ($parent === false || $parent !== $rawParent || !is_dir($parent)) {
        return null;
    }
    $expectedPath = ($parent === DIRECTORY_SEPARATOR ? '' : rtrim($parent, DIRECTORY_SEPARATOR))
        . DIRECTORY_SEPARATOR . basename($candidate);
    if ($candidate !== $expectedPath) {
        return null;
    }
    $insideDocumentRoot = static function (string $path) use ($documentRoot): bool {
        $root = rtrim($documentRoot, DIRECTORY_SEPARATOR);
        return $path === $root || str_starts_with($path, $root . DIRECTORY_SEPARATOR);
    };

    // Reject unsafe locations before attempting mkdir; never create secret files
    // under public/admin-data, even temporarily.
    if ($insideDocumentRoot($expectedPath)
        || ($publicParent !== null && $expectedPath === rtrim($publicParent, DIRECTORY_SEPARATOR))) {
        return null;
    }
    if (!is_dir($expectedPath) && !@mkdir($expectedPath, 0700) && !is_dir($expectedPath)) {
        return null;
    }
    $real = realpath($expectedPath);
    if ($real === false || !is_dir($real) || is_link($expectedPath)
        || $insideDocumentRoot($real) || !is_writable($real)) {
        return null;
    }
    @chmod($real, 0700);
    clearstatcache(true, $real);
    $permissions = @fileperms($real);
    if (!is_int($permissions) || ($permissions & 0077) !== 0) {
        return null;
    }

    return $real;
}

/**
 * Read or update the single locked account store.
 *
 * The callback receives the current state by reference and returns
 * [result, changed]. `null` means storage was unavailable/corrupt.
 */
function workerAccountWithStore(callable $callback): ?array
{
    $directory = workerAccountStorageDirectory();
    if ($directory === null) {
        return null;
    }

    $storePath = $directory . '/worker-accounts.json';
    $lockPath = $directory . '/worker-accounts.lock';
    if (is_link($storePath) || is_link($lockPath)) {
        return null;
    }

    $lock = @fopen($lockPath, 'c+b');
    if (!$lock) {
        return null;
    }
    @chmod($lockPath, 0600);
    if (!flock($lock, LOCK_EX)) {
        fclose($lock);
        return null;
    }

    $state = ['version' => 1, 'accounts' => [], 'rateLimits' => []];
    if (is_file($storePath)) {
        $contents = @file_get_contents($storePath);
        $decoded = is_string($contents) && strlen($contents) <= 8_000_000
            ? json_decode($contents, true)
            : null;
        if (!is_array($decoded)
            || ($decoded['version'] ?? null) !== 1
            || !is_array($decoded['accounts'] ?? null)
            || !is_array($decoded['rateLimits'] ?? null)) {
            flock($lock, LOCK_UN);
            fclose($lock);
            return null;
        }
        $state = [
            'version' => 1,
            'accounts' => $decoded['accounts'],
            'rateLimits' => $decoded['rateLimits'],
        ];
    }

    try {
        $outcome = $callback($state);
    } catch (Throwable $error) {
        $outcome = null;
    }
    if (!is_array($outcome) || count($outcome) < 2 || !is_bool($outcome[1])) {
        flock($lock, LOCK_UN);
        fclose($lock);
        return null;
    }

    if ($outcome[1]) {
        $json = json_encode($state, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR);
        $temporary = $directory . '/.worker-accounts-' . bin2hex(random_bytes(12)) . '.tmp';
        $written = @file_put_contents($temporary, $json, LOCK_EX);
        if ($written !== strlen($json)) {
            @unlink($temporary);
            flock($lock, LOCK_UN);
            fclose($lock);
            return null;
        }
        @chmod($temporary, 0600);
        if (!@rename($temporary, $storePath)) {
            @unlink($temporary);
            flock($lock, LOCK_UN);
            fclose($lock);
            return null;
        }
        @chmod($storePath, 0600);
    }

    flock($lock, LOCK_UN);
    fclose($lock);
    return [$outcome[0], $outcome[1]];
}

function workerAccountFindByEmail(array $state, string $email): ?array
{
    foreach ($state['accounts'] as $index => $account) {
        if (is_array($account) && isset($account['email'])
            && hash_equals((string)$account['email'], $email)) {
            $account['_index'] = $index;
            return $account;
        }
    }
    return null;
}

function workerAccountRole(array $account): string
{
    if (!array_key_exists('role', $account)) {
        return 'worker';
    }
    $role = $account['role'];
    return is_string($role) && in_array($role, ['worker', 'master', 'megrendelo'], true) ? $role : '';
}

function workerAccountFindByEmailAndRole(array $state, string $email, string $role): ?array
{
    foreach ($state['accounts'] as $index => $account) {
        if (is_array($account) && isset($account['email'])
            && hash_equals((string)$account['email'], $email)
            && workerAccountRole($account) === $role) {
            $account['_index'] = $index;
            return $account;
        }
    }
    return null;
}

function workerAccountRotatePendingVerification(
    array &$state,
    string $email,
    string $role,
    string $password,
    string $token,
    int $now
): ?array {
    $account = workerAccountFindByEmail($state, $email);
    if ($account === null
        || ($account['verified'] ?? null) !== false
        || workerAccountRole($account) !== $role
        || !is_string($account['passwordHash'] ?? null)
        || !password_verify($password, $account['passwordHash'])) {
        return null;
    }

    $account['verificationTokenHash'] = workerAccountTokenHash($token);
    $account['verificationExpiresAt'] = $now + WORKER_ACCOUNT_VERIFY_TTL;
    $account['updatedAt'] = gmdate('c', $now);
    $state['accounts'][$account['_index']] = $account;

    return ['firstName' => (string)($account['firstName'] ?? '')];
}

function workerAccountConsumeLimit(array &$state, string $scope, string $identity, int $maximum, int $window): bool
{
    $key = $scope . ':' . hash('sha256', $identity);
    $now = time();
    foreach ($state['rateLimits'] as $existingKey => $existingEvents) {
        if (!is_array($existingEvents)) {
            unset($state['rateLimits'][$existingKey]);
            continue;
        }
        $existingEvents = array_values(array_filter($existingEvents, static fn($event) =>
            is_int($event) && $event > $now - 86400 && $event <= $now
        ));
        if ($existingEvents) {
            $state['rateLimits'][$existingKey] = $existingEvents;
        } else {
            unset($state['rateLimits'][$existingKey]);
        }
    }
    if (!isset($state['rateLimits'][$key]) && count($state['rateLimits']) >= 10000) {
        return false;
    }
    $events = $state['rateLimits'][$key] ?? [];
    if (!is_array($events)) {
        $events = [];
    }
    $events = array_values(array_filter($events, static fn($event) =>
        is_int($event) && $event > $now - $window && $event <= $now
    ));
    if (count($events) >= $maximum) {
        $state['rateLimits'][$key] = $events;
        return false;
    }
    $events[] = $now;
    $state['rateLimits'][$key] = $events;
    return true;
}

function workerAccountRequestIp(): ?string
{
    $ip = trim((string)($_SERVER['REMOTE_ADDR'] ?? ''));
    return $ip !== '' && filter_var($ip, FILTER_VALIDATE_IP) ? $ip : null;
}

function workerAccountNormalizeEmail(mixed $value): ?string
{
    if (!is_string($value)) {
        return null;
    }
    $email = strtolower(trim($value));
    return strlen($email) <= 200 && filter_var($email, FILTER_VALIDATE_EMAIL) ? $email : null;
}

function workerAccountNormalizeName(mixed $value, int $maximum = 80): ?string
{
    if (!is_string($value)) {
        return null;
    }
    $name = preg_replace('/\s+/u', ' ', trim($value));
    if (!is_string($name) || $name === '' || mb_strlen($name, 'UTF-8') > $maximum
        || preg_match('/[\x00-\x1F\x7F]/', $name)
        || preg_match('/[^\p{L}\p{M} .\'’-]/u', $name)) {
        return null;
    }
    return $name;
}

function workerAccountNormalizePhone(mixed $value): ?string
{
    if (!is_string($value) || strlen($value) > 40 || preg_match('/[\x00-\x1F\x7F]/', $value)) {
        return null;
    }
    $phone = trim($value);
    $digits = preg_replace('/\D/', '', $phone);
    if (!is_string($digits) || strlen($digits) < 6 || strlen($digits) > 18
        || preg_match('/^[+0-9().\s\/-]+$/', $phone) !== 1) {
        return null;
    }
    return $phone;
}

function workerAccountNormalizeLocation(mixed $value, int $maximum = 100): ?string
{
    if (!is_string($value)) {
        return null;
    }
    $location = preg_replace('/\s+/u', ' ', trim($value));
    if (!is_string($location) || $location === '' || mb_strlen($location, 'UTF-8') > $maximum
        || preg_match('/[\x00-\x1F\x7F]/', $location)) {
        return null;
    }
    return $location;
}

function workerAccountValidatePassword(mixed $password): ?string
{
    if (!is_string($password) || mb_strlen($password, 'UTF-8') < 12 || strlen($password) > 128
        || preg_match('/[\x00-\x1F\x7F]/', $password)) {
        return null;
    }
    return $password;
}

function workerAccountNewOpaqueToken(): string
{
    return bin2hex(random_bytes(32));
}

function workerAccountTokenHash(string $token): string
{
    return hash('sha256', $token);
}

function workerAccountStartSession(): bool
{
    if (!workerAccountIsHttps() || headers_sent()) {
        return false;
    }
    if (session_status() === PHP_SESSION_ACTIVE) {
        return session_name() === WORKER_ACCOUNT_SESSION_NAME;
    }
    $sessionDirectory = workerAccountSessionStorageDirectory();
    if ($sessionDirectory === null) {
        return false;
    }

    ini_set('session.use_strict_mode', '1');
    ini_set('session.use_only_cookies', '1');
    ini_set('session.cookie_httponly', '1');
    ini_set('session.cookie_secure', '1');
    ini_set('session.cookie_samesite', 'Strict');
    ini_set('session.gc_maxlifetime', (string)WORKER_ACCOUNT_SESSION_TTL);
    if (ini_set('session.save_handler', 'files') === false
        || strtolower((string)ini_get('session.save_handler')) !== 'files') {
        return false;
    }
    $sessionSavePath = '0;0600;' . $sessionDirectory;
    if (ini_set('session.save_path', $sessionSavePath) === false
        || (string)ini_get('session.save_path') !== $sessionSavePath) {
        return false;
    }
    session_name(WORKER_ACCOUNT_SESSION_NAME);
    session_set_cookie_params([
        'lifetime' => 0,
        'path' => '/',
        'domain' => '',
        'secure' => true,
        'httponly' => true,
        'samesite' => 'Strict',
    ]);
    if (!@session_start()) {
        return false;
    }
    if (!isset($_SESSION['worker_csrf']) || !is_string($_SESSION['worker_csrf'])
        || strlen($_SESSION['worker_csrf']) !== 64) {
        $_SESSION['worker_csrf'] = workerAccountNewOpaqueToken();
    }
    return true;
}

function workerAccountRotateSession(?string $accountId = null, int $sessionVersion = 1): bool
{
    if (session_status() !== PHP_SESSION_ACTIVE || session_name() !== WORKER_ACCOUNT_SESSION_NAME) {
        return false;
    }
    if (!@session_regenerate_id(true)) {
        return false;
    }
    if ($accountId === null) {
        unset($_SESSION['worker_account_id']);
        unset($_SESSION['worker_session_version']);
    } else {
        $_SESSION['worker_account_id'] = $accountId;
        $_SESSION['worker_session_version'] = $sessionVersion;
    }
    $_SESSION['worker_csrf'] = workerAccountNewOpaqueToken();
    return true;
}

function workerAccountEndSession(): void
{
    if (session_status() !== PHP_SESSION_ACTIVE || session_name() !== WORKER_ACCOUNT_SESSION_NAME) {
        return;
    }
    $_SESSION = [];
    if (ini_get('session.use_cookies')) {
        $parameters = session_get_cookie_params();
        setcookie(session_name(), '', [
            'expires' => time() - 42000,
            'path' => $parameters['path'] ?: '/',
            'domain' => $parameters['domain'] ?? '',
            'secure' => true,
            'httponly' => true,
            'samesite' => 'Strict',
        ]);
    }
    session_destroy();
}

function workerValidCsrf(string $token): bool
{
    return session_status() === PHP_SESSION_ACTIVE
        && session_name() === WORKER_ACCOUNT_SESSION_NAME
        && $token !== ''
        && isset($_SESSION['worker_csrf'])
        && is_string($_SESSION['worker_csrf'])
        && hash_equals($_SESSION['worker_csrf'], $token);
}

function workerCurrentAccount(string $expectedRole = 'worker'): ?array
{
    if (session_status() !== PHP_SESSION_ACTIVE
        || session_name() !== WORKER_ACCOUNT_SESSION_NAME
        || !isset($_SESSION['worker_account_id'])
        || !is_string($_SESSION['worker_account_id'])) {
        return null;
    }

    $accountId = $_SESSION['worker_account_id'];
    $result = workerAccountWithStore(static function (array &$state) use ($accountId, $expectedRole): array {
        foreach ($state['accounts'] as $account) {
            if (is_array($account) && isset($account['id'])
                && is_string($account['id']) && hash_equals($account['id'], $accountId)
                && is_int($account['sessionVersion'] ?? null)
                && isset($_SESSION['worker_session_version'])
                && is_int($_SESSION['worker_session_version'])
                && $_SESSION['worker_session_version'] === $account['sessionVersion']
                && ($account['verified'] ?? null) === true
                && workerAccountRole($account) === $expectedRole) {
                return [workerAccountPublicIdentity($account), false];
            }
        }
        return [null, false];
    });

    if (!is_array($result) || !is_array($result[0] ?? null)) {
        return null;
    }
    return $result[0];
}

function workerOwnsProfileRecord(array $record): bool
{
    $account = workerCurrentAccount();
    $ownerId = $record['ownerAccountId'] ?? $record['accountId'] ?? null;
    return $account !== null && is_string($ownerId)
        && hash_equals($account['id'], $ownerId);
}

function workerAccountSameOriginRequest(): bool
{
    $origin = isset($_SERVER['HTTP_ORIGIN']) ? parse_url((string)$_SERVER['HTTP_ORIGIN']) : false;
    $host = strtolower(preg_replace('/:\d+$/', '', (string)($_SERVER['HTTP_HOST'] ?? '')));
    $originHost = is_array($origin) ? strtolower((string)($origin['host'] ?? '')) : '';
    if (!is_array($origin)
        || strtolower((string)($origin['scheme'] ?? '')) !== 'https'
        || !in_array($host, ['szakmester.hu', 'www.szakmester.hu'], true)
        || !in_array($originHost, ['szakmester.hu', 'www.szakmester.hu'], true)
        || preg_replace('/^www\./', '', $originHost) !== preg_replace('/^www\./', '', $host)
        || (isset($origin['port']) && (int)$origin['port'] !== 443)
        || isset($origin['user']) || isset($origin['pass'])
        || isset($origin['path']) || isset($origin['query']) || isset($origin['fragment'])) {
        return false;
    }
    $fetchSite = strtolower((string)($_SERVER['HTTP_SEC_FETCH_SITE'] ?? ''));
    return $fetchSite === '' || $fetchSite === 'same-origin';
}

function workerAccountPublicIdentity(array $account): array
{
    $firstName = (string)($account['firstName'] ?? '');
    // Older email-only signup assigned the private login identifier as a name.
    // Do not offer that generated placeholder as a public application name.
    if (!empty($account['emailRegistrationConsentAt'])
        && (string)($account['lastName'] ?? '') === ''
        && $firstName === (string)($account['username'] ?? '')) {
        $firstName = '';
    }
    return [
        'id' => (string)$account['id'],
        'role' => workerAccountRole($account),
        'verified' => true,
        'firstName' => $firstName,
        'lastName' => (string)($account['lastName'] ?? ''),
        'email' => (string)($account['email'] ?? ''),
        'phone' => (string)($account['phone'] ?? ''),
        'county' => (string)($account['county'] ?? ''),
        'city' => (string)($account['city'] ?? ''),
    ];
}

function workerAccountMail(string $to, string $subject, string $body): bool
{
    require_once __DIR__ . '/email-registration-mailer.php';
    $host = preg_replace('/^www\./', '', strtolower(explode(':',(string)($_SERVER['HTTP_HOST'] ?? ''))[0]));
    $brands = ['szakmester.hu'=>'Szakmester.hu','masterbun.ro'=>'Masterbun.ro',
        'dobrymistrz.pl'=>'Dobrymistrz.pl','fachmeister.eu'=>'Fachmeister.eu',
        'mojmajstor.eu'=>'Mojmajstor.eu','werkbijons.eu'=>'Werkbijons.eu'];
    // CLI scheduler passes the actual country domain; never guess an SMTP sender.
    if (!isset($brands[$host])) return false;
    return emailRegistrationSend(['brand'=>$brands[$host]],$to,$subject,$body);
}