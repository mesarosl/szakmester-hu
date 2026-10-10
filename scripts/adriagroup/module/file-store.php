<?php
declare(strict_types=1);

/** Encrypted PHP-envelope storage, with a stable lock and atomic replacement. */
final class AdriaFileStore
{
    public function __construct(private string $directory, private string $key, private string $name = 'state')
    {
        if (strlen($key) !== 32 || !is_dir($directory) || is_link($directory)
            || !preg_match('/^[a-z-]{1,32}$/D', $name)) throw new RuntimeException('A védett adattár nem érhető el.');
    }
    private function load(): array
    {
        $path = $this->directory . '/' . $this->name . '.php';
        clearstatcache(true, $path);
        if (!file_exists($path)) return ['version' => 1];
        if (is_link($path) || filesize($path) > 16000000) throw new RuntimeException('Érvénytelen adattár.');
        if (!defined('ADRIAGROUP_INTERNAL')) define('ADRIAGROUP_INTERNAL', true);
        $encoded = require $path;
        if (!is_string($encoded)) throw new RuntimeException('Érvénytelen adattár.');
        $raw = base64_decode($encoded, true);
        if ($raw === false || strlen($raw) < 28) throw new RuntimeException('Sérült adattár.');
        $clear = openssl_decrypt(substr($raw,28), 'aes-256-gcm', $this->key, OPENSSL_RAW_DATA,
            substr($raw,0,12), substr($raw,12,16), 'ADRIA-FILE:' . $this->name);
        if ($clear === false) throw new RuntimeException('Az adattár integritás-ellenőrzése sikertelen.');
        $state = json_decode($clear, true, 64, JSON_THROW_ON_ERROR);
        if (!is_array($state) || ($state['version'] ?? null) !== 1) throw new RuntimeException('Ismeretlen adattárverzió.');
        return $state;
    }
    public function transaction(callable $callback, bool $write = true): mixed
    {
        $lockPath = $this->directory . '/' . $this->name . '.lock';
        if (is_link($lockPath)) throw new RuntimeException('Érvénytelen zárolás.');
        $lock = fopen($lockPath, 'c');
        if (!$lock || !flock($lock, $write ? LOCK_EX : LOCK_SH)) throw new RuntimeException('Az adattár nem zárolható.');
        @chmod($lockPath,0600);
        $temp = '';
        try {
            $state = $this->load();
            $result = $callback($state);
            if ($write) {
                $iv = random_bytes(12); $tag = '';
                $cipher = openssl_encrypt(json_encode($state, JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR),
                    'aes-256-gcm', $this->key, OPENSSL_RAW_DATA, $iv, $tag, 'ADRIA-FILE:' . $this->name,16);
                if ($cipher === false) throw new RuntimeException('A mentés titkosítása sikertelen.');
                $bytes = "<?php\nif(!defined('ADRIAGROUP_INTERNAL')){http_response_code(404);exit;}\nreturn "
                    . var_export(base64_encode($iv . $tag . $cipher),true) . ";\n";
                $temp = $this->directory . '/.' . $this->name . '-' . bin2hex(random_bytes(12));
                $handle = fopen($temp,'x');
                if (!$handle) throw new RuntimeException('A mentés sikertelen.');
                chmod($temp,0600);
                try {
                    if (fwrite($handle,$bytes) !== strlen($bytes) || !fflush($handle)) throw new RuntimeException('Hiányos mentés.');
                    if (function_exists('fsync')) fsync($handle);
                } finally { fclose($handle); }
                $path = $this->directory . '/' . $this->name . '.php';
                if (!rename($temp,$path)) throw new RuntimeException('A mentés cseréje sikertelen.');
                clearstatcache(true,$path);
                if (function_exists('opcache_invalidate')) @opcache_invalidate($path,true);
            }
            return $result;
        } finally {
            if ($temp !== '' && is_file($temp)) unlink($temp);
            flock($lock,LOCK_UN); fclose($lock);
        }
    }
    public function read(): array { return $this->transaction(static fn(array &$state): array => $state,false); }
}
