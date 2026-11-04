<?php
declare(strict_types=1);

if (!function_exists('curl_init')) throw new RuntimeException('curl extension is required for the isolated HTTP integration test.');
$root = sys_get_temp_dir() . '/szakmester-text-sync-http-' . bin2hex(random_bytes(8));
mkdir($root, 0700, true);
mkdir($root . '/admin-data', 0700, true);
mkdir($root . '/data', 0700, true);
file_put_contents($root . '/admin-data/.htaccess', "Deny from all\n");
$sessionKey = bin2hex(random_bytes(32));
file_put_contents($root . '/admin-data/admin-credentials.php',
    '<?php return ' . var_export(['passwordHash' => password_hash('test-only', PASSWORD_DEFAULT), 'sessionKey' => $sessionKey], true) . ';');
file_put_contents($root . '/admin-data/articles.json', json_encode([[
    'id' => 7, 'title' => 'HTTP test', 'subtitle' => '', 'excerpt' => '',
    'content' => 'Original szöveg', 'sections' => [], 'published' => true,
]], JSON_UNESCAPED_UNICODE));
file_put_contents($root . '/admin-data/site-config.json', json_encode(['slogan' => 'Régi főcím', 'sliders' => []], JSON_UNESCAPED_UNICODE));
file_put_contents($root . '/admin-data/settings.json', json_encode(['site_name' => 'Szakmester', 'tagline' => '', 'footer_note' => '']));
file_put_contents($root . '/admin-data/pricing.json', json_encode([
    'plans' => [['slug' => 'basic', 'name' => 'Alap', 'description' => 'Alap leírás', 'price' => '1 000 Ft', 'features' => ['Első funkció'], 'metaTitle' => '', 'metaDescription' => '']],
    'lucky' => ['slug' => 'lucky', 'name' => 'Szerencsés', 'description' => 'Külön csomag', 'price' => '2 000 Ft', 'features' => ['Akció'], 'metaTitle' => '', 'metaDescription' => ''],
], JSON_UNESCAPED_UNICODE));
file_put_contents($root . '/data/site-settings.json', json_encode(['phone' => '+36 30 123 4567', 'sliders' => []]));
file_put_contents($root . '/data/home-hero-defaults.json', json_encode(['entries' => []]));

$socket = stream_socket_server('tcp://127.0.0.1:0', $errno, $error);
if (!$socket) throw new RuntimeException('Cannot reserve an isolated test port.');
$address = stream_socket_get_name($socket, false);
fclose($socket);
$port = (int)substr(strrchr((string)$address, ':'), 1);
$docroot = realpath(__DIR__ . '/../../public');
$logPath = $root . '/server.log';
$log = fopen($logPath, 'ab');
$env = ['PATH' => (string)getenv('PATH'), 'HU_TEXT_SYNC_TEST_ROOT' => $root];
$server = proc_open([PHP_BINARY, '-S', '127.0.0.1:' . $port, '-t', $docroot],
    [0 => ['pipe', 'r'], 1 => $log, 2 => $log], $pipes, null, $env);
if (!is_resource($server)) throw new RuntimeException('Could not start isolated PHP endpoint test server.');
fclose($pipes[0]);
$base = 'http://127.0.0.1:' . $port;
$ownerCookie = hash_hmac('sha256', 'szakmester:admin:v2', $sessionKey);

function syncHttp(
    string $method,
    string $path,
    ?string $cookie = null,
    ?string $csrf = null,
    ?string $body = null,
    bool $sendOrigin = true,
    ?string $referer = null,
    ?string $fetchSite = null,
    string $hostValue = 'www.szakmester.hu',
    string $originValue = 'https://www.szakmester.hu'
): array {
    global $base;
    $handle = curl_init($base . $path);
    $headers = ['Host: ' . $hostValue, 'Accept: application/json'];
    if ($sendOrigin) $headers[] = 'Origin: ' . $originValue;
    if ($referer !== null) $headers[] = 'Referer: ' . $referer;
    if ($fetchSite !== null) $headers[] = 'Sec-Fetch-Site: ' . $fetchSite;
    if ($body !== null) $headers[] = 'Content-Type: application/json';
    if ($csrf !== null) $headers[] = 'X-Admin-CSRF: ' . $csrf;
    curl_setopt_array($handle, [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_CUSTOMREQUEST => $method,
        CURLOPT_HTTPHEADER => $headers,
        CURLOPT_COOKIE => $cookie !== null ? 'sz_adm4=' . $cookie : '',
        CURLOPT_POSTFIELDS => $body,
        CURLOPT_TIMEOUT => 5,
    ]);
    $raw = curl_exec($handle);
    if (!is_string($raw)) throw new RuntimeException('HTTP endpoint test request failed: ' . curl_error($handle));
    $status = (int)curl_getinfo($handle, CURLINFO_RESPONSE_CODE);
    curl_close($handle);
    return [$status, $raw, json_decode($raw, true)];
}

try {
    $probe = null;
    for ($attempt = 0; $attempt < 40; $attempt++) {
        try { $probe = syncHttp('GET', '/php/db-save-sync.php'); break; } catch (Throwable) { usleep(25_000); }
    }
    if (!is_array($probe) || $probe[0] !== 401) throw new RuntimeException('Unauthenticated GET did not fail with 401.');
    [$status] = syncHttp('GET', '/php/db-save-sync.php', str_repeat('a', 64));
    if ($status !== 401) throw new RuntimeException('Wrong-role/non-owner cookie was not rejected.');
    $moderatorCookie = 'v2:' . hash_hmac('sha256', 'test-password:mod:editor', $sessionKey);
    [$status] = syncHttp('GET', '/php/db-save-sync.php', $moderatorCookie);
    if ($status !== 401) throw new RuntimeException('Moderator cookie was accepted as full-admin authority.');
    [$status, $adminPage] = syncHttp('GET', '/php/text-sync-admin.php', $ownerCookie, null, null, false);
    if ($status !== 200 || !str_contains($adminPage, 'Szövegverziók és visszaállítás')) {
        throw new RuntimeException('Native main-admin history/restore page was not available: ' . $status . ' ' . substr($adminPage, 0, 500));
    }

    [$status] = syncHttp('GET', '/php/db-save-sync.php', $ownerCookie, null, null, false,
        'https://attacker.example/admin/', 'same-origin');
    if ($status !== 403) throw new RuntimeException('Foreign Referer without Origin was not rejected.');
    [$status] = syncHttp('GET', '/php/db-save-sync.php', $ownerCookie, null, null, false);
    if ($status !== 403) throw new RuntimeException('Missing Origin and Referer without Origin was not rejected.');
    [$status] = syncHttp('GET', '/php/db-save-sync.php', $ownerCookie, null, null, true, null, null,
        'www.szakmester.hu', 'https://www.szakmester.hu:444');
    if ($status !== 403) throw new RuntimeException('Foreign Origin port was not rejected.');
    [$status] = syncHttp('GET', '/php/db-save-sync.php', $ownerCookie, null, null, true, null, null,
        'www.szakmester.hu:444');
    if ($status !== 403) throw new RuntimeException('Foreign Host port was not rejected.');
    [$status, , $catalog] = syncHttp('GET', '/php/db-save-sync.php', $ownerCookie, null, null, false,
        'https://www.szakmester.hu/admin/', 'same-origin');
    if ($status !== 200 || !is_array($catalog) || !is_string($catalog['csrf_token'] ?? null)) {
        throw new RuntimeException('Same-origin native admin fetch without Origin could not read inventory/CSRF.');
    }
    $csrf = $catalog['csrf_token'];
    $id = 'articles:7:content';
    [$status] = syncHttp('POST', '/php/db-save-sync.php', $ownerCookie, $csrf, '[]');
    if ($status !== 400) throw new RuntimeException('A non-object JSON payload was not rejected.');
    [$status] = syncHttp('POST', '/php/db-save-sync.php', $ownerCookie, $csrf, '{');
    if ($status !== 400) throw new RuntimeException('Malformed JSON was not rejected.');
    [$status] = syncHttp('POST', '/php/db-save-sync.php', $ownerCookie, str_repeat('0', 64),
        json_encode(['element_id' => $id, 'updated_content' => 'tamper', 'last_known_version' => 0]));
    if ($status !== 403) throw new RuntimeException('Invalid action CSRF was not rejected.');
    [$status] = syncHttp('POST', '/php/db-save-sync.php', $ownerCookie, $csrf,
        json_encode(['element_id' => str_repeat('a', 101), 'updated_content' => 'x', 'last_known_version' => 0]));
    if ($status !== 400) throw new RuntimeException('Oversized element ID was not rejected.');
    [$status] = syncHttp('POST', '/php/db-save-sync.php', $ownerCookie, $csrf,
        json_encode(['element_id' => $id, 'updated_content' => str_repeat('a', 20001), 'last_known_version' => 0]));
    if ($status !== 400) throw new RuntimeException('Oversized UTF-8 content was not rejected.');
    [$status, $unknownRaw] = syncHttp('POST', '/php/db-save-sync.php', $ownerCookie, $csrf,
        json_encode(['element_id' => '../admin-credentials.php', 'updated_content' => 'x', 'last_known_version' => 0]));
    if ($status !== 400) throw new RuntimeException('Malformed storage-path-like ID was not rejected with 400: ' . $status . ' ' . $unknownRaw);

    $save = ['element_id' => $id, 'updated_content' => 'Frissített tartalom', 'last_known_version' => 0];
    [$status] = syncHttp('POST', '/php/db-save-sync.php', $ownerCookie, $csrf, json_encode($save, JSON_UNESCAPED_UNICODE));
    if ($status !== 200) throw new RuntimeException('Valid save failed: ' . $status);
    [$status] = syncHttp('POST', '/php/db-save-sync.php', $ownerCookie, $csrf, json_encode($save, JSON_UNESCAPED_UNICODE));
    if ($status !== 409) throw new RuntimeException('Stale compare-and-swap save did not return 409.');

    [$status, , $current] = syncHttp('GET', '/php/db-save-sync.php?element_id=' . rawurlencode($id), $ownerCookie);
    if ($status !== 200 || ($current['item']['version'] ?? null) !== 1
        || ($current['item']['history'][0]['content'] ?? null) !== 'Original szöveg') {
        throw new RuntimeException('Save archive/current version readback failed.');
    }
    $rollback = ['element_id' => $id, 'target_version' => 0, 'current_known_version' => 1];
    [$status] = syncHttp('POST', '/php/db-rollback-sync.php', $ownerCookie, $csrf, json_encode($rollback));
    if ($status !== 200) throw new RuntimeException('Rollback failed: ' . $status);
    [$status, , $restored] = syncHttp('GET', '/php/db-save-sync.php?element_id=' . rawurlencode($id), $ownerCookie);
    if ($status !== 200 || ($restored['item']['version'] ?? null) !== 2
        || ($restored['item']['content'] ?? null) !== 'Original szöveg'
        || ($restored['item']['history'][1]['operation'] ?? null) !== 'rollback'
        || ($restored['item']['history'][1]['rollback_target_version'] ?? null) !== 0) {
        throw new RuntimeException('Rollback did not preserve the current text as a new version with provenance.');
    }

    $multi = curl_multi_init();
    $parallelHandles = [];
    foreach (['Versenyző mentés A', 'Versenyző mentés B'] as $content) {
        $handle = curl_init($base . '/php/db-save-sync.php');
        curl_setopt_array($handle, [
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_POST => true,
            CURLOPT_HTTPHEADER => [
                'Host: www.szakmester.hu', 'Origin: https://www.szakmester.hu',
                'Accept: application/json', 'Content-Type: application/json',
                'X-Admin-CSRF: ' . $csrf,
            ],
            CURLOPT_COOKIE => 'sz_adm4=' . $ownerCookie,
            CURLOPT_POSTFIELDS => json_encode(['element_id' => $id, 'updated_content' => $content, 'last_known_version' => 2], JSON_UNESCAPED_UNICODE),
            CURLOPT_TIMEOUT => 5,
        ]);
        curl_multi_add_handle($multi, $handle);
        $parallelHandles[] = $handle;
    }
    do {
        $multiStatus = curl_multi_exec($multi, $running);
        if ($running) {
            $selected = curl_multi_select($multi, 1);
            if ($selected === -1) usleep(1_000);
        }
    } while ($running && $multiStatus === CURLM_OK);
    $parallelStatuses = [];
    foreach ($parallelHandles as $handle) {
        if (!is_string(curl_multi_getcontent($handle))) throw new RuntimeException('A concurrent save request failed at transport.');
        $parallelStatuses[] = (int)curl_getinfo($handle, CURLINFO_RESPONSE_CODE);
        curl_multi_remove_handle($multi, $handle);
        curl_close($handle);
    }
    curl_multi_close($multi);
    sort($parallelStatuses);
    if ($parallelStatuses !== [200, 409]) throw new RuntimeException('Simultaneous compare-and-swap writes did not produce one winner and one conflict.');

    $pricingId = 'pricing:basic:name';
    [$status, , $pricingItem] = syncHttp('GET', '/php/db-save-sync.php?element_id=' . rawurlencode($pricingId), $ownerCookie);
    if ($status !== 200 || ($pricingItem['item']['content'] ?? null) !== 'Alap') throw new RuntimeException('Pricing editorial text was not inventoried.');
    [$status] = syncHttp('POST', '/php/db-save-sync.php', $ownerCookie, $csrf,
        json_encode(['element_id' => $pricingId, 'updated_content' => 'Alap Plusz', 'last_known_version' => 0], JSON_UNESCAPED_UNICODE));
    if ($status !== 200) throw new RuntimeException('Allowlisted public plan label save failed: ' . $status);
    [$status] = syncHttp('POST', '/php/db-save-sync.php', $ownerCookie, $csrf,
        json_encode(['element_id' => 'pricing:basic:price', 'updated_content' => '9 Ft', 'last_known_version' => 0]));
    if ($status !== 400) throw new RuntimeException('Monetary pricing data was not excluded from text writes.');

    $siteTextId = 'site-config:site:slogan';
    [$status] = syncHttp('POST', '/php/db-save-sync.php', $ownerCookie, $csrf,
        json_encode(['element_id' => $siteTextId, 'updated_content' => 'Új nyilvános főcím', 'last_known_version' => 0], JSON_UNESCAPED_UNICODE));
    $publicSettings = json_decode((string)file_get_contents($root . '/data/site-settings.json'), true);
    if ($status !== 200 || ($publicSettings['slogan'] ?? null) !== 'Új nyilvános főcím') {
        throw new RuntimeException('Site-config text did not update the actual public site-settings source.');
    }

    $articlePath = $root . '/admin-data/articles.json';
    $article = json_decode((string)file_get_contents($articlePath), true);
    $article[0]['content'] = 'Közvetlen admin változás';
    file_put_contents($articlePath, json_encode($article, JSON_UNESCAPED_UNICODE));
    $stale = ['element_id' => $id, 'updated_content' => 'Stale client', 'last_known_version' => 3];
    [$status] = syncHttp('POST', '/php/db-save-sync.php', $ownerCookie, $csrf, json_encode($stale, JSON_UNESCAPED_UNICODE));
    if ($status !== 409) throw new RuntimeException('Out-of-band edit did not trigger conflict.');
    [$status, , $reconciled] = syncHttp('GET', '/php/db-save-sync.php?element_id=' . rawurlencode($id), $ownerCookie);
    if ($status !== 200 || ($reconciled['item']['version'] ?? null) !== 4
        || end($reconciled['item']['history'])['operation'] !== 'external') {
        throw new RuntimeException('Out-of-band legacy edit was not archived/reconciled.');
    }

    $stateFile = $root . '/admin-data/.text-sync-state.json';
    if (!is_file($stateFile) || (fileperms($stateFile) & 0777) !== 0600) {
        throw new RuntimeException('Version history was not written with private permissions.');
    }
    echo "PASS HTTP owner/moderator auth, Origin/Referer fallback, malformed payload/CSRF, field limits, CAS, simultaneous saves, archive/rollback provenance, pricing-copy allowlist, external edits and private history permissions.\n";
} finally {
    proc_terminate($server);
    proc_close($server);
    fclose($log);
    $iterator = new RecursiveIteratorIterator(new RecursiveDirectoryIterator($root, FilesystemIterator::SKIP_DOTS), RecursiveIteratorIterator::CHILD_FIRST);
    foreach ($iterator as $entry) $entry->isDir() ? rmdir($entry->getPathname()) : unlink($entry->getPathname());
    rmdir($root);
}
