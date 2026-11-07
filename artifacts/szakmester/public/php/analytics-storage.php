<?php
declare(strict_types=1);

/** Append-only history lives outside public_html; analytics.json is only a bounded cache. */
function szAnalyticsHistoryRoot(string $adminDir): string {
    $resolved = realpath($adminDir);
    if ($resolved === false || basename($resolved) !== 'admin-data') {
        throw new RuntimeException('Az analitikai adattár nem érhető el.');
    }
    return dirname($resolved, 2) . '/private-data/analytics-history';
}

function szAnalyticsReadCache(string $adminDir): array {
    $file = rtrim($adminDir, '/') . '/analytics.json';
    if (!is_file($file)) return [];
    $fp = fopen($file, 'rb');
    if (!$fp || !flock($fp, LOCK_SH)) throw new RuntimeException('Az analitikai napló zárolva van.');
    try {
        $raw = stream_get_contents($fp);
        $rows = json_decode($raw, true, 512, JSON_THROW_ON_ERROR);
        if (!is_array($rows) || !array_is_list($rows)) throw new RuntimeException('Hibás analitikai napló.');
        return $rows;
    } finally { flock($fp, LOCK_UN); fclose($fp); }
}

function szAnalyticsWriteHistoryEvent(string $adminDir, array $event, array $cache): void {
    $root = szAnalyticsHistoryRoot($adminDir);
    if (!is_dir($root) && !mkdir($root, 0770, true) && !is_dir($root)) {
        throw new RuntimeException('Az analitikai előzmények nem menthetők.');
    }
    // Called under analytics.json's exclusive lock. Capture the entire pre-migration
    // cache once, before allowing any future cache eviction. Never overwrite it.
    $marker = $root . '/.cache-imported';
    if (!is_file($marker)) {
        $bytes = json_encode($cache, JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR);
        $snapshot = $root . '/cache-import-' . hash('sha256', $bytes) . '.json';
        if (!is_file($snapshot)) {
            $tmp = $snapshot . '.' . bin2hex(random_bytes(6)) . '.tmp';
            try {
                if (file_put_contents($tmp, $bytes, LOCK_EX) !== strlen($bytes)) throw new RuntimeException('Hiányos analitikai mentés.');
                if (!rename($tmp, $snapshot)) throw new RuntimeException('A mentés nem véglegesíthető.');
            } finally { if (is_file($tmp)) unlink($tmp); }
        }
        if (file_put_contents($marker, basename($snapshot), LOCK_EX) === false) {
            throw new RuntimeException('A naplómentés állapota nem rögzíthető.');
        }
    }
    $date = $event['date'] ?? '';
    if (!is_string($date) || !preg_match('/^\d{4}-\d{2}-\d{2}$/D', $date)) throw new RuntimeException('Hibás eseménydátum.');
    $line = json_encode($event, JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR) . "\n";
    $fp = fopen($root . '/' . substr($date, 0, 7) . '.jsonl', 'a+b');
    if (!$fp || !flock($fp, LOCK_EX)) throw new RuntimeException('Az előzmény nem zárolható.');
    try {
        // Remove only a proven incomplete final line left by a failed write.
        fseek($fp, 0, SEEK_END);
        $size = ftell($fp);
        if ($size > 0) {
            fseek($fp, -1, SEEK_END);
            if (fread($fp, 1) !== "\n") {
                throw new RuntimeException('Hiányos előzménysor; automatikus felülírás letiltva.');
            }
        }
        fseek($fp, 0, SEEK_END);
        $start = ftell($fp);
        if (fwrite($fp, $line) !== strlen($line) || !fflush($fp)) {
            ftruncate($fp, $start);
            throw new RuntimeException('Az analitikai esemény nem menthető.');
        }
    } finally { flock($fp, LOCK_UN); fclose($fp); }
}

function szAnalyticsStoreEvent(string $adminDir, array $event): void {
    $fp = fopen(rtrim($adminDir, '/') . '/analytics.json', 'c+b');
    if (!$fp || !flock($fp, LOCK_EX)) throw new RuntimeException('Az analitika nem zárolható.');
    try {
        rewind($fp);
        $raw = stream_get_contents($fp);
        $events = $raw === '' ? [] : json_decode($raw, true, 512, JSON_THROW_ON_ERROR);
        if (!is_array($events) || !array_is_list($events)) throw new RuntimeException('Hibás analitikai napló.');
        // Archive first; if that fails, do not trim or overwrite the live cache.
        szAnalyticsWriteHistoryEvent($adminDir, $event, $events);
        $events[] = $event;
        $cutoff = date('Y-m-d', strtotime('-30 days'));
        $events = array_values(array_filter($events, static fn($e) => is_array($e) && ($e['date'] ?? '') >= $cutoff));
        if (count($events) > 8000) $events = array_slice($events, -8000);
        $bytes = json_encode($events, JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR);
        rewind($fp);
        if (!ftruncate($fp, 0) || fwrite($fp, $bytes) !== strlen($bytes) || !fflush($fp)) {
            throw new RuntimeException('A gyorsítótár nem menthető; az esemény az előzménytárban megmaradt.');
        }
    } finally { flock($fp, LOCK_UN); fclose($fp); }
}

function szAnalyticsCanonicalEvent(array $event): string {
    $id = $event['eventId'] ?? '';
    if (is_string($id) && $id !== '') return 'id:' . $id;
    ksort($event);
    return 'legacy:' . hash('sha256', json_encode($event, JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR));
}

/** Merge overlapping snapshots as multisets, not by adding their counters. */
function szAnalyticsReadHistory(string $adminDir): array {
    $result = []; $maximum = []; $warnings = [];
    $merge = static function(iterable $rows) use (&$result, &$maximum): void {
        $within = [];
        foreach ($rows as $event) {
            if (!is_array($event) || !preg_match('/^\d{4}-\d{2}-\d{2}$/D', (string)($event['date'] ?? ''))) continue;
            $key = szAnalyticsCanonicalEvent($event);
            $n = str_starts_with($key, 'id:') ? 1 : (($within[$key] ?? 0) + 1);
            $within[$key] = $n;
            if ($n > ($maximum[$key] ?? 0)) { $result[] = $event; $maximum[$key] = $n; }
        }
    };
    $root = szAnalyticsHistoryRoot($adminDir);
    $files = array_merge(glob($root . '/*.json') ?: [], glob($root . '/*.jsonl') ?: []);
    sort($files);
    foreach ($files as $file) {
        try {
            if (str_ends_with($file, '.jsonl')) {
                $rows = (static function(string $name): Generator {
                    $fp = fopen($name, 'rb');
                    if (!$fp || !flock($fp, LOCK_SH)) throw new RuntimeException('Nem olvasható előzménytár.');
                    try {
                        while (($line = fgets($fp)) !== false) {
                            if (trim($line) === '') continue;
                            yield json_decode($line, true, 512, JSON_THROW_ON_ERROR);
                        }
                    } finally { flock($fp, LOCK_UN); fclose($fp); }
                })($file);
            } else {
                $rows = json_decode(file_get_contents($file), true, 512, JSON_THROW_ON_ERROR);
                if (!is_array($rows) || !array_is_list($rows)) throw new RuntimeException('Hibás előzményformátum.');
            }
            $merge($rows);
        } catch (Throwable $e) { $warnings[] = 'Egy előzményfájl nem olvasható teljesen; az adatok hiányosak lehetnek.'; }
    }
    try { $merge(szAnalyticsReadCache($adminDir)); }
    catch (Throwable $e) { $warnings[] = 'A friss események naplója nem olvasható.'; }
    usort($result, static fn($a, $b) => strcmp((string)($a['ts'] ?? $a['date']), (string)($b['ts'] ?? $b['date'])));
    return ['events' => $result, 'warnings' => array_values(array_unique($warnings))];
}

function szAnalyticsHistorySummary(array $events): array {
    $months = []; $days = [];
    foreach ($events as $event) {
        if (($event['type'] ?? '') === 'duration' || (int)($event['duration'] ?? 0) !== 0) continue;
        $day = (string)($event['date'] ?? '');
        if (!preg_match('/^\d{4}-\d{2}-\d{2}$/D', $day)) continue;
        $month = substr($day, 0, 7);
        if (!isset($months[$month])) $months[$month] = ['views' => 0, 'sessions' => [], 'first' => $day, 'last' => $day];
        $months[$month]['views']++;
        $months[$month]['first'] = min($months[$month]['first'], $day);
        $months[$month]['last'] = max($months[$month]['last'], $day);
        $days[$day] = ($days[$day] ?? 0) + 1;
        $session = (string)($event['session'] ?? '');
        if ($session !== '') $months[$month]['sessions'][$session] = true;
    }
    krsort($months); ksort($days);
    return ['months' => $months, 'days' => $days];
}
