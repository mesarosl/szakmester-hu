<?php
declare(strict_types=1);

/** Category files only. This store never writes accounts, profiles, credentials or tokens. */

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
final class CategoryStore {
    public function __construct(public readonly string $root, private readonly string $admin = 'admin-data') {
        if (!preg_match('/^admin-data(?:-[a-z]{2})?$/D', $admin)) throw new RuntimeException('Hibás országtároló.');
    }

    public function read(string $relative, ?array $fallback = null): array {
        $file = $this->path($relative);
        if (!is_file($file)) {
            if ($fallback !== null) return $fallback;
            throw new RuntimeException('Hiányzó kategóriaállomány: ' . $relative);
        }
        $value = json_decode((string)file_get_contents($file), true, 512, JSON_THROW_ON_ERROR);
        if (!is_array($value) || !array_is_list($value)) {
            throw new RuntimeException('Hibás kategóriaállomány: ' . $relative);
        }
        return $value;
    }

    public function path(string $relative): string {
        $cache = preg_match('~^'.preg_quote($this->admin, '~').'/category-cache-[a-f0-9]{64}\.json$~D', $relative);
        if (str_contains($relative, '..') || (!$cache && !preg_match('~^(?:data|admin-data)(?:-[a-z]{2})?/(?:categories|subcategories|category-pages|worker-professions|worker-profession-specialties|worker-category-pages|category-manager-aliases|category-manager-journal|category-manager-history|map-finder-config)\.json$|^sitemap(?:-category-manager(?:-[a-z]{2})?)?\.xml$~D', $relative))) {
            throw new RuntimeException('Nem engedélyezett kategóriaállomány.');
        }
        return $this->root . '/' . $relative;
    }

    /** Shared-lock warm reads; one exclusive rebuild per source revision, not per visitor. */
    public function cached(string $key, array $dependencies, callable $build): array {
        $relative = $this->admin . '/category-cache-' . hash('sha256', $key) . '.json';
        $fingerprint = function () use ($dependencies): string {
            $states = [];
            foreach ($dependencies as $relative) {
                $path = $this->root . '/' . $relative;
                clearstatcache(true, $path);
                $stat = @stat($path);
                $states[$relative] = $stat ? [$stat['ino'], $stat['size'], $stat['mtime'], $stat['ctime']] : null;
            }
            return hash('sha256', json_encode($states, JSON_THROW_ON_ERROR));
        };
        $lookup = function (string $revision) use ($relative): ?array {
            $bytes = @file_get_contents($this->path($relative));
            if ($bytes === false) return null;
            $record = json_decode($bytes, true);
            if (!is_array($record) || !is_array($record['value'] ?? null)) {
                error_log('Category cache invalid; rebuilding.');
                return null;
            }
            return ($record['revision'] ?? null) === $revision ? $record['value'] : null;
        };
        $shared = $this->root . '/admin/category-manager';
        $lock = fopen((is_dir($shared) ? $shared : $this->root . '/' . $this->admin) . '/category-manager.lock', 'c');
        if (!$lock || !flock($lock, LOCK_SH)) throw new RuntimeException('A kategóriakezelő foglalt.');
        try {
            // Recovery must happen exclusively before returning even an older warm record.
            $pending = glob($this->root . '/admin-data*/category-manager-journal.json') ?: [];
            $hit = $pending ? null : $lookup($fingerprint());
        } finally {
            flock($lock, LOCK_UN);
            fclose($lock);
        }
        if ($hit !== null) {
            if (PHP_SAPI !== 'cli') header('X-Category-Cache: HIT');
            return $hit;
        }
        return $this->lock(function () use ($lookup, $fingerprint, $relative, $build): array {
            $revision = $fingerprint();
            $hit = $lookup($revision);
            if ($hit !== null) {
                if (PHP_SAPI !== 'cli') header('X-Category-Cache: HIT');
                return $hit;
            }
            $value = $build();
            $this->atomic($relative, json_encode(['revision'=>$revision, 'value'=>$value], JSON_UNESCAPED_UNICODE|JSON_THROW_ON_ERROR));
            if (PHP_SAPI !== 'cli') header('X-Category-Cache: MISS');
            return $value;
        });
    }

    public function lock(callable $operation): mixed {
        $directory = $this->root . '/' . $this->admin;
        if (!is_dir($directory) || !is_writable($directory)) throw new RuntimeException('A védett tároló nem írható.');
        $shared = $this->root . '/admin/category-manager';
        // Country catalogues are private, but the primary sitemap is shared.
        $lock = fopen((is_dir($shared) ? $shared : $directory) . '/category-manager.lock', 'c');
        if (!$lock || !flock($lock, LOCK_EX)) throw new RuntimeException('A kategóriakezelő foglalt.');
        try {
            foreach (glob($this->root . '/admin-data*/category-manager-journal.json') ?: [] as $journal) {
                $admin = basename(dirname($journal));
                if (preg_match('/^admin-data(?:-[a-z]{2})?$/D',$admin)) (new self($this->root,$admin))->recover();
            }
            return $operation();
        } finally {
            flock($lock, LOCK_UN);
            fclose($lock);
        }
    }

    private function atomic(string $relative, string $bytes): void {
        $file = $this->path($relative);
        $temp = tempnam(dirname($file), 'cm-');
        if ($temp === false) throw new RuntimeException('Nem készíthető ideiglenes állomány.');
        try {
            if (file_put_contents($temp, $bytes) !== strlen($bytes)) throw new RuntimeException('Sikertelen állományírás.');
            chmod($temp, str_starts_with($relative, 'admin-data') ? 0600 : 0644);
            if (!rename($temp, $file)) throw new RuntimeException('Sikertelen állománycsere.');
        } finally {
            if (is_file($temp)) unlink($temp);
        }
    }

    private function recover(): void {
        $journal = $this->root . '/' . $this->admin . '/category-manager-journal.json';
        if (!is_file($journal)) return;
        $old = json_decode((string)file_get_contents($journal), true, 512, JSON_THROW_ON_ERROR);
        if (!is_array($old)) throw new RuntimeException('A megszakadt mentést ellenőrizni kell.');
        foreach ($old as $relative => $bytes) {
            if ($bytes === null) {
                if (is_file($this->path($relative)) && !unlink($this->path($relative))) throw new RuntimeException('Sikertelen visszaállítás.');
            } else {
                $decoded = base64_decode($bytes, true);
                if ($decoded === false) throw new RuntimeException('Hibás helyreállítási napló.');
                $this->atomic($relative, $decoded);
            }
        }
        if (!unlink($journal)) throw new RuntimeException('A helyreállítási napló nem zárható le.');
    }

    public function commit(array $changes): void {
        $old = [];
        foreach ($changes as $relative => $value) {
            $file = $this->path($relative);
            $old[$relative] = is_file($file) ? base64_encode((string)file_get_contents($file)) : null;
            $changes[$relative] = is_string($value) ? $value
                : json_encode($value, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT | JSON_THROW_ON_ERROR);
        }
        $journal = json_encode($old, JSON_THROW_ON_ERROR);
        $this->atomic($this->admin . '/category-manager-journal.json', $journal);
        // Keep a protected audit backup; only directory data is included.
        $archive = $this->read($this->admin . '/category-manager-history.json', []);
        $archive[] = ['time' => gmdate('c'), 'files' => $old];
        $archive = array_slice($archive,-50);
        while (count($archive)>1 && strlen(json_encode($archive,JSON_THROW_ON_ERROR))>8000000) array_shift($archive);
        $this->atomic($this->admin . '/category-manager-history.json',
            json_encode($archive, JSON_THROW_ON_ERROR));
        try {
            foreach ($changes as $relative => $bytes) $this->atomic($relative, $bytes);
            if (!unlink($this->root . '/' . $this->admin . '/category-manager-journal.json')) throw new RuntimeException('A mentési napló nem zárható le.');
        } catch (Throwable $error) {
            $this->recover();
            throw $error;
        }
    }
}
