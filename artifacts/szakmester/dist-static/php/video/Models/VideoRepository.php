<?php
declare(strict_types=1);
namespace Szakmester\Video;

/** Uses the existing private file store; no migration of accounts or billing data. */

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
final class VideoRepository
{
    public function __construct(private readonly string $root)
    {
        if (is_link($root) || (!is_dir($root) && !mkdir($root, 0700, true))) throw new \RuntimeException('VIDEO_STORE_UNAVAILABLE');
        chmod($root, 0700);
    }

    public function directory(): string { return $this->root; }
    public function path(string $id): string
    {
        if (!preg_match('/^[a-f0-9]{32}$/D', $id)) throw new \InvalidArgumentException('INVALID_VIDEO_ID');
        return $this->root . '/' . $id . '.json';
    }

    public function update(string $id, callable $change): array
    {
        $lockPath = $this->path($id) . '.lock';
        if (is_link($lockPath)) throw new \RuntimeException('INVALID_VIDEO_STORE');
        $lock = fopen($lockPath, 'c');
        if (!$lock || !flock($lock, LOCK_EX)) throw new \RuntimeException('VIDEO_LOCK_FAILED');
        chmod($lockPath, 0600);
        try {
            $path = $this->path($id);
            if (is_link($path)) throw new \RuntimeException('INVALID_VIDEO_STORE');
            $record = is_file($path) ? json_decode(file_get_contents($path), true, 32, JSON_THROW_ON_ERROR) : [];
            if (!is_array($record)) throw new \RuntimeException('CORRUPT_VIDEO_RECORD');
            $next = $change($record);
            $temp = $path . '.' . bin2hex(random_bytes(8));
            $json = json_encode($next, JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR);
            if (file_put_contents($temp, $json, LOCK_EX) !== strlen($json)) throw new \RuntimeException('VIDEO_SAVE_FAILED');
            chmod($temp, 0600);
            if (!rename($temp, $path)) { unlink($temp); throw new \RuntimeException('VIDEO_SAVE_FAILED'); }
            return $next;
        } finally { flock($lock, LOCK_UN); fclose($lock); }
    }

    public function owned(string $id, string $owner, string $originDomain): array
    {
        $path = $this->path($id);
        if (!is_file($path) || is_link($path)) throw new \RuntimeException('VIDEO_NOT_FOUND');
        $record = json_decode(file_get_contents($path), true, 32, JSON_THROW_ON_ERROR);
        if (($record['ownerId'] ?? '') !== $owner || ($record['originDomain'] ?? '') !== $originDomain) {
            throw new \RuntimeException('VIDEO_NOT_FOUND');
        }
        return $record;
    }

    public function listOwned(string $owner, string $originDomain): array
    {
        $rows = [];
        foreach (glob($this->root . '/*.json') ?: [] as $path) {
            try { $rows[] = $this->owned(basename($path, '.json'), $owner, $originDomain); }
            catch (\Throwable) { continue; }
        }
        usort($rows, static fn($a, $b) => strcmp($b['createdAt'], $a['createdAt']));
        return $rows;
    }
}