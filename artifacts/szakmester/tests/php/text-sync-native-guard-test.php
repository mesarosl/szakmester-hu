<?php
declare(strict_types=1);

$root = sys_get_temp_dir() . '/hu-text-guard-' . bin2hex(random_bytes(6));
mkdir($root . '/admin-data/adriagroup-bridge', 0700, true);
mkdir($root . '/services/adriagroup/module', 0700, true);
$key = bin2hex(random_bytes(32));
file_put_contents($root . '/admin-data/admin-credentials.php',
    '<?php return ' . var_export(['sessionKey' => $key, 'passwordHash' => password_hash('fixture-only', PASSWORD_DEFAULT)], true) . ';');
file_put_contents($root . '/admin-data/adriagroup-bridge/config.php', '<?php return [];');
file_put_contents($root . '/services/adriagroup/module/native-guard.php', <<<'PHP'
<?php
function adr_nexus_current_user(): ?array {
    $cookie = $_COOKIE[AUTH_COOKIE] ?? '';
    if (AUTH_COOKIE !== 'sz_adm4' || COUNTRY !== 'hu' || $cookie === '') {
        throw new RuntimeException('The standalone endpoint did not bind the native guard context.');
    }
    return null;
}
function adr_nexus_filter_auth(array $user): ?array { return $user; }
PHP);
putenv('HU_TEXT_SYNC_TEST_ROOT=' . $root);
$_COOKIE['sz_adm4'] = hash_hmac('sha256', 'szakmester:admin:v2', $key);
require __DIR__ . '/../../public/php/text-sync-core.php';
try {
    if (!huTextSyncAdminIsValid()) throw new RuntimeException('Valid native admin was rejected.');
    file_put_contents($root . '/admin-data/.htaccess', "RewriteEngine On\nRewriteRule ^ - [F,L]\n");
    if (!huTextSyncPrivateStoreProtected()) throw new RuntimeException('Verified unconditional Loopia denial was rejected.');
    file_put_contents($root . '/admin-data/.htaccess', "RewriteEngine On\nRewriteCond %{HTTP_HOST} ^example$\nRewriteRule ^ - [F,L]\n");
    if (huTextSyncPrivateStoreProtected()) throw new RuntimeException('A conditional rewrite must not qualify as directory protection.');
    echo "PASS standalone endpoints provide the HU cookie/country bindings required by the native guard.\n";
} finally {
    unlink($root . '/admin-data/.htaccess');
    unlink($root . '/admin-data/admin-credentials.php');
    unlink($root . '/admin-data/adriagroup-bridge/config.php');
    unlink($root . '/services/adriagroup/module/native-guard.php');
    foreach (['/admin-data/adriagroup-bridge', '/admin-data', '/services/adriagroup/module', '/services/adriagroup', '/services', ''] as $dir) rmdir($root . $dir);
    putenv('HU_TEXT_SYNC_TEST_ROOT');
}
