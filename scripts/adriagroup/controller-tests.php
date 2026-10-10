<?php
declare(strict_types=1);
/** Test the actual POST controller using an isolated filesystem and PHP session. */
$root = sys_get_temp_dir() . '/adr-controller-test-' . bin2hex(random_bytes(12));
mkdir($root, 0700);
mkdir($root . '/config', 0700);
mkdir($root . '/sessions', 0700);
$owner = ['password_hash' => password_hash('isolated-owner-fixture', PASSWORD_BCRYPT), 'encryption_key' => base64_encode(random_bytes(32))];
file_put_contents($root . '/owner.php', "<?php return " . var_export($owner, true) . ";");
$controller = realpath(__DIR__ . '/module/setup-controller.php');
function requestFixture(string $root, string $controller, array $owner, bool $authenticated, string $csrf, string $method = 'POST'): string {
    $sid = bin2hex(random_bytes(16));
    $code = '<?php ini_set("session.save_path",$argv[1]."/sessions");session_name("adr_nexus_owner");'
        . 'session_id($argv[3]);session_start();$_SESSION=["csrf"=>str_repeat("a",64)];';
    if ($authenticated) $code .= '$_SESSION["owner_fingerprint"]=' . var_export(hash('sha256', $owner['password_hash']), true)
        . ';$_SESSION["expires_at"]=time()+60;';
    $code .= 'session_write_close();$_SERVER["REQUEST_METHOD"]=' . var_export($method, true) . ';$_SERVER["REMOTE_ADDR"]="127.0.0.1";'
        . '$_POST=' . var_export(['action' => 'save-database', 'csrf' => $csrf, 'config_revision' => 'missing',
            'DB_HOST' => 'controller-fixture.invalid', 'DB_NAME' => 'test_nexus', 'DB_USER' => 'fixture_user', 'DB_PASS' => 'fixture-db-password'], true)
        . ';define("ADRIAGROUP_PRIVATE_DIR",$argv[1]);require $argv[2];';
    $runner = $root . '/runner.php';
    file_put_contents($runner, $code);
    $process = proc_open(['php', '-d', 'display_errors=0', $runner, $root, $controller, $sid],
        [1 => ['pipe', 'w'], 2 => ['pipe', 'w']], $pipes);
    if ($process === false) throw new RuntimeException('Test runner failed.');
    $result = stream_get_contents($pipes[1]);
    $errors = stream_get_contents($pipes[2]);
    fclose($pipes[1]); fclose($pipes[2]);
    if (proc_close($process) !== 0 || $errors !== '') throw new RuntimeException('Controller test runner error.');
    return $result;
}
try {
    requestFixture($root, $controller, $owner, false, str_repeat('a', 64));
    if (is_file($root . '/config/database.php')) throw new RuntimeException('Unauthenticated write accepted.');
    requestFixture($root, $controller, $owner, true, 'incorrect');
    if (is_file($root . '/config/database.php')) throw new RuntimeException('CSRF write accepted.');
    requestFixture($root, $controller, $owner, true, str_repeat('a', 64));
    if (!is_file($root . '/config/database.php')) throw new RuntimeException('Authenticated form did not persist.');
    require __DIR__ . '/module/database-config.php';
    $config = new AdriaDatabaseConfig($root . '/config', base64_decode($owner['encryption_key'], true));
    if ($config->read()['DB_HOST'] !== 'controller-fixture.invalid' || $config->status()['status'] !== 'dns') {
        throw new RuntimeException('Persisted controller form not usable by PDO fallback.');
    }
    if (str_contains(file_get_contents($root . '/config/database.php'), 'fixture-db-password')) throw new RuntimeException('Plaintext secret written.');
    $before = file_get_contents($root . '/config/database.php');
    $html = requestFixture($root, $controller, $owner, true, '', 'GET');
    if (!str_contains($html, 'ÁLLAPOT / configured') || str_contains($html, 'ÁLLAPOT / dns')) throw new RuntimeException('GET unexpectedly attempts PDO.');
    foreach (['DB_HOST','DB_NAME','DB_USER','DB_PASS'] as $field) {
        if (!preg_match('/<input[^>]*name="' . $field . '"[^>]*>/', $html, $match)
            || !str_contains($match[0], 'required')
            || ($field === 'DB_PASS' && preg_match('/value="[^"]+"/', $match[0]))) {
            throw new RuntimeException('Fields must be required and password blank.');
        }
    }
    if (!str_contains($html, 'value="controller-fixture.invalid"') || str_contains($html, 'fixture-db-password')) {
        throw new RuntimeException('Saved metadata must prefill without exposing password.');
    }
    if (file_get_contents($root . '/config/database.php') !== $before) throw new RuntimeException('GET changed config.');
    echo "8 isolated controller checks passed: owner gate, CSRF, POST save, DNS fallback, encryption, no GET probe, safe prefill, saved config preserved.\n";
} finally {
    foreach ([$root . '/config', $root . '/sessions'] as $dir) {
        foreach (glob($dir . '/*') as $file) unlink($file);
        rmdir($dir);
    }
    foreach (glob($root . '/*') as $file) unlink($file);
    rmdir($root);
}
