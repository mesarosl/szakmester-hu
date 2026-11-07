<?php
declare(strict_types=1);

/** Per-account, private, locked storage alongside the existing account store. No public profile snapshots. */

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
function smFavoritesStore(string $directory, string $accountId, callable $operation): array {
    if ($accountId === '' || !is_dir($directory) || is_link($directory)) throw new RuntimeException('A kedvencek tárolója nem elérhető.');
    $path = $directory.'/master-favorites-'.hash('sha256', $accountId).'.json';
    $lockPath = $path.'.lock';
    if (is_link($path) || is_link($lockPath)) throw new RuntimeException('Érvénytelen tároló.');
    $lock = fopen($lockPath, 'c+b');
    if (!$lock) throw new RuntimeException('A kedvencek nem zárolhatók.');
    chmod($lockPath, 0600);
    if (!flock($lock, LOCK_EX)) { fclose($lock); throw new RuntimeException('A kedvencek nem zárolhatók.'); }
    try {
        $ids = [];
        if (is_file($path)) {
            if (filesize($path) > 4_000_000) throw new RuntimeException('A kedvenctár túl nagy.');
            $state = json_decode((string)file_get_contents($path), true, 32, JSON_THROW_ON_ERROR);
            if (!is_array($state) || ($state['version'] ?? null) !== 1 || !is_array($state['ids'] ?? null)) throw new RuntimeException('A kedvenctár sérült.');
            $ids = $state['ids'];
        }
        [$result, $changed] = $operation($ids);
        if ($changed === true) {
            $bytes = json_encode(['version'=>1,'ids'=>$ids], JSON_UNESCAPED_UNICODE|JSON_THROW_ON_ERROR);
            $temporary = $path.'.'.bin2hex(random_bytes(10)).'.tmp';
            try {
                if (file_put_contents($temporary, $bytes, LOCK_EX) !== strlen($bytes)) throw new RuntimeException('A mentés nem sikerült.');
                chmod($temporary, 0600);
                if (!rename($temporary, $path)) throw new RuntimeException('A mentés nem sikerült.');
                chmod($path, 0600);
            } finally { if (is_file($temporary)) unlink($temporary); }
        }
        return $result;
    } finally { flock($lock, LOCK_UN); fclose($lock); }
}

function smFavoriteId(mixed $id): bool {
    return is_string($id) && strlen($id) <= 180 && preg_match('/^(?:master|platform):[A-Za-z0-9_.:-]+$/D', $id) === 1;
}
