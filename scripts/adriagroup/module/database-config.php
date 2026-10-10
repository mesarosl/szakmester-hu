<?php
declare(strict_types=1);

/** Local owner-controlled MySQL configuration, independent of SQL availability. */
final class AdriaDatabaseConfig
{
    public function __construct(private string $directory, private string $key)
    {
        if (strlen($key) !== 32 || !is_dir($directory) || is_link($directory)) {
            throw new RuntimeException('A védett konfigurációs könyvtár nem érhető el.');
        }
    }

    private function file(): string { return $this->directory . '/database.php'; }

    public function exists(): bool { return is_file($this->file()); }

    public function revision(): string
    {
        return $this->exists() ? hash_file('sha256', $this->file()) : 'missing';
    }

    /** Owner-only prefill; never return a password or make a connection attempt. */
    public function prefill(): array
    {
        $values = ['DB_HOST' => '', 'DB_NAME' => '', 'DB_USER' => ''];
        if ($this->exists()) {
            $data = $this->read();
            foreach (array_keys($values) as $name) $values[$name] = $data[$name];
            return ['values' => $values, 'source' => 'saved'];
        }
        $file = $this->directory . '/prefill.php';
        if (!is_file($file)) return ['values' => $values, 'source' => 'missing'];
        if (is_link($file) || filesize($file) > 16384) throw new RuntimeException('Érvénytelen előtöltési fájl.');
        if (!defined('ADRIAGROUP_INTERNAL')) define('ADRIAGROUP_INTERNAL', true);
        $data = require $file;
        if (!is_array($data)) throw new RuntimeException('Érvénytelen előtöltési fájl.');
        foreach (array_keys($values) as $name) {
            $value = $data[$name] ?? '';
            if (!is_string($value)) continue;
            $value = trim($value);
            $valid = $name === 'DB_HOST'
                ? preg_match('/^[a-z0-9](?:[a-z0-9.-]{0,251}[a-z0-9])?(?::[0-9]{1,5})?$/Di', $value)
                : ($name === 'DB_NAME' ? preg_match('/^[A-Za-z0-9_$-]{1,64}$/D', $value)
                : ($value !== '' && strlen($value) <= 128 && !preg_match('/[\x00-\x1f\x7f]/', $value)));
            if ($valid) $values[$name] = $value;
        }
        if (($data['recovery_status'] ?? '') === 'dns') $values['DB_HOST'] = '';
        return ['values' => $values, 'source' => !empty($data['verified']) ? 'verified' : 'partial'];
    }

    public function read(bool $secret = false): array
    {
        if (!$this->exists()) return ['DB_HOST' => '', 'DB_NAME' => '', 'DB_USER' => '', 'has_password' => false];
        if (is_link($this->file()) || filesize($this->file()) > 16384) throw new RuntimeException('Érvénytelen konfigurációs fájl.');
        if (!defined('ADRIAGROUP_INTERNAL')) define('ADRIAGROUP_INTERNAL', true);
        $data = require $this->file();
        if (!is_array($data)) throw new RuntimeException('Érvénytelen konfigurációs fájl.');
        $result = ['DB_HOST' => (string)($data['DB_HOST'] ?? ''), 'DB_NAME' => (string)($data['DB_NAME'] ?? ''),
            'DB_USER' => (string)($data['DB_USER'] ?? ''), 'has_password' => !empty($data['DB_PASS'])];
        if ($secret) $result['DB_PASS'] = $this->decrypt((string)($data['DB_PASS'] ?? ''));
        return $result;
    }

    public function save(array $input): void
    {
        $values = [];
        foreach (['DB_HOST', 'DB_NAME', 'DB_USER'] as $name) {
            if (!is_string($input[$name] ?? null)) throw new InvalidArgumentException('Minden adatbázismező megadása szükséges.');
            $values[$name] = trim($input[$name]);
        }
        if (!preg_match('/^(?:[a-z0-9](?:[a-z0-9.-]{0,251}[a-z0-9])?)(?::([0-9]{1,5}))?$/Di', $values['DB_HOST'], $match)
            || (isset($match[1]) && ((int)$match[1] < 1 || (int)$match[1] > 65535))) {
            throw new InvalidArgumentException('A DB_HOST mezőbe szervernév szükséges, nem webcím vagy elérési út.');
        }
        if (!preg_match('/^[A-Za-z0-9_$-]{1,64}$/D', $values['DB_NAME'])) {
            throw new InvalidArgumentException('Az adatbázis neve nem megfelelő formátumú.');
        }
        if ($values['DB_USER'] === '' || strlen($values['DB_USER']) > 128 || preg_match('/[\x00-\x1f\x7f]/', $values['DB_USER'])) {
            throw new InvalidArgumentException('Az adatbázis-felhasználó nem megfelelő formátumú.');
        }
        $password = $input['DB_PASS'] ?? '';
        if (!is_string($password) || strlen($password) > 2048 || strpos($password, "\0") !== false) {
            throw new InvalidArgumentException('Érvénytelen adatbázisjelszó.');
        }
        $lock = fopen($this->directory . '/database.lock', 'c');
        if ($lock === false || !flock($lock, LOCK_EX)) throw new RuntimeException('A mentési zárolás sikertelen.');
        @chmod($this->directory . '/database.lock', 0600);
        $temporary = $this->directory . '/.database-' . bin2hex(random_bytes(12)) . '.tmp';
        try {
            if (array_key_exists('config_revision', $input)
                && (!is_string($input['config_revision']) || !hash_equals($this->revision(), $input['config_revision']))) {
                throw new AdriaConfigChanged('A konfiguráció másik ablakban megváltozott. Nem írtuk felül; ellenőrizd az aktuális adatokat.');
            }
            if ($password === '' && $this->exists()) $password = $this->read(true)['DB_PASS'];
            if ($password === '') throw new InvalidArgumentException('Az első mentéshez adatbázisjelszó szükséges.');
            $values['DB_PASS'] = $this->encrypt($password);
            $values['password_encrypted'] = true;
            $content = "<?php\n// Owner-only configuration; DB_PASS is AES-256-GCM encrypted.\n"
                . "if (!defined('ADRIAGROUP_INTERNAL')) { http_response_code(404); exit; }\nreturn "
                . var_export($values, true) . ";\n";
            $handle = fopen($temporary, 'x');
            if ($handle === false) throw new RuntimeException('A konfiguráció nem menthető.');
            chmod($temporary, 0600);
            try {
                if (fwrite($handle, $content) !== strlen($content) || !fflush($handle)) {
                    throw new RuntimeException('A konfiguráció mentése hiányos.');
                }
                if (function_exists('fsync')) fsync($handle);
            } finally { fclose($handle); }
            if (!rename($temporary, $this->file())) throw new RuntimeException('A konfiguráció cseréje sikertelen.');
            clearstatcache(true, $this->file());
            if (function_exists('opcache_invalidate')) @opcache_invalidate($this->file(), true);
        } finally {
            if (is_file($temporary)) unlink($temporary);
            flock($lock, LOCK_UN);
            fclose($lock);
        }
    }

    private function encrypt(string $value): string
    {
        $iv = random_bytes(12);
        $tag = '';
        $bytes = openssl_encrypt($value, 'aes-256-gcm', $this->key, OPENSSL_RAW_DATA, $iv, $tag, 'ADRIAGROUP-DB', 16);
        if ($bytes === false) throw new RuntimeException('A konfiguráció titkosítása sikertelen.');
        return base64_encode($iv . $tag . $bytes);
    }

    private function decrypt(string $value): string
    {
        $bytes = base64_decode($value, true);
        if ($bytes === false || strlen($bytes) < 28) throw new RuntimeException('A konfiguráció integritás-ellenőrzése sikertelen.');
        $clear = openssl_decrypt(substr($bytes, 28), 'aes-256-gcm', $this->key, OPENSSL_RAW_DATA,
            substr($bytes, 0, 12), substr($bytes, 12, 16), 'ADRIAGROUP-DB');
        if ($clear === false) throw new RuntimeException('A konfiguráció integritás-ellenőrzése sikertelen.');
        return $clear;
    }

    /** All future Nexus PDO consumers use this saved configuration, not old env values. */
    public function pdo(): PDO
    {
        $data = $this->read(true);
        if (!$this->exists()) throw new RuntimeException('Hiányzó adatbázis-konfiguráció.');
        $parts = explode(':', $data['DB_HOST'], 2);
        $dsn = 'mysql:host=' . $parts[0] . (isset($parts[1]) ? ';port=' . $parts[1] : '')
            . ';dbname=' . $data['DB_NAME'] . ';charset=utf8mb4';
        $pdo = new PDO($dsn, $data['DB_USER'], $data['DB_PASS'], [
            PDO::ATTR_TIMEOUT => 5, PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_EMULATE_PREPARES => false,
        ]);
        $pdo->query('SELECT 1')->fetchColumn();
        return $pdo;
    }

    /** Connection errors become setup state; never expose PDO's host/user/password text. */
    public function status(): array
    {
        if (!$this->exists()) return ['status' => 'missing', 'message' => 'Add meg az adatbázis beállításait.'];
        try {
            $this->pdo();
            return ['status' => 'connected', 'message' => 'A MySQL-kapcsolat sikeres. A mentett beállítások használhatók.'];
        } catch (PDOException $e) {
            $text = $e->getMessage();
            $status = str_contains($text, 'getaddrinfo') || str_contains($text, 'php_network_getaddresses') ? 'dns'
                : (str_contains($text, 'Access denied') ? 'credentials'
                : (str_contains($text, 'Unknown database') ? 'database' : 'connection'));
            $messages = ['dns' => 'A MySQL-szerver neve nem oldható fel. A beállítófelület elérhető: javítsd a DB_HOST értékét.',
                'credentials' => 'A szerver nem fogadta el az adatbázis-felhasználót vagy a jelszót.',
                'database' => 'A megadott adatbázis nem található ezen a szerveren.',
                'connection' => 'A kapcsolat jelenleg nem hozható létre. Ellenőrizd a beállításokat és a szerver elérhetőségét.'];
            return ['status' => $status, 'message' => $messages[$status]];
        } catch (Throwable $e) {
            return ['status' => 'config', 'message' => 'A védett konfiguráció jelenleg nem használható. Új adatokat menthetsz az űrlapon.'];
        }
    }
}

final class AdriaConfigChanged extends RuntimeException {}
