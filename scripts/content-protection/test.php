<?php
declare(strict_types=1);
require __DIR__ . '/module/HoneypotMiddleware.php';
use Szakmester\Security\RateLimiter;
use Szakmester\Security\HoneypotMiddleware;

function expectProtection(bool $ok, string $message): void {
    if (!$ok) throw new RuntimeException($message);
}
function rejectProtection(callable $fn, string $message): void {
    try { $fn(); } catch (Throwable) { return; }
    throw new RuntimeException($message);
}
function protectionRequest(string $url): array {
    $context = stream_context_create(['http' => ['ignore_errors' => true, 'timeout' => 5, 'follow_location' => 0]]);
    $body = file_get_contents($url, false, $context);
    if ($body === false) throw new RuntimeException('Test HTTP request failed');
    return [$http_response_header, $body];
}
$root = sys_get_temp_dir() . '/content-protection-test-' . bin2hex(random_bytes(8));
mkdir($root, 0700);
mkdir($root . '/public', 0700);
$server = null;
$children = [];
try {
    $limiter = new RateLimiter($root . '/state', 10, 1, 60, $root . '/public');
    for ($i = 0; $i < 10; $i++) expectProtection(!$limiter->check('192.0.2.1', 100 + $i / 100)['suspected'], 'First ten allowed');
    expectProtection($limiter->check('192.0.2.1', 100.1) === ['suspected' => true, 'retryAfter' => 60], 'Eleventh request flagged');
    expectProtection($limiter->check('192.0.2.1', 110)['suspected'], 'Flag persists across instances');
    expectProtection((new RateLimiter($root . '/state'))->check('192.0.2.1', 130)['retryAfter'] === 31, 'Fixed cooldown, not extended');
    expectProtection(!$limiter->check('192.0.2.1', 161)['suspected'], 'Cooldown expires');
    expectProtection(!$limiter->check('192.0.2.2', 100)['suspected'], 'Independent IP');
    for ($i = 0; $i < 9; $i++) $limiter->check('192.0.2.3', 100 + $i / 20);
    $limiter->check('192.0.2.3', 100.45);
    expectProtection(!$limiter->check('192.0.2.3', 101)['suspected'], 'One-second boundary evicts oldest event');
    for ($i = 0; $i < 10; $i++) $limiter->check('192.0.2.4', 100.9 + $i / 100);
    expectProtection($limiter->check('192.0.2.4', 101.01)['suspected'], 'Window is rolling, not calendar-second bucket');
    $limiter->check('192.0.2.5', 100);
    for ($i = 0; $i < 9; $i++) $limiter->check('::ffff:192.0.2.5', 100);
    expectProtection($limiter->check('192.0.2.5', 100)['suspected'], 'Mapped IPv6 shares IPv4 state');
    rejectProtection(fn() => $limiter->check('spoofed-header'), 'Invalid IP accepted');
    rejectProtection(fn() => new RateLimiter($root, 0), 'Invalid limit accepted');
    rejectProtection(fn() => (new RateLimiter($root . '/public/leak', 10, 1, 60, $root . '/public'))->check('192.0.2.1'), 'Public store accepted');
    symlink($root . '/public', $root . '/link');
    rejectProtection(fn() => (new RateLimiter($root . '/link/leak', 10, 1, 60, $root . '/public'))->check('192.0.2.1'), 'Symlink escaped private-root check');
    $corrupt = $root . '/state/' . hash('sha256', inet_pton('192.0.2.8')) . '.json';
    file_put_contents($corrupt, '{broken');
    rejectProtection(fn() => $limiter->check('192.0.2.8'), 'Corrupt state silently ignored');
    $records = glob($root . '/state/*.json');
    expectProtection((fileperms($root . '/state') & 0777) === 0700, 'Private directory permissions');
    expectProtection((fileperms($records[0]) & 0777) === 0600, 'Private file permissions');
    expectProtection(!str_contains(file_get_contents($records[0]), '192.0.2.'), 'Raw IP persisted');
    $quota = new RateLimiter($root . '/quota', 10, 1, 60, '', 1, 3600);
    $quota->check('192.0.2.30', 100);
    rejectProtection(fn() => $quota->check('192.0.2.31', 100), 'Client capacity silently exceeded');
    $old = glob($root . '/quota/*.json')[0];
    touch($old, time() - 3700); clearstatcache();
    expectProtection(!$quota->check('192.0.2.31', 100)['suspected'] && !file_exists($old), 'Stale counters were not safely reclaimed');
    expectProtection(count(glob($root . '/quota/*.json')) === 1, 'Cleanup escaped capacity');

    $base = ['REQUEST_METHOD' => 'GET', 'REQUEST_URI' => '/', 'REMOTE_ADDR' => '192.0.2.10'];
    foreach (['/', '/kategoria', '/kategoria/index.html', '/index.php', '/public-profile.php', '/kategoria?q=1'] as $path) {
        expectProtection(HoneypotMiddleware::isPublicDocument(array_replace($base, ['REQUEST_URI' => $path])), 'Public document excluded: ' . $path);
    }
    foreach (['/admin', '/admin/index.html', '/szakmester/admin', '/%61dmin',
        '/admin-login.php', '/php/public-workers.php', '/api/workers', '/login', '/login.php', '/register.php',
        '/belepes', '/regisztracio', '/account', '/account-jelentkezes.php', '/inloggen', '/registratie',
        '/anmelden', '/autentificare', '/logowanie', '/prijava', '/preview', '/assets/app.js',
        '/style.css', '/photo.webp', '/data/list.json', '/favicon.ico'] as $path) {
        expectProtection(!HoneypotMiddleware::isPublicDocument(array_replace($base, ['REQUEST_URI' => $path])), 'Excluded route counted: ' . $path);
    }
    foreach (['POST', 'HEAD', 'OPTIONS'] as $method) {
        expectProtection(!HoneypotMiddleware::isPublicDocument(array_replace($base, ['REQUEST_METHOD' => $method])), 'Non-GET counted');
    }
    $inactive = new HoneypotMiddleware(new RateLimiter($root . '/never'), false, false);
    expectProtection(!$inactive->handle($base) && !file_exists($root . '/never'), 'Disabled module touched storage');
    expectProtection($inactive->frontendTags('/php/content-protection/') === '', 'Disabled module emitted tags');
    $frontend = new HoneypotMiddleware($limiter, false, true);
    expectProtection(str_contains($frontend->frontendTags('/szakmester/php/content-protection/'), 'data-enabled="true"'), 'Preview prefix lost');
    rejectProtection(fn() => $frontend->frontendTags('https://evil.example/'), 'Foreign asset URL accepted');
    $configured = require __DIR__ . '/module/bootstrap.php';
    expectProtection(!$configured->handle($base) && $configured->frontendTags('/php/content-protection/') === '', 'Default bootstrap activated');

    // Twelve independent PHP processes hit exactly the same timestamp/IP.
    $childCode = '<?php require ' . var_export(__DIR__ . '/module/RateLimiter.php', true)
        . ';$l=new \Szakmester\Security\RateLimiter(' . var_export($root . '/parallel', true)
        . ');echo $l->check("192.0.2.20",100)["suspected"]?"blocked":"allowed";';
    file_put_contents($root . '/parallel.php', $childCode);
    for ($i = 0; $i < 12; $i++) {
        $pipes = [];
        $proc = proc_open([PHP_BINARY, $root . '/parallel.php'],
            [0 => ['file', '/dev/null', 'r'], 1 => ['pipe', 'w'], 2 => ['file', $root . '/child.log', 'a']], $pipes);
        expectProtection(is_resource($proc), 'Parallel process failed to start');
        $children[] = [$proc, $pipes[1]];
    }
    $allowed = $blocked = 0;
    foreach ($children as [$proc, $pipe]) {
        $result = stream_get_contents($pipe); fclose($pipe);
        expectProtection(proc_close($proc) === 0, 'Parallel process failed');
        if ($result === 'allowed') $allowed++;
        elseif ($result === 'blocked') $blocked++;
        else throw new RuntimeException('Unexpected parallel result');
    }
    $children = [];
    expectProtection($allowed === 10 && $blocked === 2, 'Concurrent limit was bypassed');

    // Real HTTP: forwarding headers cannot rotate identities; decoy has correct status/headers.
    $socket = stream_socket_server('tcp://127.0.0.1:0');
    expectProtection($socket !== false, 'No local test socket');
    $address = stream_socket_get_name($socket, false); fclose($socket);
    $router = '<?php require ' . var_export(__DIR__ . '/module/HoneypotMiddleware.php', true)
        . '; if($_SERVER["REQUEST_URI"]==="/health"){echo "ready";return;}'
        . 'if($_SERVER["REQUEST_URI"]==="/direct"){require ' . var_export(__DIR__ . '/module/fake_response.php', true) . ';return;}'
        . '$l=new \Szakmester\Security\RateLimiter(' . var_export($root . '/http-state', true)
        . ',10,1,60,' . var_export($root . '/public', true) . ');'
        . '$m=new \Szakmester\Security\HoneypotMiddleware($l,true);'
        . '$_SERVER["HTTP_X_FORWARDED_FOR"]=uniqid();'
        . 'if($m->handle($_SERVER))return;echo "REAL_TEST_SENTINEL";';
    file_put_contents($root . '/router.php', $router);
    $server = proc_open([PHP_BINARY, '-S', $address, '-t', $root . '/public', $root . '/router.php'],
        [0 => ['file', '/dev/null', 'r'], 1 => ['file', $root . '/server.log', 'w'], 2 => ['file', $root . '/server.log', 'a']], $pipes);
    expectProtection(is_resource($server), 'HTTP server failed to start');
    $ready = false;
    for ($i = 0; $i < 100; $i++) {
        $connection = @stream_socket_client('tcp://' . $address, $errno, $message, .1);
        if ($connection !== false) { fclose($connection); $ready = true; break; }
        usleep(10000);
    }
    expectProtection($ready, 'HTTP server not ready');
    $url = 'http://' . $address;
    for ($i = 0; $i < 10; $i++) {
        [$headers, $body] = protectionRequest($url . '/real');
        expectProtection(str_contains($headers[0], '200') && $body === 'REAL_TEST_SENTINEL', 'Normal document failed');
    }
    [$headers, $body] = protectionRequest($url . '/real');
    $joined = strtolower(implode("\n", $headers));
    expectProtection(str_contains($headers[0], '429'), 'Burst did not receive 429');
    foreach (['retry-after: 60', 'no-store', 'x-robots-tag: noindex', 'content-security-policy:'] as $header) {
        expectProtection(str_contains($joined, $header), 'Missing response protection: ' . $header);
    }
    expectProtection(!str_contains($body, 'REAL_TEST_SENTINEL') && substr_count($body, '<article>') === 9, 'Real data leaked into decoy');
    [, $second] = protectionRequest($url . '/real');
    expectProtection($second !== $body, 'Decoy not freshly generated');
    foreach (['/admin', '/php/data.php', '/assets/app.js', '/account'] as $path) {
        [$headers, $body] = protectionRequest($url . $path);
        expectProtection(str_contains($headers[0], '200') && $body === 'REAL_TEST_SENTINEL', 'Protected app path received decoy');
    }
    [$headers, $body] = protectionRequest($url . '/direct');
    expectProtection(str_contains($headers[0], '404') && $body === '', 'Direct decoy accessible');
    echo "PASS PHP: rolling limit, expiry, IP isolation, 12 concurrent processes, private store, disabled defaults, route exclusions, real HTTP 429/headers/no-data decoy.\n";
} finally {
    if (is_resource($server)) { proc_terminate($server); proc_close($server); }
    foreach ($children as [$proc, $pipe]) {
        if (is_resource($pipe)) fclose($pipe);
        if (is_resource($proc)) { proc_terminate($proc); proc_close($proc); }
    }
    $iterator = new RecursiveIteratorIterator(new RecursiveDirectoryIterator($root, FilesystemIterator::SKIP_DOTS),
        RecursiveIteratorIterator::CHILD_FIRST);
    foreach ($iterator as $file) {
        if ($file->isDir() && !$file->isLink()) rmdir($file->getPathname());
        else unlink($file->getPathname());
    }
    rmdir($root);
}
