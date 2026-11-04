<?php
declare(strict_types=1);

$root = sys_get_temp_dir() . '/szakmester-text-sync-' . bin2hex(random_bytes(8));
mkdir($root, 0700, true);
mkdir($root . '/admin-data', 0700, true);
mkdir($root . '/data', 0700, true);
mkdir($root . '/services/adriagroup/module', 0700, true);
file_put_contents($root . '/admin-data/.htaccess', "Deny from all\n");
putenv('HU_TEXT_SYNC_TEST_ROOT=' . $root);
$sessionKey = bin2hex(random_bytes(32));
file_put_contents($root . '/admin-data/admin-credentials.php',
    '<?php return ' . var_export(['passwordHash' => password_hash('test-only', PASSWORD_DEFAULT), 'sessionKey' => $sessionKey], true) . ';');
$config = [
    'slogan' => 'Régi főcím',
    'phone' => '+36 30 111 2222',
    'phone_href' => 'tel:+36301112222',
    'sliders' => [['title' => 'Régi slider', 'subtitle' => '', 'badge' => '', 'cta' => '', 'ctaSecondary' => '']],
];
$article = ['id' => 7, 'title' => 'Cikk cím', 'subtitle' => '', 'excerpt' => '', 'content' => 'Régi cikk szöveg', 'sections' => []];
$publicSettings = ['phone' => $config['phone'], 'sliders' => $config['sliders']];
file_put_contents($root . '/admin-data/site-config.json', json_encode($config, JSON_UNESCAPED_UNICODE));
file_put_contents($root . '/admin-data/articles.json', json_encode([$article], JSON_UNESCAPED_UNICODE));
file_put_contents($root . '/admin-data/settings.json', json_encode(['site_name' => 'Szakmester', 'tagline' => 'Mesterek', 'footer_note' => '']));
file_put_contents($root . '/data/site-settings.json', json_encode($publicSettings, JSON_UNESCAPED_UNICODE));
file_put_contents($root . '/data/home-hero-defaults.json', json_encode(['entries' => []]));
require_once __DIR__ . '/../../public/php/text-sync-core.php';

function textSyncAssert(bool $condition, string $message): void {
    if (!$condition) throw new RuntimeException('FAIL: ' . $message);
}

try {
    $_SERVER['HTTP_HOST'] = 'www.szakmester.hu';
    $_SERVER['HTTP_ORIGIN'] = 'https://www.szakmester.hu';
    $_COOKIE['sz_adm4'] = hash_hmac('sha256', 'szakmester:admin:v2', $sessionKey);
    textSyncAssert(huTextSyncAdminIsValid(), 'The project-native main-admin cookie is accepted.');
    $_SERVER['HTTP_X_ADMIN_CSRF'] = hash_hmac('sha256', 'szakmester-text-sync', $_COOKIE['sz_adm4']);
    textSyncAssert(huTextSyncCsrfValid(), 'Action-scoped CSRF token verifies.');
    $_SERVER['HTTP_X_ADMIN_CSRF'] = str_repeat('0', 64);
    textSyncAssert(!huTextSyncCsrfValid(), 'Wrong CSRF token is rejected.');
    $_SERVER['HTTP_X_ADMIN_CSRF'] = hash_hmac('sha256', 'szakmester-text-sync', $_COOKIE['sz_adm4']);

    $state = ['elements' => [], 'history' => []];
    huTextSyncRecordExternalChanges($state, ['articles:7:content' => 'A'], ['articles:7:content' => 'B'], 'legacy-admin', huTextSyncAdminPrincipal());
    textSyncAssert($state['history']['articles:7:content'][0]['version'] === 0
        && $state['history']['articles:7:content'][0]['content'] === 'A', 'First legacy edit archives its old value at v0.');
    textSyncAssert($state['elements']['articles:7:content']['version'] === 1, 'First legacy edit advances to v1.');
    textSyncAssert($state['history']['articles:7:content'][0]['actor']['type'] === 'native-main-admin'
        && $state['history']['articles:7:content'][0]['operation'] === 'legacy-admin', 'History includes verified actor class and operation, never the cookie.');
    $boundary = ['elements' => ['boundary:id:field' => [
        'version' => 2147483646, 'content' => 'Before max', 'hash' => hash('sha256', 'Before max'),
    ]], 'history' => []];
    huTextSyncRecordExternalChanges($boundary, ['boundary:id:field' => 'Before max'], ['boundary:id:field' => 'At max'], 'save', huTextSyncAdminPrincipal());
    textSyncAssert($boundary['elements']['boundary:id:field']['version'] === 2147483647,
        'Version 2147483646 can increment once to the valid maximum.');
    for ($version = 1; $version <= 105; $version++) {
        huTextSyncHistoryAppend($state, 'articles:7:content', $version, 'v' . $version, 'save', huTextSyncAdminPrincipal());
    }
    textSyncAssert(count($state['history']['articles:7:content']) === 106, 'History has no silent retention cap.');

    textSyncAssert(huTextSyncGet('articles:7:content')['content'] === 'Régi cikk szöveg', 'Allowlisted current content can be read.');
    textSyncAssert(huTextSyncGet('../admin-credentials.php') === null, 'Filesystem paths cannot be used as element IDs.');
    textSyncAssert(huTextSyncValidateContent('site-config:hero-home:heading', str_repeat('á', 111)) !== null,
        'Hero heading limit follows the public content renderer/admin schema.');
    textSyncAssert(huTextSyncValidateContent('site-config:hero-home:heading', str_repeat('á', 110)) === null,
        'Valid hero heading length is accepted.');
    textSyncAssert(huTextSyncValidateContent('site-config:site:info_messages.12', 'Extra') !== null,
        'Info strip cannot exceed the existing twelve-message limit.');

    $articlePath = $root . '/admin-data/articles.json';
    $raw = file_get_contents($articlePath);
    huTextSyncRememberRead($articlePath, $raw);
    $article['content'] = 'Első új szöveg';
    textSyncAssert(huTextSyncWriteLegacy($articlePath, [$article]) === true, 'Existing admin writer uses the shared CAS/journal helper.');
    $state = huTextSyncLoadState();
    textSyncAssert($state['history']['articles:7:content'][0]['content'] === 'Régi cikk szöveg',
        'First admin-form save preserves the exact prior stored text.');
    textSyncAssert($state['history']['articles:7:content'][0]['operation'] === 'legacy-admin',
        'Ordinary PHP admin saves receive legacy-admin provenance.');

    $configPath = $root . '/admin-data/site-config.json';
    $configRaw = file_get_contents($configPath);
    huTextSyncRememberRead($configPath, $configRaw);
    $config['slogan'] = 'Friss főcím';
    textSyncAssert(huTextSyncWriteLegacy($configPath, $config) === true, 'Legacy config save journals the public settings mirror.');
    $mirrored = json_decode((string)file_get_contents($root . '/data/site-settings.json'), true);
    textSyncAssert(($mirrored['slogan'] ?? null) === 'Friss főcím' && huTextSyncMirrorWasWritten(),
        'Approved site-config copy reaches the public renderer source.');
    textSyncAssert(huTextSyncWriteLegacy($root . '/data/site-settings.json', $mirrored) === true,
        'The old admin duplicate mirror writer does not overwrite the transaction mirror.');

    $article['content'] = 'Out-of-band edit';
    file_put_contents($articlePath, json_encode([$article], JSON_UNESCAPED_UNICODE));
    $state = huTextSyncLoadState();
    $records = huTextSyncEnumerate($state);
    textSyncAssert(($state['elements']['articles:7:content']['version'] ?? -1) === 2,
        'Legacy/out-of-band edits are detected by content hash and advance the version.');
    textSyncAssert(end($state['history']['articles:7:content'])['operation'] === 'external',
        'Out-of-band version provenance is explicit.');

    $config['slogan'] = 'Journal recovery';
    $nextConfigRaw = json_encode($config, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    $beforeConfigRaw = file_get_contents($configPath);
    $publicPath = $root . '/data/site-settings.json';
    $beforePublicRaw = file_get_contents($publicPath);
    $nextPublicRaw = huTextSyncMirrorForConfig($config);
    $journalState = huTextSyncLoadState();
    $journalFiles = [
        ['name' => 'site-config.json', 'beforeHash' => hash('sha256', $beforeConfigRaw), 'afterRaw' => $nextConfigRaw],
        ['name' => 'site-settings.json', 'beforeHash' => hash('sha256', $beforePublicRaw), 'afterRaw' => $nextPublicRaw],
    ];
    textSyncAssert(huTextSyncPrepareJournal($journalFiles, $journalState), 'Write-ahead journal is prepared.');
    textSyncAssert(huTextSyncAtomicBytes($configPath, $nextConfigRaw), 'First side of an interrupted journal is written.');
    $recoveryLock = huTextSyncLock();
    textSyncAssert(is_resource($recoveryLock), 'An interrupted journal safely recovers under lock.');
    huTextSyncUnlock($recoveryLock);
    $recoveredPublic = json_decode((string)file_get_contents($publicPath), true);
    textSyncAssert(($recoveredPublic['slogan'] ?? null) === 'Journal recovery'
        && !is_file(huTextSyncJournalPath()), 'Interrupted multi-file journal completes and is cleared.');

    if (!function_exists('proc_open')) throw new RuntimeException('FAIL: proc_open is required for the concurrent-lock test.');
    $ready = $root . '/lock-ready';
    $helper = realpath(__DIR__ . '/../../public/php/text-sync-core.php');
    $childCode = 'putenv(' . var_export('HU_TEXT_SYNC_TEST_ROOT=' . $root, true) . ');'
        . 'require ' . var_export($helper, true) . ';'
        . '$lock=huTextSyncLock();if(!is_resource($lock))exit(2);'
        . 'file_put_contents(' . var_export($ready, true) . ',"ready");usleep(400000);huTextSyncUnlock($lock);';
    $pipes = [];
    $process = proc_open([PHP_BINARY, '-r', $childCode], [0 => ['pipe', 'r'], 1 => ['pipe', 'w'], 2 => ['pipe', 'w']], $pipes);
    if (!is_resource($process)) throw new RuntimeException('FAIL: concurrent lock worker did not start.');
    fclose($pipes[0]);
    $deadline = microtime(true) + 3;
    while (!is_file($ready) && microtime(true) < $deadline) usleep(10_000);
    textSyncAssert(is_file($ready), 'Concurrent lock worker acquired the shared lock.');
    $probe = fopen(huTextSyncLockPath(), 'c');
    $acquiredWhileHeld = flock($probe, LOCK_EX | LOCK_NB);
    if ($acquiredWhileHeld) flock($probe, LOCK_UN);
    fclose($probe);
    textSyncAssert(!$acquiredWhileHeld, 'A competing process cannot enter the write critical section.');
    proc_close($process);
    $afterWorker = huTextSyncLock();
    textSyncAssert(is_resource($afterWorker), 'The serialized write lock is available after the first writer exits.');
    huTextSyncUnlock($afterWorker);
    echo "PASS native auth/CSRF, field limits, old-value archive, actor provenance, unlimited history and out-of-band hash reconciliation.\n";
} finally {
    $iterator = new RecursiveIteratorIterator(new RecursiveDirectoryIterator($root, FilesystemIterator::SKIP_DOTS), RecursiveIteratorIterator::CHILD_FIRST);
    foreach ($iterator as $entry) $entry->isDir() ? rmdir($entry->getPathname()) : unlink($entry->getPathname());
    rmdir($root);
    putenv('HU_TEXT_SYNC_TEST_ROOT');
}
