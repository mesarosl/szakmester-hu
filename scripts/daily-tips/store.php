<?php
declare(strict_types=1);
/* Protected, isolated article files: never replace the existing articles.json. */
function dt_root(): string { return dirname(__DIR__); }
function dt_private(): string { return dt_root() . '/admin-data/daily-tips-private'; }
function dt_markets(): array {
    return json_decode((string)file_get_contents(__DIR__ . '/daily-tips-markets.json'), true, 512, JSON_THROW_ON_ERROR);
}
function dt_market(string $country): array {
    $host = strtolower(explode(':', (string)($_SERVER['HTTP_HOST'] ?? ''))[0]);
    $host = preg_replace('/^www\./', '', $host);
    foreach (dt_markets() as $market) {
        if ($market['country'] === $country && $market['domain'] === $host) return $market;
    }
    throw new RuntimeException('INVALID_COUNTRY');
}
function dt_id(string $id): string {
    if (!preg_match('/^\d{4}-\d{2}-\d{2}-(?:[1-3]|extra-[1-4])$/D', $id)) throw new RuntimeException('INVALID_SLOT');
    return $id;
}
function dt_key(): string {
    $key = trim((string)@file_get_contents(dt_private() . '/key'));
    if (!preg_match('/^[a-f0-9]{64}$/D', $key)) throw new RuntimeException('NOT_CONFIGURED');
    return $key;
}
function dt_path(string $country, string $id): string {
    dt_market($country);
    return dt_private() . '/' . $country . '/' . dt_id($id) . '.json';
}
function dt_locked(string $country, callable $fn) {
    dt_market($country);
    $dir = dt_private() . '/' . $country;
    if (!is_dir($dir) && !mkdir($dir, 0700, true) && !is_dir($dir)) throw new RuntimeException('STORAGE_UNAVAILABLE');
    $lock = fopen($dir . '/.lock', 'c');
    if (!$lock || !flock($lock, LOCK_EX)) throw new RuntimeException('STORAGE_BUSY');
    try { return $fn(); } finally { flock($lock, LOCK_UN); fclose($lock); }
}
function dt_read(string $country, string $id): ?array {
    $path = dt_path($country, $id);
    if (!is_file($path)) return null;
    $raw = (string)file_get_contents($path);
    $a = json_decode($raw, true, 512, JSON_THROW_ON_ERROR);
    if (!is_array($a)) throw new RuntimeException('INVALID_STORED_ARTICLE');
    $a['version'] = hash('sha256', $raw);
    return $a;
}
function dt_write(string $country, string $id, array $a): void {
    unset($a['version']);
    $path = dt_path($country, $id);
    $tmp = $path . '.' . bin2hex(random_bytes(8)) . '.tmp';
    $json = json_encode($a, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_THROW_ON_ERROR);
    if (file_put_contents($tmp, $json) === false) throw new RuntimeException('SAVE_FAILED');
    chmod($tmp, 0600);
    if (!rename($tmp, $path)) { @unlink($tmp); throw new RuntimeException('SAVE_FAILED'); }
}
function dt_all(string $country, bool $public = false): array {
    dt_market($country); $out = [];
    foreach (glob(dt_private() . '/' . $country . '/*.json') ?: [] as $path) {
        $id = basename($path, '.json');
        if (!preg_match('/^\d{4}-\d{2}-\d{2}-(?:[1-3]|extra-[1-4])$/D', $id)) continue;
        $a = dt_read($country, $id);
        if (!$public || (!empty($a['published']) && empty($a['deleted']))) $out[] = $a;
    }
    usort($out, static fn($a, $b) => strcmp($b['id'], $a['id']));
    return $out;
}
function dt_image(string $image): array {
    if (!preg_match('~^media/daily-tips/(?:[a-z0-9-]{3,120}-)?[a-f0-9]{32}\.webp$~D', $image)) throw new RuntimeException('INVALID_IMAGE');
    $path = dt_root() . '/' . $image;
    if (!is_file($path) || filesize($path) > 204800) throw new RuntimeException('UNOPTIMIZED_IMAGE');
    $info = @getimagesize($path);
    if (!$info || $info[2] !== IMAGETYPE_WEBP || $info[0] > 1200 || $info[1] > 800) throw new RuntimeException('UNOPTIMIZED_IMAGE');
    return ['width' => $info[0], 'height' => $info[1]];
}
function dt_validate(array $a): array {
    foreach (['title' => [5,800], 'excerpt' => [20,2000], 'body' => [500,24000], 'imageAlt' => [5,1400]] as $field => $limits) {
        if (!isset($a[$field]) || !is_string($a[$field]) || strlen(trim($a[$field])) < $limits[0]
            || strlen($a[$field]) > $limits[1] || strpos($a[$field], "\0") !== false) throw new RuntimeException('INVALID_' . strtoupper($field));
    }
    if (!is_array($a['sources'] ?? null) || count($a['sources']) < 1 || count($a['sources']) > 5) throw new RuntimeException('MISSING_SOURCES');
    foreach ($a['sources'] as $s) {
        if (!is_string($s) || !filter_var($s, FILTER_VALIDATE_URL) || parse_url($s, PHP_URL_SCHEME) !== 'https') throw new RuntimeException('INVALID_SOURCE');
    }
    $a = array_replace($a, dt_image((string)($a['image'] ?? '')));
    $a['published'] = (bool)($a['published'] ?? false);
    return $a;
}
function dt_apply(array $request): array {
    $country = (string)($request['country'] ?? ''); dt_market($country);
    return dt_locked($country, static function () use ($country, $request): array {
        $action = $request['action'] ?? '';
        if ($action === 'state') return ['articles' => dt_all($country), 'capabilities' => [
            'webpUpload' => function_exists('imagewebp'), 'ownerProxy' => function_exists('curl_init')
        ]];
        $id = dt_id((string)($request['id'] ?? ''));
        $current = dt_read($country, $id);
        if ($action === 'claim') {
            if ($current) return ['exists' => true];
            $leaseFile = dt_path($country, $id) . '.lease';
            $lease = is_file($leaseFile) ? json_decode((string)file_get_contents($leaseFile), true) : [];
            if (($lease['expires'] ?? 0) > time()) return ['claimed' => false];
            $owner = (string)($request['owner'] ?? '');
            if (!preg_match('/^[a-f0-9-]{36}$/D', $owner)) throw new RuntimeException('INVALID_OWNER');
            file_put_contents($leaseFile, json_encode(['owner' => $owner, 'expires' => time() + 1800]));
            chmod($leaseFile, 0600);
            return ['claimed' => true];
        }
        if ($action === 'create' && $current) return ['exists' => true, 'id' => $id];
        if (!in_array($action, ['create', 'replace', 'delete'], true)) throw new RuntimeException('INVALID_ACTION');
        if ($action !== 'create' && (!$current || !hash_equals($current['version'], (string)($request['version'] ?? '')))) throw new RuntimeException('EDIT_CONFLICT');
        if ($action === 'create') {
            $lease = json_decode((string)@file_get_contents(dt_path($country, $id) . '.lease'), true);
            if (!$lease || ($lease['expires'] ?? 0) < time() || !hash_equals($lease['owner'], (string)($request['owner'] ?? ''))) throw new RuntimeException('LEASE_REQUIRED');
            $day = substr($id, 0, 10);
            $date = new DateTimeImmutable('now', new DateTimeZone(dt_market($country)['timezone']));
            if ($day !== $date->format('Y-m-d')) throw new RuntimeException('NOT_TODAY');
            $days = (new DateTimeImmutable($day))->diff(new DateTimeImmutable('2026-10-06'))->days;
            $quota = $day < '2026-10-06' ? 0 : ($days < 3 ? 3 : 1);
            // Authenticated owner-requested additions do not replace the ordinary daily slot.
            if (strpos($id, '-extra-') === false && (int)substr($id, -1) > $quota) throw new RuntimeException('DAILY_QUOTA');
        }
        if ($action === 'delete') {
            $a = $current; $a['deleted'] = true; $a['published'] = false;
        } else {
            $input = $request['article'] ?? [];
            if (!is_array($input)) throw new RuntimeException('INVALID_ARTICLE');
            if (!empty($request['imageData'])) {
                $bytes = base64_decode((string)$request['imageData'], true);
                if (!$bytes || strlen($bytes) > 204800) throw new RuntimeException('INVALID_IMAGE');
                $info = @getimagesizefromstring($bytes);
                if (!$info || $info[2] !== IMAGETYPE_WEBP || $info[0] > 1200 || $info[1] > 800) throw new RuntimeException('UNOPTIMIZED_IMAGE');
                $image = 'media/daily-tips/' . substr(hash('sha256', $bytes), 0, 32) . '.webp';
                if (!is_dir(dt_root() . '/media/daily-tips')) mkdir(dt_root() . '/media/daily-tips', 0755, true);
                file_put_contents(dt_root() . '/' . $image, $bytes);
                dt_image($image);
                $input['image'] = $image;
            }
            $a = $current ?? ['id' => $id, 'country' => $country, 'date' => substr($id,0,10), 'createdAt' => gmdate('c'), 'deleted' => false];
            foreach (['title','excerpt','body','image','imageAlt','published','sources','cyrillic'] as $key) {
                if (array_key_exists($key, $input)) $a[$key] = $input[$key];
            }
            $a = dt_validate($a);
            if (!empty($a['cyrillic'])) {
                foreach (['title','excerpt','body','imageAlt'] as $key) {
                    if (!is_string($a['cyrillic'][$key] ?? null) || strlen($a['cyrillic'][$key]) > 24000) throw new RuntimeException('INVALID_CYRILLIC');
                }
            }
        }
        $a['updatedAt'] = gmdate('c'); dt_write($country, $id, $a);
        @unlink(dt_path($country, $id) . '.lease');
        return ['saved' => true, 'article' => dt_read($country, $id)];
    });
}
