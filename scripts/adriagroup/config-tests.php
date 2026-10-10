<?php
declare(strict_types=1);
require __DIR__ . '/module/database-config.php';
$dir = sys_get_temp_dir() . '/adr-config-test-' . bin2hex(random_bytes(12));
mkdir($dir, 0700);
$key = random_bytes(32);
$config = new AdriaDatabaseConfig($dir, $key);
$count = 0;
function check(bool $ok, string $label): void {
    global $count;
    if (!$ok) throw new RuntimeException($label);
    $count++;
}
try {
    check($config->status()['status'] === 'missing', 'missing config becomes setup');
    check($config->prefill()['source'] === 'missing', 'no invented default credentials');
    file_put_contents($dir . '/prefill.php', '<?php return ' . var_export([
        'DB_HOST' => 'unresolved.invalid', 'DB_NAME' => 'invalid.db', 'DB_USER' => 'prior_user',
        'DB_PASS' => 'never-prefill-password', 'recovery_status' => 'dns', 'verified' => false,
    ], true) . ';');
    $draft = $config->prefill();
    check($draft['values']['DB_HOST'] === '' && $draft['values']['DB_NAME'] === '', 'unresolved host and invalid name excluded');
    check($draft['values']['DB_USER'] === 'prior_user', 'available username recovered');
    check(!array_key_exists('DB_PASS', $draft['values']), 'draft password never exposed');
    $input = ['DB_HOST' => 'mysql-owner-cluster.invalid', 'DB_NAME' => 'nexus_test',
        'DB_USER' => 'fixture_user', 'DB_PASS' => 'isolated-test-password'];
    $config->save($input);
    check($config->exists(), 'file saved');
    check($config->prefill()['source'] === 'saved' && $config->prefill()['values']['DB_HOST'] === $input['DB_HOST'], 'saved config takes priority over draft');
    check($config->read()['DB_HOST'] === $input['DB_HOST'], 'custom host preserved');
    check(!array_key_exists('DB_PASS', $config->read()), 'password excluded from public DTO');
    check($config->read(true)['DB_PASS'] === $input['DB_PASS'], 'password decrypts');
    check(!str_contains(file_get_contents($dir . '/database.php'), $input['DB_PASS']), 'no plaintext in file');
    check((fileperms($dir . '/database.php') & 0777) === 0600, 'private file mode');
    check($config->status()['status'] === 'dns', 'DNS failure never throws');
    $input['DB_HOST'] = 'another-custom-host.invalid:3307';
    $input['DB_PASS'] = '';
    $config->save($input);
    check($config->read(true)['DB_PASS'] === 'isolated-test-password', 'empty password keeps saved secret');
    check($config->read()['DB_HOST'] === $input['DB_HOST'], 'new host and port persisted');
    $before = file_get_contents($dir . '/database.php');
    try { $config->save([...$input, 'config_revision' => 'outdated']); throw new RuntimeException('stale form accepted'); }
    catch (AdriaConfigChanged $e) { $count++; }
    check(file_get_contents($dir . '/database.php') === $before, 'stale form cannot overwrite config');
    foreach (['mysql.invalid;dbname=other', 'https://mysql.invalid', "mysql.invalid\n"] as $bad) {
        // Whitespace trimming is intended; test a control char within the hostname.
        if (str_ends_with($bad, "\n")) $bad = "my\nsql.invalid";
        try { $config->save([...$input, 'DB_HOST' => $bad]); throw new RuntimeException('invalid host accepted'); }
        catch (InvalidArgumentException $e) { $count++; }
        check(file_get_contents($dir . '/database.php') === $before, 'invalid input cannot replace config');
    }
    $otherKey = new AdriaDatabaseConfig($dir, random_bytes(32));
    check($otherKey->status()['status'] === 'config', 'integrity failure becomes recoverable setup');
    $view = ['authenticated' => true, 'csrf' => 'fixture', 'status' => 'dns', 'message' => '<script>x</script>',
        'saved' => true, 'values' => ['DB_HOST' => '"><script>x</script>', 'DB_NAME' => 'test', 'DB_USER' => 'user']];
    $setup = $view;
    ob_start();
    require __DIR__ . '/module/setup-view.php';
    $html = ob_get_clean();
    check(!str_contains($html, '<script>'), 'UI escapes reflected messages and values');
    check(str_contains($html, 'name="DB_PASS" type="password"'), 'password field present');
    check(!preg_match('/name="DB_PASS"[^>]*value=/', $html), 'password never prefilled');
    echo "$count configuration checks passed.\n";
} finally {
    foreach (glob($dir . '/*') as $file) unlink($file);
    rmdir($dir);
}
