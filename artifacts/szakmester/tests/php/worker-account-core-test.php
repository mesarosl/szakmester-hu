<?php
declare(strict_types=1);

require_once __DIR__ . '/../../public/php/worker-account-core.php';

function workerAccountTestAssert(bool $condition, string $message): void
{
    if (!$condition) {
        throw new RuntimeException($message);
    }
}

function workerAccountTestRemoveTree(string $directory): void
{
    if (!is_dir($directory)) {
        return;
    }
    $entries = scandir($directory);
    if (!is_array($entries)) {
        return;
    }
    foreach ($entries as $entry) {
        if ($entry === '.' || $entry === '..') {
            continue;
        }
        $path = $directory . DIRECTORY_SEPARATOR . $entry;
        if (is_dir($path) && !is_link($path)) {
            workerAccountTestRemoveTree($path);
        } else {
            @unlink($path);
        }
    }
    @rmdir($directory);
}

$root = sys_get_temp_dir() . '/worker-account-test-' . bin2hex(random_bytes(8));
$public = $root . '/public';
$privateParent = $root . '/private';
$private = $privateParent . '/accounts';
mkdir($public, 0700, true);
mkdir($privateParent, 0700, true);
mkdir($private, 0700, true);
$_SERVER['DOCUMENT_ROOT'] = $public;
$_SERVER['HTTPS'] = 'on';
$_SERVER['HTTP_HOST'] = 'szakmester.hu';
$_SERVER['HTTP_ORIGIN'] = 'https://szakmester.hu';
$_SERVER['HTTP_SEC_FETCH_SITE'] = 'same-origin';
$_SERVER['REMOTE_ADDR'] = '192.0.2.10';
putenv('WORKER_ACCOUNT_TEST_STORAGE_DIR=' . $private);

try {
    $resolved = workerAccountStorageDirectory();
    workerAccountTestAssert($resolved === realpath($private), 'The configured private directory should be accepted.');
    workerAccountTestAssert(!is_dir($public . '/admin-data'), 'The helper must not create public/admin-data.');
    workerAccountTestAssert(!file_exists($private . '/.htaccess'), 'The secret store must not rely on .htaccess.');

    workerAccountTestAssert(workerAccountNormalizeEmail(' Test.User@example.com ') === 'test.user@example.com', 'Email normalization should lowercase and trim.');
    workerAccountTestAssert(workerAccountNormalizeEmail('invalid') === null, 'Malformed email should be rejected.');
    workerAccountTestAssert(workerAccountNormalizeName('Éva Anna') === 'Éva Anna', 'Unicode names should be accepted.');
    workerAccountTestAssert(workerAccountNormalizeName('Anna<script>') === null, 'Markup in names should be rejected.');
    workerAccountTestAssert(workerAccountNormalizePhone('+36 30 123 4567') !== null, 'International phone punctuation should be accepted.');
    workerAccountTestAssert(workerAccountNormalizePhone('abc123') === null, 'Non-phone characters should be rejected.');
    workerAccountTestAssert(workerAccountValidatePassword('abcdefghijkl') === 'abcdefghijkl', 'A 12-character password should pass.');
    workerAccountTestAssert(workerAccountValidatePassword('short') === null, 'A short password should fail.');
    workerAccountTestAssert(workerAccountRole(['email' => 'legacy@example.com']) === 'worker', 'Legacy records without a role must remain worker accounts.');
    workerAccountTestAssert(workerAccountRole(['role' => 'master']) === 'master', 'The master role should be preserved.');
    workerAccountTestAssert(workerAccountRole(['role' => 'unknown']) === '', 'An invalid persisted role must fail closed.');

    $secret = workerAccountNewOpaqueToken();
    workerAccountTestAssert(preg_match('/^[a-f0-9]{64}$/', $secret) === 1, 'Opaque tokens should contain 256 bits of hexadecimal entropy.');
    workerAccountTestAssert(workerAccountTokenHash($secret) !== $secret, 'Only the token hash should be persisted.');

    $fixture = [
        'id' => 'worker-account-test-id',
        'verified' => true,
        'sessionVersion' => 3,
        'firstName' => 'Éva',
        'lastName' => 'Példa',
        'email' => 'eva@example.com',
        'phone' => '+36 30 123 4567',
        'county' => 'Pest',
        'city' => 'Érd',
        'passwordHash' => password_hash('correct-horse-battery', PASSWORD_DEFAULT),
        'verificationTokenHash' => null,
        'verificationExpiresAt' => null,
        'resetTokenHash' => null,
        'resetExpiresAt' => null,
        'createdAt' => gmdate('c'),
        'updatedAt' => gmdate('c'),
    ];
    $saved = workerAccountWithStore(static function (array &$state) use ($fixture): array {
        $state['accounts'][] = $fixture;
        return [true, true];
    });
    workerAccountTestAssert(is_array($saved) && $saved[0] === true, 'The locked account store should accept a valid update.');
    $masterFixture = [
        'id' => 'master-account-test-id',
        'role' => 'master',
        'verified' => true,
        'sessionVersion' => 1,
        'firstName' => 'Mester',
        'lastName' => 'Példa',
        'email' => 'master@example.com',
        'phone' => '',
        'county' => '',
        'city' => '',
        'passwordHash' => password_hash('master-correct-password', PASSWORD_DEFAULT),
    ];
    $savedMaster = workerAccountWithStore(static function (array &$state) use ($masterFixture): array {
        $state['accounts'][] = $masterFixture;
        return [true, true];
    });
    workerAccountTestAssert(is_array($savedMaster) && $savedMaster[0] === true, 'A separate master-role account should share the existing account store.');
    $legacyLookup = workerAccountWithStore(static function (array &$state): array {
        return [
            [
                'legacyWorker' => workerAccountFindByEmailAndRole($state, 'eva@example.com', 'worker'),
                'masterMismatch' => workerAccountFindByEmailAndRole($state, 'eva@example.com', 'master'),
            ],
            false,
        ];
    });
    workerAccountTestAssert(
        is_array($legacyLookup)
            && is_array($legacyLookup[0]['legacyWorker'] ?? null)
            && ($legacyLookup[0]['masterMismatch'] ?? null) === null,
        'A legacy worker email must not authenticate as a master account.'
    );
    $crossRoleLookup = workerAccountWithStore(static function (array &$state): array {
        return [workerAccountFindByEmailAndRole($state, 'master@example.com', 'worker'), false];
    });
    workerAccountTestAssert(is_array($crossRoleLookup) && $crossRoleLookup[0] === null, 'Role-specific lookup must reject cross-role access.');
    $pendingPasswordHash = password_hash('pending-original-password', PASSWORD_DEFAULT);
    $pendingFixture = [
        'id' => 'pending-account-test-id',
        'role' => 'megrendelo',
        'verified' => false,
        'sessionVersion' => 1,
        'firstName' => 'Megrendelő',
        'lastName' => 'Példa',
        'email' => 'pending@example.com',
        'phone' => '',
        'county' => '',
        'city' => '',
        'passwordHash' => $pendingPasswordHash,
        'verificationTokenHash' => workerAccountTokenHash(str_repeat('a', 64)),
        'verificationExpiresAt' => time() - 1,
        'createdAt' => gmdate('c'),
        'updatedAt' => gmdate('c'),
    ];
    $pendingState = ['accounts' => [$pendingFixture]];
    $wrongPasswordState = $pendingState;
    $wrongPasswordRetry = workerAccountRotatePendingVerification(
        $wrongPasswordState,
        'pending@example.com',
        'megrendelo',
        'different-password',
        str_repeat('b', 64),
        time()
    );
    workerAccountTestAssert($wrongPasswordRetry === null && $wrongPasswordState === $pendingState, 'A pending signup retry must not rotate its token for a different password.');
    $wrongRoleState = $pendingState;
    $wrongRoleRetry = workerAccountRotatePendingVerification(
        $wrongRoleState,
        'pending@example.com',
        'master',
        'pending-original-password',
        str_repeat('c', 64),
        time()
    );
    workerAccountTestAssert($wrongRoleRetry === null && $wrongRoleState === $pendingState, 'A pending signup retry must preserve exact role and global email uniqueness.');
    $newVerificationToken = str_repeat('d', 64);
    $retryNow = time();
    $pendingRetry = workerAccountRotatePendingVerification(
        $pendingState,
        'pending@example.com',
        'megrendelo',
        'pending-original-password',
        $newVerificationToken,
        $retryNow
    );
    workerAccountTestAssert(is_array($pendingRetry) && $pendingRetry['firstName'] === 'Megrendelő', 'The original pending account owner should be able to retry verification.');
    workerAccountTestAssert(
        $pendingState['accounts'][0]['verificationTokenHash'] === workerAccountTokenHash($newVerificationToken)
            && $pendingState['accounts'][0]['verificationExpiresAt'] === $retryNow + WORKER_ACCOUNT_VERIFY_TTL,
        'A retry must rotate the stored token hash and extend its validity.'
    );
    workerAccountTestAssert(
        $pendingState['accounts'][0]['passwordHash'] === $pendingPasswordHash
            && $pendingState['accounts'][0]['role'] === 'megrendelo'
            && $pendingState['accounts'][0]['firstName'] === 'Megrendelő',
        'A pending verification retry must not overwrite credentials, role, or profile fields.'
    );
    $verifiedState = ['accounts' => [$fixture]];
    workerAccountTestAssert(
        workerAccountRotatePendingVerification(
            $verifiedState,
            'eva@example.com',
            'worker',
            'correct-horse-battery',
            str_repeat('e', 64),
            time()
        ) === null,
        'Verified duplicate accounts must never be re-registered or have verification tokens rotated.'
    );
    workerAccountTestAssert(is_file($private . '/worker-accounts.json'), 'The account JSON should be written only to private storage.');
    $storePermissions = fileperms($private . '/worker-accounts.json');
    workerAccountTestAssert(is_int($storePermissions) && ($storePermissions & 0077) === 0, 'The account JSON must be owner-only.');
    $lockPermissions = fileperms($private . '/worker-accounts.lock');
    workerAccountTestAssert(is_int($lockPermissions) && ($lockPermissions & 0077) === 0, 'The account lock must be owner-only.');

    $badDirectory = $public . '/admin-data';
    workerAccountTestAssert(
        workerAccountResolvePrivateDirectory($badDirectory, realpath($public) ?: $public) === null,
        'A path inside the document root must fail closed.'
    );
    workerAccountTestAssert(!is_dir($badDirectory), 'An unsafe in-document-root path must not be created.');

    $linkPath = $root . '/private-link';
    if (@symlink($private, $linkPath)) {
        workerAccountTestAssert(
            workerAccountResolvePrivateDirectory($linkPath, realpath($public) ?: $public) === null,
            'A symlink to private storage must fail closed.'
        );
    }
    $publicAlias = $root . '/public-alias';
    if (@symlink($privateParent, $publicAlias)) {
        workerAccountTestAssert(
            workerAccountResolvePrivateDirectory($publicAlias . '/accounts', realpath($public) ?: $public) === null,
            'A private store reachable through a symlink path must fail closed.'
        );
    }

    $sessionsDirectory = $private . '/sessions';
    $testSessionHandler = new SessionHandler();
    workerAccountTestAssert(session_set_save_handler($testSessionHandler, true), 'The test must register a non-default session handler.');
    workerAccountTestAssert(
        strtolower((string)ini_get('session.save_handler')) === 'user',
        'The test session handler should initially be non-default.'
    );
    workerAccountTestAssert(
        workerAccountSessionStorageDirectory() === realpath($sessionsDirectory),
        'The private account store should provide its own session subdirectory.'
    );
    $sessionPermissions = fileperms($sessionsDirectory);
    workerAccountTestAssert(
        is_int($sessionPermissions) && ($sessionPermissions & 0077) === 0,
        'The private session subdirectory must be owner-only.'
    );
    workerAccountTestAssert(workerAccountStartSession(), 'An HTTPS session should start.');
    workerAccountTestAssert(
        strtolower((string)ini_get('session.save_handler')) === 'files',
        'Session startup must switch a non-default handler to files.'
    );
    workerAccountTestAssert(session_name() === WORKER_ACCOUNT_SESSION_NAME, 'The worker session must use its own cookie name.');
    workerAccountTestAssert(
        str_contains(session_save_path(), $sessionsDirectory),
        'PHP session files should be stored in the private account session subdirectory.'
    );
    $cookieSettings = session_get_cookie_params();
    workerAccountTestAssert(
        ($cookieSettings['secure'] ?? false) === true
            && ($cookieSettings['httponly'] ?? false) === true
            && ($cookieSettings['samesite'] ?? '') === 'Strict',
        'The session cookie must be Secure, HttpOnly and SameSite=Strict.'
    );
    workerAccountTestAssert(workerValidCsrf((string)$_SESSION['worker_csrf']), 'The session CSRF token should validate.');
    workerAccountTestAssert(!workerValidCsrf('not-the-session-token'), 'A token from another session should fail.');
    workerAccountTestAssert(workerAccountRotateSession($fixture['id'], 3), 'The login path should regenerate the session and bind the verified account.');
    workerAccountTestAssert(workerCurrentAccount()['email'] === 'eva@example.com', 'The current account should expose its verified identity to same-site PHP callers.');
    workerAccountTestAssert(workerCurrentAccount()['role'] === 'worker', 'Legacy worker identity should explicitly expose its worker role.');
    workerAccountTestAssert(workerCurrentAccount('master') === null, 'A worker session must not satisfy a master status/profile check.');
    workerAccountTestAssert(workerOwnsProfileRecord(['ownerAccountId' => $fixture['id']]), 'The active account should own its own record.');
    workerAccountTestAssert(!workerOwnsProfileRecord(['ownerAccountId' => 'some-other-account']), 'The active account must not own another account record.');
    workerAccountTestAssert(workerAccountRotateSession($masterFixture['id'], 1), 'A master login should use the shared session mechanism.');
    workerAccountTestAssert(workerCurrentAccount('master')['role'] === 'master', 'A master session should expose its exact role.');
    workerAccountTestAssert(workerCurrentAccount() === null, 'A master session must not be treated as a worker for current profile access.');
    workerAccountTestAssert(!workerOwnsProfileRecord(['ownerAccountId' => $masterFixture['id']]), 'Master sessions must not own worker profile records.');
    workerAccountTestAssert(workerAccountRotateSession($fixture['id'], 3), 'The worker session should be restorable for revocation checks.');

    $rotated = workerAccountWithStore(static function (array &$state): array {
        $state['accounts'][0]['sessionVersion'] = 4;
        return [true, true];
    });
    workerAccountTestAssert(is_array($rotated) && $rotated[0] === true, 'A password-reset revocation fixture should save.');
    workerAccountTestAssert(workerCurrentAccount() === null, 'Incrementing the session version should revoke all prior sessions.');
    workerAccountEndSession();

    $limits = ['rateLimits' => []];
    workerAccountTestAssert(workerAccountConsumeLimit($limits, 'login-ip', '192.0.2.42', 2, 60), 'First rate-limited action should be accepted.');
    workerAccountTestAssert(workerAccountConsumeLimit($limits, 'login-ip', '192.0.2.42', 2, 60), 'Second rate-limited action should be accepted.');
    workerAccountTestAssert(!workerAccountConsumeLimit($limits, 'login-ip', '192.0.2.42', 2, 60), 'Actions above the configured limit should fail closed.');
    $serializedRateLimits = json_encode($limits['rateLimits']);
    workerAccountTestAssert(is_string($serializedRateLimits) && !str_contains($serializedRateLimits, '192.0.2.42'), 'Rate limits should not persist raw IP addresses.');

    $corruptDirectory = $root . '/private/corrupt';
    mkdir($corruptDirectory, 0700, true);
    file_put_contents($corruptDirectory . '/worker-accounts.json', '{broken', LOCK_EX);
    chmod($corruptDirectory . '/worker-accounts.json', 0600);
    putenv('WORKER_ACCOUNT_TEST_STORAGE_DIR=' . $corruptDirectory);
    workerAccountTestAssert(workerAccountWithStore(static fn(array &$state): array => [true, false]) === null, 'Corrupt JSON must fail closed and never be silently reset.');

    putenv('WORKER_ACCOUNT_TEST_STORAGE_DIR');
    putenv('WORKER_ACCOUNT_PRIVATE_DATA_DIR=' . $public . '/private-accounts');
    $normalProductionPath = workerAccountStorageDirectory();
    workerAccountTestAssert($normalProductionPath === null, 'A configured public directory must never be used as account storage.');
    workerAccountTestAssert(!is_dir($public . '/private-accounts'), 'The account helper must not create an unsafe configured directory.');
    echo "Worker account core tests passed.\n";
} finally {
    workerAccountEndSession();
    putenv('WORKER_ACCOUNT_TEST_STORAGE_DIR');
    putenv('WORKER_ACCOUNT_PRIVATE_DATA_DIR');
    workerAccountTestRemoveTree($root);
}