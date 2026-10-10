<?php
declare(strict_types=1);
require_once __DIR__ . '/schema.php';

final class AdriaNexus
{
    public const COUNTRIES = [
        'hu' => ['SZAKMESTER', 'Magyarország', true],
        'tr' => ['BERABER', 'Törökország', false],
        'ro' => ['MASTERBUN', 'Románia', true],
        'es' => ['MANITASPRO', 'Spanyolország', false],
        'rs' => ['MOJMAJSTOR', 'Szerbia', true],
        'hr' => ['MOJMAJSTOR', 'Horvátország', true],
        'si' => ['MOJMAJSTOR', 'Szlovénia', true],
        'me' => ['MOJMAJSTOR', 'Montenegró', true],
        'ba' => ['MOJMAJSTOR', 'Bosznia-Hercegovina', true],
        'mk' => ['MOJMAJSTOR', 'Észak-Macedónia', true],
        'de' => ['FACHMEISTER', 'Németország', true],
        'at' => ['FACHMEISTER', 'Ausztria', true],
        'nl' => ['WERKBIJONS', 'Hollandia', true],
        'pl' => ['DOBRYMISTRZ', 'Lengyelország', true],
        'it' => ['MASTROLAVORO', 'Olaszország — bemutató', false],
    ];

    public function __construct(public PDO $db, private string $encryptionKey)
    {
        if (strlen($encryptionKey) !== 32) throw new RuntimeException('Hiányzó titkosítási kulcs.');
        $db->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
        if ($db->getAttribute(PDO::ATTR_DRIVER_NAME) !== 'sqlite') {
            $db->setAttribute(PDO::ATTR_EMULATE_PREPARES, false);
        }
    }

    public static function country(string $country): string
    {
        if (!isset(self::COUNTRIES[$country])) throw new InvalidArgumentException('Ismeretlen ország.');
        return $country;
    }

    private static function table(string $role): string
    {
        if ($role === 'admin') return 'admin_users';
        if ($role === 'moderator') return 'moderator_users';
        throw new InvalidArgumentException('Ismeretlen jogosultság.');
    }

    private function query(string $sql, array $params = []): PDOStatement
    {
        $stmt = $this->db->prepare($sql);
        $stmt->execute($params);
        return $stmt;
    }

    public function audit(string $event, string $country, string $role = '', int $id = 0): void
    {
        $this->query('INSERT INTO nexus_audit(event_name,country_code,target_role,target_id,created_at) VALUES(?,?,?,?,?)',
            [$event, self::country($country), $role, $id, gmdate('c')]);
    }

    public function accounts(string $country, string $role): array
    {
        $table = self::table($role);
        $rows = $this->query("SELECT id,email,country_code,active,metadata_json FROM $table WHERE country_code=? ORDER BY id", [self::country($country)])->fetchAll(PDO::FETCH_ASSOC);
        return array_map(static function (array $row): array {
            $meta = json_decode($row['metadata_json'], true, 512, JSON_THROW_ON_ERROR);
            unset($row['metadata_json']);
            $row['name'] = $meta['name'] ?? '';
            $row['permissions'] = $meta['permissions'] ?? [];
            $row['active'] = (bool)$row['active'];
            return $row;
        }, $rows);
    }

    /** Never overwrite an existing migration or revive a deleted SQL account. */
    public function importCountry(string $country, array $admins, array $moderators, string $digest): array
    {
        self::country($country);
        if (!preg_match('/^[a-f0-9]{64}$/D', $digest)) throw new InvalidArgumentException('Érvénytelen forráslenyomat.');
        $existing = $this->query('SELECT source_digest FROM nexus_migrations WHERE country_code=?', [$country])->fetchColumn();
        if ($existing !== false) {
            if (!hash_equals($existing, $digest)) throw new RuntimeException('Az ország már importált; felülírás nem engedélyezett.');
            return ['already_imported' => true];
        }
        $this->db->beginTransaction();
        try {
            foreach (['admin' => $admins, 'moderator' => $moderators] as $role => $rows) {
                if ($role === 'admin' && count($rows) !== 1) throw new InvalidArgumentException('Országonként pontosan egy meglévő főadmin szükséges.');
                $table = self::table($role);
                foreach ($rows as $row) {
                    if (!filter_var($row['email'] ?? '', FILTER_VALIDATE_EMAIL)) {
                        throw new InvalidArgumentException('Az importhoz minden fiók valódi e-mail-címét meg kell adni.');
                    }
                    $hash = $row['password_hash'] ?? '';
                    if (!is_string($hash) || empty(password_get_info($hash)['algo'])) {
                        throw new InvalidArgumentException('Csak ellenőrzött jelszóhash importálható.');
                    }
                    $name = $row['login_name'] ?? '';
                    $key = $row['source_key'] ?? '';
                    if (!is_string($name) || $name === '' || !is_string($key) || $key === '') {
                        throw new InvalidArgumentException('Hiányzó eredeti belépési azonosító.');
                    }
                    $meta = $row['metadata'] ?? [];
                    // Old cookie tokens and passwords must not survive in metadata.
                    foreach (['password', 'pw', 'pw_hash', 'passwordHash', 'password_hash', 'token', 'sessionKey'] as $secret) unset($meta[$secret]);
                    $this->query("INSERT INTO $table(email,password_hash,country_code,created_at,login_name,active,metadata_json,source_key) VALUES(?,?,?,?,?,?,?,?)",
                        [strtolower(trim($row['email'])), $hash, $country, gmdate('c'), $name, (int)($row['active'] ?? true),
                         json_encode($meta, JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR), $key]);
                }
            }
            $this->query('INSERT INTO nexus_migrations(country_code,source_digest,admin_count,moderator_count,activated,imported_at) VALUES(?,?,?,?,0,?)',
                [$country, $digest, count($admins), count($moderators), gmdate('c')]);
            $this->audit('accounts_imported', $country);
            $this->db->commit();
            return ['admins' => count($admins), 'moderators' => count($moderators)];
        } catch (Throwable $e) {
            $this->db->rollBack();
            throw $e;
        }
    }

    public function active(string $country): bool
    {
        return (int)$this->query('SELECT activated FROM nexus_migrations WHERE country_code=?', [self::country($country)])->fetchColumn() === 1;
    }

    /** Call only after every site's SQL login adapter has been verified. */
    public function activate(array $countries): void
    {
        if (!$countries) throw new InvalidArgumentException('Üres aktiválási lista.');
        $this->db->beginTransaction();
        try {
            foreach ($countries as $country) {
                $country = self::country($country);
                $migration = $this->query('SELECT admin_count,moderator_count FROM nexus_migrations WHERE country_code=?', [$country])->fetch(PDO::FETCH_ASSOC);
                if (!$migration) throw new RuntimeException('Az import még nem történt meg.');
                foreach (['admin' => 'admin_count', 'moderator' => 'moderator_count'] as $role => $field) {
                    $table = self::table($role);
                    $actual = (int)$this->query("SELECT COUNT(*) FROM $table WHERE country_code=?", [$country])->fetchColumn();
                    if ($actual !== (int)$migration[$field]) throw new RuntimeException('Az importált fiókszám eltér a forrástól.');
                }
                $this->query('UPDATE nexus_migrations SET activated=1 WHERE country_code=?', [$country]);
                $this->audit('sql_logins_activated', $country);
            }
            $this->db->commit();
        } catch (Throwable $e) {
            $this->db->rollBack();
            throw $e;
        }
    }

    public function login(string $country, string $role, string $login, string $password): ?string
    {
        if (!$this->active($country)) throw new RuntimeException('Az SQL-belépés még nincs aktiválva.');
        $table = self::table($role);
        // Original primary-admin forms are password-only: preserve that behavior.
        $rows = $this->query("SELECT id,password_hash,login_name,email FROM $table WHERE country_code=? AND active=1", [$country])->fetchAll(PDO::FETCH_ASSOC);
        foreach ($rows as $row) {
            if ($role === 'moderator' && $login !== $row['login_name'] && strcasecmp($login, $row['email']) !== 0) continue;
            if (!password_verify($password, $row['password_hash'])) continue;
            $token = bin2hex(random_bytes(32));
            $this->query('INSERT INTO nexus_sessions(token_hash,user_role,user_id,country_code,expires_at) VALUES(?,?,?,?,?)',
                [hash('sha256', $token), $role, $row['id'], $country, time() + 28800]);
            return $token;
        }
        return null;
    }

    public function authenticate(string $country, string $token): ?array
    {
        if (!preg_match('/^[a-f0-9]{64}$/D', $token)) return null;
        $session = $this->query('SELECT * FROM nexus_sessions WHERE token_hash=? AND country_code=? AND expires_at>?',
            [hash('sha256', $token), self::country($country), time()])->fetch(PDO::FETCH_ASSOC);
        if (!$session || !$this->active($country)) return null;
        $table = self::table($session['user_role']);
        $row = $this->query("SELECT id,email,login_name,metadata_json FROM $table WHERE id=? AND country_code=? AND active=1",
            [$session['user_id'], $country])->fetch(PDO::FETCH_ASSOC);
        if (!$row) return null;
        $meta = json_decode($row['metadata_json'], true, 512, JSON_THROW_ON_ERROR);
        return ['id' => (int)$row['id'], 'role' => $session['user_role'], 'name' => $meta['name'] ?? $row['email'],
            'email' => $row['email'], 'uname' => $row['login_name'],
            'perms' => $session['user_role'] === 'admin' ? ['all'] : ($meta['permissions'] ?? [])];
    }

    public function logout(string $token): void
    {
        $this->query('DELETE FROM nexus_sessions WHERE token_hash=?', [hash('sha256', $token)]);
    }

    /** Caller must separately verify owner authentication and CSRF. */
    public function deleteAccount(string $country, string $role, int $id, string $confirmation): void
    {
        $table = self::table($role);
        self::country($country);
        if (!$this->active($country)) throw new RuntimeException('A törlés csak az ország SQL-belépésének aktiválása után engedélyezett.');
        $this->db->beginTransaction();
        try {
            $row = $this->query("SELECT email FROM $table WHERE id=? AND country_code=?", [$id, $country])->fetch(PDO::FETCH_ASSOC);
            if (!$row || $confirmation !== $row['email']) throw new InvalidArgumentException('A megerősítő e-mail-cím nem egyezik.');
            $this->query('DELETE FROM nexus_sessions WHERE user_role=? AND user_id=? AND country_code=?', [$role, $id, $country]);
            $deleted = $this->query("DELETE FROM $table WHERE id=? AND country_code=?", [$id, $country]);
            if ($deleted->rowCount() !== 1) throw new RuntimeException('A fiók időközben megváltozott.');
            $this->audit('account_deleted', $country, $role, $id);
            $this->db->commit();
        } catch (Throwable $e) {
            $this->db->rollBack();
            throw $e;
        }
    }

    public function encrypt(string $value): string
    {
        $iv = random_bytes(12);
        $tag = '';
        $encrypted = openssl_encrypt($value, 'aes-256-gcm', $this->encryptionKey, OPENSSL_RAW_DATA, $iv, $tag, 'ADRIAGROUP', 16);
        if ($encrypted === false) throw new RuntimeException('A titkosítás sikertelen.');
        return base64_encode($iv . $tag . $encrypted);
    }

    public function decrypt(string $encoded): string
    {
        $raw = base64_decode($encoded, true);
        if ($raw === false || strlen($raw) < 28) throw new RuntimeException('Érvénytelen titkosított beállítás.');
        $value = openssl_decrypt(substr($raw, 28), 'aes-256-gcm', $this->encryptionKey, OPENSSL_RAW_DATA,
            substr($raw, 0, 12), substr($raw, 12, 16), 'ADRIAGROUP');
        if ($value === false) throw new RuntimeException('A beállítás integritás-ellenőrzése sikertelen.');
        return $value;
    }

    public function settings(string $country, bool $includeSecrets = false): array
    {
        $row = $this->query('SELECT * FROM nexus_country_settings WHERE country_code=?', [self::country($country)])->fetch(PDO::FETCH_ASSOC);
        $settings = $row ? json_decode($row['settings_json'], true, 512, JSON_THROW_ON_ERROR) : [];
        $settings += ['imap_host' => 'mailcluster.loopia.se', 'imap_port' => 993, 'imap_user' => '',
            'smtp_host' => 'mailcluster.loopia.se', 'smtp_port' => 465, 'smtp_user' => '',
            'from_email' => '', 'phone' => '', 'messenger_url' => '', 'tiktok_url' => '', 'legal_disclaimer' => ''];
        $settings['has_imap_password'] = !empty($row['imap_secret']);
        $settings['has_smtp_password'] = !empty($row['smtp_secret']);
        if ($includeSecrets) {
            $settings['imap_password'] = empty($row['imap_secret']) ? '' : $this->decrypt($row['imap_secret']);
            $settings['smtp_password'] = empty($row['smtp_secret']) ? '' : $this->decrypt($row['smtp_secret']);
        }
        return $settings;
    }

    public function saveSettings(string $country, array $input): void
    {
        self::country($country);
        $old = $this->query('SELECT imap_secret,smtp_secret FROM nexus_country_settings WHERE country_code=?', [$country])->fetch(PDO::FETCH_ASSOC);
        $current = $this->settings($country);
        $clean = [];
        foreach (['imap_host', 'imap_user', 'smtp_host', 'smtp_user', 'from_email', 'phone', 'messenger_url', 'tiktok_url', 'legal_disclaimer'] as $key) {
            $value = $input[$key] ?? $current[$key];
            if (!is_string($value) || strlen($value) > ($key === 'legal_disclaimer' ? 16000 : 512) || strpos($value, "\0") !== false) throw new InvalidArgumentException('Érvénytelen beállítás.');
            $clean[$key] = trim($value);
        }
        foreach (['imap_host', 'smtp_host'] as $key) {
            if (!preg_match('/^[a-z0-9.-]+\\.loopia\\.se$/Di', $clean[$key])) throw new InvalidArgumentException('Csak Loopia levelezőszerver engedélyezett.');
        }
        $clean['imap_port'] = (int)($input['imap_port'] ?? $current['imap_port']);
        $clean['smtp_port'] = (int)($input['smtp_port'] ?? $current['smtp_port']);
        if ($clean['imap_port'] !== 993 || !in_array($clean['smtp_port'], [465, 587], true)) throw new InvalidArgumentException('Csak titkosított IMAP/SMTP-port használható.');
        if ($clean['from_email'] !== '' && !filter_var($clean['from_email'], FILTER_VALIDATE_EMAIL)) throw new InvalidArgumentException('Érvénytelen feladói e-mail.');
        foreach (['messenger_url', 'tiktok_url'] as $key) {
            if ($clean[$key] === '') continue;
            $url = parse_url($clean[$key]);
            $hosts = $key === 'messenger_url' ? ['m.me', 'www.messenger.com', 'messenger.com'] : ['tiktok.com', 'www.tiktok.com'];
            if (($url['scheme'] ?? '') !== 'https' || !in_array($url['host'] ?? '', $hosts, true) || isset($url['user']) || isset($url['pass'])) throw new InvalidArgumentException('Érvénytelen közösségi hivatkozás.');
        }
        $secrets = [];
        foreach (['imap', 'smtp'] as $kind) {
            $password = $input[$kind . '_password'] ?? '';
            if (!is_string($password) || strlen($password) > 2048 || preg_match('/[\\r\\n\\x00]/', $password)) throw new InvalidArgumentException('Érvénytelen postafiókjelszó.');
            $secrets[$kind] = $password === '' ? ($old[$kind . '_secret'] ?? '') : $this->encrypt($password);
        }
        $this->db->beginTransaction();
        try {
            $this->query('DELETE FROM nexus_country_settings WHERE country_code=?', [$country]);
            $this->query('INSERT INTO nexus_country_settings(country_code,settings_json,imap_secret,smtp_secret,updated_at) VALUES(?,?,?,?,?)',
                [$country, json_encode($clean, JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR), $secrets['imap'], $secrets['smtp'], gmdate('c')]);
            $this->audit('mail_settings_saved', $country);
            $this->db->commit();
        } catch (Throwable $e) {
            $this->db->rollBack();
            throw $e;
        }
    }

    /** Mandatory live source refresh. No source means no broadcast, not stale recipients. */
    public function refreshRecipients(string $country, callable $source): void
    {
        self::country($country);
        $records = $source($country);
        if (!is_array($records)) throw new RuntimeException('A címzettek élő forrása nem érhető el.');
        $normalized = [];
        foreach ($records as $row) {
            $email = strtolower(trim($row['email'] ?? ''));
            if (!filter_var($email, FILTER_VALIDATE_EMAIL)) continue;
            $verified = ($row['verified'] ?? false) === true;
            $active = ($row['active'] ?? false) === true;
            $consent = in_array($row['marketing_opt_in'] ?? null, [true, 1, '1'], true);
            // Conflicting records for the same address use the most restrictive consent.
            if (isset($normalized[$email])) {
                $verified = $verified && $normalized[$email][0];
                $active = $active && $normalized[$email][1];
                $consent = $consent && $normalized[$email][2];
            }
            $normalized[$email] = [$verified, $active, $consent];
        }
        $this->db->beginTransaction();
        try {
            $this->query('DELETE FROM nexus_recipients WHERE country_code=?', [$country]);
            foreach ($normalized as $email => [$verified, $active, $consent]) {
                $this->query('INSERT INTO nexus_recipients(country_code,email,verified,active,marketing_opt_in,refreshed_at) VALUES(?,?,?,?,?,?)',
                    [$country, $email, (int)$verified, (int)$active, (int)$consent, time()]);
            }
            $this->db->commit();
        } catch (Throwable $e) {
            $this->db->rollBack();
            throw $e;
        }
    }

    public function recipients(string $country, string $purpose): array
    {
        self::country($country);
        if (!in_array($purpose, ['operational', 'marketing'], true)) throw new InvalidArgumentException('Ismeretlen levélcél.');
        $marketing = $purpose === 'marketing' ? ' AND r.marketing_opt_in=1 AND NOT EXISTS(SELECT 1 FROM nexus_suppressions s WHERE s.country_code=r.country_code AND s.email=r.email)' : '';
        return $this->query("SELECT r.email FROM nexus_recipients r WHERE r.country_code=? AND r.verified=1 AND r.active=1 AND r.refreshed_at>=?$marketing ORDER BY r.email",
            [$country, time() - 30])->fetchAll(PDO::FETCH_COLUMN);
    }
}
