<?php
declare(strict_types=1);
namespace Szakmester\Security;

/** Atomic, rolling-window document limiter; no cookies or forwarded-IP trust. */
final class RateLimiter
{
    public function __construct(
        private readonly string $directory,
        private readonly int $limit = 10,
        private readonly float $windowSeconds = 1.0,
        private readonly int $cooldownSeconds = 60,
        private readonly string $documentRoot = ''
    ) {
        if ($limit < 1 || $limit > 1000 || $windowSeconds <= 0 || $cooldownSeconds < 1) {
            throw new \InvalidArgumentException('INVALID_RATE_LIMIT');
        }
    }

    private function assertPrivate(string $directory): void
    {
        $public = $this->documentRoot === '' ? false : realpath($this->documentRoot);
        if ($public !== false && ($directory === $public || str_starts_with($directory, $public . '/'))) {
            throw new \RuntimeException('RATE_STORE_MUST_BE_PRIVATE');
        }
    }

    private function prepareDirectory(): string
    {
        if (!str_starts_with($this->directory, '/') || str_contains($this->directory, "\0")
            || preg_match('~(?:^|/)\.{1,2}(?:/|$)~', $this->directory)) {
            throw new \RuntimeException('INVALID_RATE_STORE');
        }
        // Resolve existing ancestors before creating anything, including symlinks.
        $parent = rtrim($this->directory, '/');
        $suffix = '';
        while (!is_dir($parent)) {
            $suffix = '/' . basename($parent) . $suffix;
            $parent = dirname($parent);
        }
        $resolved = realpath($parent);
        if ($resolved === false) throw new \RuntimeException('RATE_STORE_UNAVAILABLE');
        $this->assertPrivate($resolved . $suffix);
        if (!is_dir($this->directory) && !@mkdir($this->directory, 0700, true) && !is_dir($this->directory)) {
            throw new \RuntimeException('RATE_STORE_UNAVAILABLE');
        }
        $directory = realpath($this->directory);
        if ($directory === false) throw new \RuntimeException('RATE_STORE_UNAVAILABLE');
        $this->assertPrivate($directory);
        if (!@chmod($directory, 0700)) throw new \RuntimeException('RATE_STORE_PERMISSIONS');
        return $directory;
    }

    /** @return array{suspected:bool,retryAfter:int} */
    public function check(string $ip, ?float $now = null): array
    {
        $packed = @inet_pton($ip);
        if ($packed === false) throw new \InvalidArgumentException('INVALID_CLIENT_IP');
        // IPv4-mapped IPv6 addresses share the same counter as their IPv4 form.
        if (strlen($packed) === 16 && substr($packed, 0, 12) === str_repeat("\0", 10) . "\xff\xff") {
            $packed = substr($packed, 12);
        }
        $file = $this->prepareDirectory() . '/' . hash('sha256', $packed) . '.json';
        if (is_link($file)) throw new \RuntimeException('INVALID_RATE_STORE_FILE');
        $handle = @fopen($file, 'c+b');
        if ($handle === false) throw new \RuntimeException('RATE_STORE_UNAVAILABLE');
        $locked = false;
        try {
            if (!@chmod($file, 0600)) throw new \RuntimeException('RATE_STORE_PERMISSIONS');
            // Bound contention: do not let a burst occupy PHP workers indefinitely.
            for ($attempt = 0; $attempt < 40; $attempt++) {
                if (flock($handle, LOCK_EX | LOCK_NB)) { $locked = true; break; }
                usleep(5000);
            }
            if (!$locked) throw new \RuntimeException('RATE_STORE_BUSY');
            // Production time is sampled AFTER the lock, not before waiting for it.
            $now ??= microtime(true);
            if (!is_finite($now) || $now < 0) throw new \InvalidArgumentException('INVALID_RATE_TIME');
            $raw = stream_get_contents($handle, 32769);
            if ($raw === false || strlen($raw) > 32768) throw new \RuntimeException('INVALID_RATE_STATE');
            $state = $raw === '' ? ['requests' => [], 'until' => 0] : json_decode($raw, true, 8, JSON_THROW_ON_ERROR);
            if (!is_array($state) || !is_array($state['requests'] ?? null)
                || !is_numeric($state['until'] ?? null) || !is_finite((float)$state['until'])
                || count($state['requests']) > $this->limit) {
                throw new \RuntimeException('INVALID_RATE_STATE');
            }
            if ((float)$state['until'] > $now) {
                return ['suspected' => true, 'retryAfter' => max(1, (int)ceil($state['until'] - $now))];
            }
            $requests = [];
            foreach ($state['requests'] as $timestamp) {
                if (!is_numeric($timestamp) || !is_finite((float)$timestamp)) {
                    throw new \RuntimeException('INVALID_RATE_STATE');
                }
                if ($timestamp > $now) throw new \RuntimeException('RATE_CLOCK_MOVED_BACKWARDS');
                if ($timestamp > $now - $this->windowSeconds) $requests[] = (float)$timestamp;
            }
            $suspected = count($requests) >= $this->limit;
            if (!$suspected) $requests[] = $now;
            $bytes = json_encode(['requests' => $requests, 'until' => $suspected ? $now + $this->cooldownSeconds : 0],
                JSON_THROW_ON_ERROR);
            if (!rewind($handle) || !ftruncate($handle, 0) || fwrite($handle, $bytes) !== strlen($bytes) || !fflush($handle)) {
                throw new \RuntimeException('RATE_STORE_WRITE_FAILED');
            }
            return ['suspected' => $suspected, 'retryAfter' => $suspected ? $this->cooldownSeconds : 0];
        } finally {
            if ($locked) flock($handle, LOCK_UN);
            fclose($handle);
        }
    }
}
