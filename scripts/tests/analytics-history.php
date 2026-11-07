<?php
declare(strict_types=1);
require_once __DIR__ . '/../../artifacts/szakmester/public/php/analytics-storage.php';
function check(bool $ok, string $label): void { if (!$ok) throw new RuntimeException($label); echo "PASS $label\n"; }
$root = sys_get_temp_dir() . '/analytics-history-test-' . bin2hex(random_bytes(5));
$adm = $root . '/public_html/admin-data';
mkdir($adm, 0770, true);
$old = ['date'=>'2026-10-03','ts'=>'2026-10-03T10:00:00+00:00','session'=>'old','page'=>'/','duration'=>0];
$nov = ['date'=>'2026-11-01','ts'=>'2026-11-01T10:00:00+00:00','session'=>'nov','page'=>'/','duration'=>0,'eventId'=>'nov-first'];
try {
    $seed = [$old, $old, $nov];
    for ($i=0;$i<8001;$i++) $seed[] = ['date'=>date('Y-m-d'),'ts'=>date('c'),'duration'=>0,'eventId'=>'seed-'.$i,'session'=>'recent'];
    file_put_contents($adm.'/analytics.json', json_encode($seed));
    $new = ['date'=>date('Y-m-d'),'ts'=>date('c'),'duration'=>0,'eventId'=>'new','session'=>'new'];
    szAnalyticsStoreEvent($adm, $new);
    check(count(szAnalyticsReadCache($adm)) === 8000, 'bounded cache remains bounded');
    $history = szAnalyticsReadHistory($adm);
    check(!$history['warnings'], 'archives readable');
    check(count($history['events']) === count($seed)+1, 'events beyond 8000 and beyond 30 days preserved');
    $archive = szAnalyticsHistoryRoot($adm);
    check(!str_starts_with($archive, $root.'/public_html/'), 'history outside public document root');
    file_put_contents($archive.'/recovery-overlap.json', json_encode([$old,$old,$nov]));
    check(count(szAnalyticsReadHistory($adm)['events']) === count($seed)+1, 'overlapping recovery not double counted; legitimate identical events retained');
    szAnalyticsStoreEvent($adm, $new);
    $history = szAnalyticsReadHistory($adm);
    check(count($history['events']) === count($seed)+1, 'eventId retry deduplicated across archive and cache');
    $summary = szAnalyticsHistorySummary($history['events']);
    check($summary['days']['2026-10-03'] === 2, 'October retained');
    check($summary['days']['2026-11-01'] === 1, 'November first retained');
    $before = file_get_contents($adm.'/analytics.json');
    file_put_contents($archive.'/'.date('Y-m').'.jsonl', '{"partial":', FILE_APPEND);
    try { szAnalyticsStoreEvent($adm, $new); throw new LogicException('failure expected'); }
    catch (RuntimeException $e) {}
    check(file_get_contents($adm.'/analytics.json') === $before, 'archive failure cannot evict cache data');
    $analyticsHistory = $history;
    $_GET = ['month'=>'2026-10'];
    function h($v) { return htmlspecialchars((string)$v, ENT_QUOTES, 'UTF-8'); }
    function isAdmin() { return true; }
    ob_start(); require __DIR__.'/../../artifacts/szakmester/public/php/analytics-history-panel.php'; $html = ob_get_clean();
    check(str_contains($html,'2026-10-03') && str_contains($html,'2026-10-01'), 'monthly panel renders entire calendar and recovered dates');
    check(str_contains($html,'nem állítjuk, hogy senki'), 'missing history is not labelled zero visitors');
} finally {
    $it = new RecursiveIteratorIterator(new RecursiveDirectoryIterator($root, FilesystemIterator::SKIP_DOTS), RecursiveIteratorIterator::CHILD_FIRST);
    foreach ($it as $f) { if ($f->isDir()) rmdir($f->getPathname()); else unlink($f->getPathname()); }
    rmdir($root);
}
