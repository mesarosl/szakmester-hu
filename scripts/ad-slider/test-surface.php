<?php
declare(strict_types=1);
require __DIR__.'/ad-surface.php';
$root = sys_get_temp_dir().'/surface-test-'.bin2hex(random_bytes(8));
mkdir($root, 0700);
function surfaceAssert(bool $ok, string $message): void { if (!$ok) throw new RuntimeException($message); }
try {
    $_SERVER['HTTP_HOST'] = 'szakmester.hu';
    $clean = networkSurfaceClean(['title'=>'A test banner','body'=>'Safe text','imageUrl'=>'/images/test.png','linkUrl'=>'https://example.com','studioCta'=>'Open']);
    surfaceAssert(networkSurfaceLoad('hu', $root)['record'] === null, 'Missing state must not activate a banner');
    networkSurfaceWrite('hu', $root, 'missing', $clean);
    $first = networkSurfaceLoad('hu', $root);
    surfaceAssert($first['record']['title'] === 'A test banner', 'Save/readback failed');
    surfaceAssert(networkSurfaceLoad('nl', $root)['record'] === null, 'Countries must be isolated');
    $replacement = $clean; $replacement['title'] = 'A replacement';
    networkSurfaceWrite('hu', $root, $first['revision'], $replacement);
    try { networkSurfaceWrite('hu', $root, $first['revision'], $clean); throw new LogicException('Stale write was accepted'); }
    catch (RuntimeException $error) { surfaceAssert(!($error instanceof LogicException), 'Concurrency failed'); }
    surfaceAssert(networkSurfaceLoad('hu', $root)['record']['title'] === 'A replacement', 'Stale write changed live data');
    try { networkSurfaceClean(['title'=>'Bad','imageUrl'=>'javascript:alert(1)']); throw new LogicException('Unsafe URL accepted'); }
    catch (RuntimeException $error) { surfaceAssert(!($error instanceof LogicException), 'URL validation failed'); }
    file_put_contents($root.'/admin-data/banners.json', json_encode([['page'=>'/','slot'=>'middle','active'=>true,'title'=>'Legacy untouched']]));
    $before = file_get_contents($root.'/admin-data/banners.json');
    networkSurfaceWrite('nl', $root, 'missing', $clean);
    surfaceAssert(networkSurfaceInherited('nl', $root) === [], 'Country inherited HU legacy data');
    surfaceAssert(file_get_contents($root.'/admin-data/banners.json') === $before, 'Legacy data modified');
    $_SERVER['HTTP_HOST'] = 'fachmeister.eu';
    try { networkSurfaceLoad('hu', $root); throw new LogicException('Cross-host country accepted'); }
    catch (InvalidArgumentException $error) {}
    networkSurfaceWrite('de', $root, 'missing', $clean);
    surfaceAssert(networkSurfaceLoad('at', $root)['record'] === null, 'DE/AT not isolated');
    echo "Surface tests passed: save, replacement, revision conflict, safe URLs, host/country isolation and legacy data preservation.\n";
} finally {
    $it = new RecursiveIteratorIterator(new RecursiveDirectoryIterator($root, FilesystemIterator::SKIP_DOTS), RecursiveIteratorIterator::CHILD_FIRST);
    foreach ($it as $entry) { $entry->isDir() ? rmdir($entry->getPathname()) : unlink($entry->getPathname()); }
    rmdir($root);
}