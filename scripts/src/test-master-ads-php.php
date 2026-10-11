<?php
/** Isolated regression check: no live or workspace admin-data is touched. */
$source = dirname(__DIR__, 2) . '/artifacts/szakmester/public';
$root = sys_get_temp_dir() . '/sz-master-ads-' . bin2hex(random_bytes(8));
foreach (['admin', 'php', 'admin-data', 'data', 'images', 'services'] as $dir) {
    mkdir("$root/$dir", 0700, true);
}
$copied = ['admin/master-ads-panel.php', 'php/master-ads-eligibility.php', 'php/master-ads.php', 'services/MasterB2BCatalog.php', 'services/PremiumShopCatalog.php'];
foreach ($copied as $file) copy("$source/$file", "$root/$file");
register_shutdown_function(static function () use ($root, $copied): void {
    foreach (array_merge($copied, [
        'admin-data/master-ads.json', 'admin-data/master-ads.lock',
        'admin-data/master-packages.json', 'admin-data/master-packages.lock',
        'data/masters.json',
    ]) as $file) @unlink("$root/$file");
    foreach (['admin', 'php', 'admin-data', 'data', 'images', 'services'] as $dir) @rmdir("$root/$dir");
    @rmdir($root);
});

function assertAds(bool $condition, string $message): void
{
    if (!$condition) throw new RuntimeException($message);
}

require "$root/admin/master-ads-panel.php";
$master = ['email' => 'master@example.test', 'name' => 'Mester', 'isApproved' => true];
file_put_contents("$root/data/masters.json", json_encode([$master]));
$input = [
    'type' => 'team', 'title' => 'Mestert keresünk',
    'description' => 'Valódi hirdetés tesztelése a műhelyben.',
    'name' => 'Mester', 'city' => 'Budapest',
    'email' => 'contact@example.test', 'phone' => '+36 30 123 4567',
    'ownerEmail' => 'master@example.test', 'expiresAt' => '2027-10-01',
    'logoUrl' => '', 'imageUrl' => '', 'consent' => '1',
];
try {
    masterAdsPanelSave($input, 0, true);
    throw new RuntimeException('No package: insertion succeeded');
} catch (RuntimeException $error) {
    assertAds(str_contains($error->getMessage(), 'AKCIÓ:'), 'Unexpected rejection reason');
}

$package = [
    'packageEmail' => 'master@example.test', 'packageTier' => 'profi',
    'packageStart' => '2026-01-01', 'packageEnd' => '2027-12-31',
];
masterAdsPanelSavePackage($package, true);
masterAdsPanelSave($input, 0, true);
masterAdsPanelMutate('approve', 1);

$package['packageTier'] = 'maximalista';
masterAdsPanelSavePackage($package, true);
masterAdsPanelMutate('approve', 1);
$get = static function () use ($root): array {
    $code = '$_SERVER["REQUEST_METHOD"]="GET"; include ' . var_export("$root/php/master-ads.php", true) . ';';
    $output = shell_exec(escapeshellarg(PHP_BINARY) . ' -r ' . escapeshellarg($code));
    $response = is_string($output) ? json_decode($output, true) : null;
    assertAds(is_array($response) && isset($response['ads']) && is_array($response['ads']), 'Feed failed');
    return $response['ads'];
};
assertAds(count($get()) === 1, 'Approved Maximalista ad missing from feed');
$package['packageTier'] = 'profi';
masterAdsPanelSavePackage($package, true);
assertAds(count($get()) === 1, 'Profi ad missing');
$package['packageTier'] = 'minimalista';
masterAdsPanelSavePackage($package, true);
assertAds(count($get()) === 0, 'Basic-tier ad still visible');
$package['packageTier'] = 'maximalista';
masterAdsPanelSavePackage($package, true);
assertAds(count($get()) === 1, 'Restored package not visible');
$master['isApproved'] = false;
file_put_contents("$root/data/masters.json", json_encode([$master]));
assertAds(count($get()) === 0, 'Revoked master ad still visible');
$master['isApproved'] = true;
file_put_contents("$root/data/masters.json", json_encode([$master]));
function isAdmin(): bool { return true; }
function h($value): string { return htmlspecialchars((string)$value, ENT_QUOTES, 'UTF-8'); }
$_SERVER['REQUEST_METHOD'] = 'GET';
$_GET['filter'] = 'all';
$GLOBALS['msgType'] = 'success';
ob_start();
renderMasterAdsPanel('test-csrf');
$html = ob_get_clean();
foreach (['Mesterfiók csomagja', 'Új hirdetés létrehozása', 'Átnézés / szerkesztés',
    'Elutasítás', 'Mestert keresünk', 'master_ads_action'] as $text) {
    assertAds(str_contains($html, $text), "Missing admin control: $text");
}
masterAdsPanelMutate('reject', 1);
assertAds(count($get()) === 0, 'Rejected ad still visible');
ob_start();
renderMasterAdsPanel('test-csrf');
$html = ob_get_clean();
assertAds(str_contains($html, 'Jóváhagyás'), 'Rejected ad cannot be reviewed and approved');
echo "PASS: pending, approval, feed, downgrade, revocation, rejection and admin controls\n";