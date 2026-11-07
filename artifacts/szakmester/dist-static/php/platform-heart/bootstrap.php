<?php
declare(strict_types=1);
// Read-only origin binding. Existing authentication and country isolation stay intact.

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
function platformHeartOrigin(string $fallback): string
{
    try {
        $root = dirname(__DIR__, 2);
        $registry = json_decode((string)file_get_contents($root.'/platform-heart/registry.json'), true, 32, JSON_THROW_ON_ERROR);
        $origin = (string)($registry['origin'] ?? '');
        $parsed = parse_url($origin);
        if (!is_array($parsed) || ($parsed['scheme'] ?? '') !== 'https' || empty($parsed['host'])
            || array_intersect(['path','user','pass','query','fragment'], array_keys($parsed))) return $fallback;
        $host = strtolower((string)($_SERVER['HTTP_HOST'] ?? ''));
        $host = preg_replace('~:\d+$~', '', $host);
        if (preg_replace('~^www\.~', '', $host) !== preg_replace('~^www\.~', '', strtolower($parsed['host']))) return $fallback;
        return $origin;
    } catch (Throwable) { return $fallback; }
}
