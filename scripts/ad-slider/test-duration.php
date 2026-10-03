<?php
declare(strict_types=1);
function getAuthUser(): array { return ['role'=>'admin']; }
function canDo(string $capability): bool { return $capability === 'banners'; }
$root = sys_get_temp_dir().'/ad-duration-'.bin2hex(random_bytes(8));
mkdir($root,0700);
mkdir($root.'/php',0700);
mkdir($root.'/admin',0700);
copy(__DIR__.'/ad-slider.php',$root.'/php/ad-slider.php');
copy(__DIR__.'/ad-slider-admin.php',$root.'/admin/ad-slider-admin.php');
$_SERVER['HTTP_HOST'] = 'localhost';
$_SERVER['REQUEST_METHOD'] = 'POST';
$_GET = ['market'=>'hu','action'=>'slider-save'];
$_FILES = [];
session_start();
$_SESSION['network_ad_csrf'] = 'fixture-only';
require $root.'/php/ad-slider.php';
function submitDuration(mixed $value): array {
    global $root;
    $data = networkAdLoad('hu',$root);
    $slides = $data['record']['slides'];
    $slides[1]['durationSeconds'] = $value;
    $_POST = ['slider_csrf'=>'fixture-only','slider_revision'=>$data['revision'],'slider_market'=>'hu','slider_active'=>'1','slides'=>$slides];
    ob_start();
    require $root.'/admin/ad-slider-admin.php';
    ob_end_clean();
    return networkAdLoad('hu',$root);
}
try {
    $saved=submitDuration('25');
    if ($saved['record']['slides'][1]['durationSeconds'] !== 25) throw new Exception('Custom duration did not persist');
    $saved=submitDuration('');
    if ($saved['record']['slides'][1]['durationSeconds'] !== null) throw new Exception('Blank duration did not persist as unset');
    foreach ([0,-1,'1.5','abc','86401',[],true] as $invalid) {
        $before=$saved['revision'];
        $saved=submitDuration($invalid);
        if ($saved['revision'] !== $before) throw new Exception('Invalid duration changed stored data');
    }
    if (networkAdDecorate($saved['record'],'hu')['slides'][1]['durationSeconds'] !== null) throw new Exception('Public response changed unset duration');
    echo "PHP duration save/reload, blank default, public response and invalid-input rejection passed.\n";
} finally {
    $iterator=new RecursiveIteratorIterator(new RecursiveDirectoryIterator($root,FilesystemIterator::SKIP_DOTS),RecursiveIteratorIterator::CHILD_FIRST);
    foreach ($iterator as $entry) $entry->isDir() ? rmdir($entry->getPathname()) : unlink($entry->getPathname());
    rmdir($root);
}