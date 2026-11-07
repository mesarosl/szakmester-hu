<?php
// Country lookup only: never infer a visitor's country from language or the site.

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
function szAnalyticsGeo(string $ip, string $admDir, ?callable $lookup = null): array {
    $unknown = ['countryCode'=>'unknown', 'country'=>'Ismeretlen', 'city'=>''];
    if (!filter_var($ip, FILTER_VALIDATE_IP, FILTER_FLAG_NO_PRIV_RANGE | FILTER_FLAG_NO_RES_RANGE)) {
        return $unknown;
    }
    $cacheFile = $admDir . 'geo-cache.json';
    $cache = is_file($cacheFile) ? json_decode((string)@file_get_contents($cacheFile), true) : [];
    if (!is_array($cache)) $cache = [];
    $now = time();
    $cached = $cache[$ip] ?? null;
    $valid = static fn($geo) => is_array($geo)
        && preg_match('/^[A-Z]{2}$/D', (string)($geo['countryCode'] ?? ''));
    // Failures get a short cooldown, not a full day of "unknown" visits.
    if (is_array($cached) && $now - ($cached['_ts'] ?? 0) < ($valid($cached) ? 86400 : 300)) {
        return $cached;
    }
    $lookup = $lookup ?? static function (string $address): ?array {
        $url = 'http://ip-api.com/json/' . rawurlencode($address) . '?fields=status,country,countryCode,city';
        $raw = false;
        if (function_exists('curl_init')) {
            $ch = curl_init($url);
            curl_setopt_array($ch, [
                CURLOPT_RETURNTRANSFER=>true, CURLOPT_CONNECTTIMEOUT=>2,
                CURLOPT_TIMEOUT=>3, CURLOPT_FOLLOWLOCATION=>false,
            ]);
            $raw = curl_exec($ch);
            if (curl_getinfo($ch, CURLINFO_RESPONSE_CODE) !== 200) $raw = false;
            curl_close($ch);
        } elseif (ini_get('allow_url_fopen')) {
            $raw = @file_get_contents($url, false, stream_context_create([
                'http'=>['timeout'=>3, 'method'=>'GET', 'follow_location'=>0],
            ]));
        }
        $parsed = $raw ? json_decode($raw, true) : null;
        return is_array($parsed) && ($parsed['status'] ?? '') === 'success' ? $parsed : null;
    };
    try { $result = $lookup($ip); } catch (\Throwable $e) { $result = null; }
    $geo = $valid($result) ? [
        'countryCode'=>$result['countryCode'],
        'country'=>(string)($result['country'] ?? $result['countryCode']),
        'city'=>(string)($result['city'] ?? ''),
    ] : $unknown;
    $geo['_ts'] = $now;
    // Merge under lock, so simultaneous country lookups do not erase each other.
    $fp = @fopen($cacheFile, 'c+');
    if ($fp && flock($fp, LOCK_EX)) {
        $latest = json_decode((string)stream_get_contents($fp), true);
        $cache = is_array($latest) ? $latest : [];
        $cache[$ip] = $geo;
        if (count($cache) > 2000) {
            uasort($cache, static fn($a,$b)=>($a['_ts']??0)<=>($b['_ts']??0));
            $cache = array_slice($cache, -2000, 2000, true);
        }
        $encoded = json_encode($cache, JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE);
        if ($encoded !== false) { rewind($fp); ftruncate($fp, 0); fwrite($fp, $encoded); fflush($fp); }
        flock($fp, LOCK_UN);
    }
    if ($fp) fclose($fp);
    return $geo;
}
