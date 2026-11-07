<?php
declare(strict_types=1);


/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
final class AdriaInvoiceNotSent extends RuntimeException {}

/** SQL only. Country/table/column mappings are private, owner-controlled configuration. */
final class AdriaInvoiceEngine
{
    public function __construct(private PDO $db, private array $maps)
    {
        $db->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
        if (!in_array($db->getAttribute(PDO::ATTR_DRIVER_NAME), ['mysql', 'pgsql'], true)) {
            throw new RuntimeException('Nem támogatott éles SQL-kapcsolat.');
        }
        foreach ($maps as $country => $map) {
            if (!is_string($country) || !preg_match('/^[a-z]{2}$/D', $country)) throw new InvalidArgumentException('Érvénytelen országkód.');
            self::validateMap($map);
        }
    }

    public static function validateMap(array $map): void
    {
        foreach (['table', 'paid_column', 'approval_column'] as $key) self::identifier($map[$key] ?? '');
        // Never point the invoice interface at worker/jobseeker tables.
        if (preg_match('/worker|seeker|munkas/i', $map['table'])) throw new InvalidArgumentException('Munkakeresői adat nem számlázható.');
        if (isset($map['country_column'])) self::identifier($map['country_column']);
        if (!is_array($map['paid_values'] ?? null) || !$map['paid_values'] || count($map['paid_values']) > 10) {
            throw new InvalidArgumentException('Tárolt fizetős jogosultság szükséges.');
        }
        foreach ($map['paid_values'] as $value) {
            if (!is_string($value) || strlen($value) > 64) throw new InvalidArgumentException('Érvénytelen csomagérték.');
        }
        foreach (['id', 'company_name', 'tax_number', 'business_registration_number', 'billing_address', 'secondary_email'] as $key) {
            self::identifier($map['fields'][$key] ?? '');
        }
        if (!isset($map['fields']['contract_end']) && !isset($map['fields']['contract_days'])) {
            throw new InvalidArgumentException('Tárolt szerződéses lejárat vagy futamidő szükséges.');
        }
        foreach ($map['fields'] as $name => $column) {
            if (!in_array($name, ['id', 'company_name', 'tax_number', 'business_registration_number', 'billing_address',
                'secondary_email', 'contract_end', 'contract_days'], true)) throw new InvalidArgumentException('Ismeretlen számlázási mező.');
            self::identifier($column);
        }
        if (isset($map['country_value']) && (!is_string($map['country_value']) || strlen($map['country_value']) > 16)) {
            throw new InvalidArgumentException('Érvénytelen tárolt országérték.');
        }
    }

    public static function identifier(string $name): string
    {
        if (!preg_match('/^[a-zA-Z_][a-zA-Z0-9_]{0,62}$/D', $name)) throw new InvalidArgumentException('Érvénytelen SQL-azonosító.');
        return $name;
    }
    public function quote(string $name): string
    {
        self::identifier($name);
        return $this->db->getAttribute(PDO::ATTR_DRIVER_NAME) === 'mysql' ? '`'.$name.'`' : '"'.$name.'"';
    }
    private function map(string $country): array
    {
        if (!isset($this->maps[$country])) throw new InvalidArgumentException('Ehhez az országhoz még nincs igazolt fizetős mester SQL-forrás.');
        return $this->maps[$country];
    }
    private function select(string $country, ?string $id = null, bool $lock = false): array
    {
        $m = $this->map($country);
        $columns = [];
        foreach ($m['fields'] as $key => $column) $columns[] = $this->quote($column).' AS '.$this->quote($key);
        foreach (['approved_at', 'invoice_status'] as $column) $columns[] = $this->quote($column);
        $columns[] = $this->quote($m['approval_column']).' AS approval_flag';
        $args = [];
        $slots = [];
        foreach ($m['paid_values'] as $i => $value) { $slots[] = ':paid'.$i; $args['paid'.$i] = $value; }
        $where = $this->quote($m['paid_column']).' IN ('.implode(',', $slots).')';
        if (isset($m['country_column'])) {
            $where .= ' AND '.$this->quote($m['country_column']).' = :country';
            $args['country'] = $m['country_value'] ?? $country;
        }
        if ($id !== null) { $where .= ' AND '.$this->quote($m['fields']['id']).' = :id'; $args['id'] = $id; }
        $sql = 'SELECT '.implode(',', $columns).' FROM '.$this->quote($m['table']).' WHERE '.$where;
        if ($id === null) $sql .= ' ORDER BY '.$this->quote($m['fields']['id']).' LIMIT 500';
        if ($lock) $sql .= ' FOR UPDATE';
        $s = $this->db->prepare($sql); $s->execute($args);
        $rows = $s->fetchAll(PDO::FETCH_ASSOC);
        if ($id !== null && count($rows) !== 1) throw new InvalidArgumentException('A fizetős mester-adatlap nem található ebben az országban.');
        return $rows;
    }
    private static function date($value): ?DateTimeImmutable
    {
        if (!is_string($value) || trim($value) === '') return null;
        try {
            $date = new DateTimeImmutable($value, new DateTimeZone('UTC'));
            if ((int)$date->format('Y') < 2000 || (DateTimeImmutable::getLastErrors()['warning_count'] ?? 0) > 0) return null;
            return $date;
        } catch (Throwable) { return null; }
    }
    private static function contract(array $row): array
    {
        $approved = self::date($row['approved_at'] ?? null);
        $end = self::date($row['contract_end'] ?? null);
        if (!$end && $approved && preg_match('/^[1-9][0-9]{0,3}$/D', (string)($row['contract_days'] ?? ''))) {
            $end = $approved->modify('+'.(int)$row['contract_days'].' days');
        }
        return [$approved, $end];
    }
    private static function issues(array $row): array
    {
        $issues = [];
        if (!in_array($row['approval_flag'] ?? null, [true, 1, '1', 't'], true)) $issues[] = 'Az adatlap nincs jóváhagyva.';
        [$approved, $end] = self::contract($row);
        if (!$approved) $issues[] = 'Hiányzik a hiteles jóváhagyási időpont.';
        if (!$end || ($approved && $end <= $approved)) $issues[] = 'Hiányzó vagy hibás szerződéses lejárat.';
        foreach (['company_name', 'tax_number', 'business_registration_number', 'billing_address'] as $key) {
            $controls = $key === 'billing_address' ? '/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/' : '/[\x00-\x1f\x7f]/';
            if (!is_string($row[$key] ?? null) || trim($row[$key]) === '' || strlen($row[$key]) > 2000
                || preg_match($controls, $row[$key])) $issues[] = 'Hiányzó vagy hibás cégadat: '.$key.'.';
        }
        if (!is_string($row['secondary_email'] ?? null) || !filter_var($row['secondary_email'], FILTER_VALIDATE_EMAIL)
            || strlen($row['secondary_email']) > 254 || preg_match('/[\r\n]/', $row['secondary_email'])) {
            $issues[] = 'Hiányzó vagy hibás mellék e-mail-cím.';
        }
        if (!in_array($row['invoice_status'] ?? '', ['red', 'green'], true)) $issues[] = 'Érvénytelen számlázási állapot.';
        return $issues;
    }
    public function profiles(string $country): array
    {
        $out = [];
        foreach ($this->select($country) as $row) {
            [$approved, $end] = self::contract($row);
            $key = self::requestKey($country, $row);
            $s = $this->db->prepare('SELECT state FROM adria_invoice_dispatches WHERE request_key = :key');
            $s->execute(['key' => $key]); $dispatch = $s->fetchColumn();
            $issues = self::issues($row);
            if (in_array($dispatch, ['sending', 'uncertain', 'accepted'], true) && $row['invoice_status'] !== 'green') {
                $issues[] = 'A küldés folyamatban van, vagy a korábbi kézbesítési/mentési eredményt ellenőrizni kell; nem küldjük újra.';
            }
            $out[] = ['id' => (string)$row['id'], 'country' => $country, 'company_name' => (string)$row['company_name'],
                'approved_at' => $approved?->format(DATE_ATOM), 'expires_at' => $end?->format(DATE_ATOM),
                'invoice_status' => $row['invoice_status'], 'can_send' => !$issues && $row['invoice_status'] === 'red', 'issues' => $issues];
        }
        return $out;
    }
    private static function requestKey(string $country, array $row): string
    {
        return hash('sha256', json_encode([$country, (string)$row['id'], $row['approved_at'], self::contract($row)[1]?->format(DATE_ATOM)], JSON_THROW_ON_ERROR));
    }
    private static function message(string $country, array $row): array
    {
        if (!function_exists('mb_strtoupper')) throw new RuntimeException('A nagybetűs Unicode-fejléc támogatása nem érhető el.');
        [$approved, $end] = self::contract($row);
        $company = mb_strtoupper($row['company_name'], 'UTF-8');
        $code = strtoupper($country);
        $body = "ADRIA GROUP — HIVATALOS REKLÁM SZÁMLA ADATOK\nORSZÁG: $code\n"
            ."REKLÁM KEZDETE: ".$approved->format(DATE_ATOM)."\nREKLÁM VÉGE: ".$end->format(DATE_ATOM)
            ."\nCÉG HIVATALOS ADATAI\nCÉGNÉV: ".$row['company_name']."\nHELYI ADÓSZÁM: ".$row['tax_number']
            ."\nCÉGJEGYZÉKSZÁM: ".$row['business_registration_number']."\nSZÁMLÁZÁSI CÍM: ".$row['billing_address']
            ."\n\nEZ SZÁMLÁZÁSI ADATÁTADÁS, NEM KIÁLLÍTOTT SZÁMLA.";
        return ['to' => 'szamla@szakmester.hu', 'cc' => $row['secondary_email'],
            'subject' => "ADRIA GROUP BILLING - HIVATALOS REKLÁM SZÁMLA ADATOK - $code - $company", 'body' => $body];
    }
    /** Reservation commits BEFORE SMTP. Ambiguous SMTP/SQL outcomes never auto-retry. */
    public function issue(string $country, string $id, callable $sender): array
    {
        if ($id === '' || strlen($id) > 100 || preg_match('/[\x00-\x1f]/', $id)) throw new InvalidArgumentException('Érvénytelen adatlapazonosító.');
        $key = '';
        try {
            $this->db->beginTransaction();
            $row = $this->select($country, $id, true)[0];
            if ($row['invoice_status'] === 'green') { $this->db->commit(); return ['invoice_status' => 'green', 'already_sent' => true]; }
            $issues = self::issues($row);
            if ($issues) throw new InvalidArgumentException(implode(' ', $issues));
            $message = self::message($country, $row);
            $key = self::requestKey($country, $row);
            $s = $this->db->prepare('SELECT state FROM adria_invoice_dispatches WHERE request_key = :key FOR UPDATE');
            $s->execute(['key' => $key]); $state = $s->fetchColumn();
            if ($state && $state !== 'failed') throw new InvalidArgumentException('A korábbi küldés nem ismételhető. Ellenőrizze az SMTP-átvételt és a mentést.');
            if ($state) {
                $s = $this->db->prepare("UPDATE adria_invoice_dispatches SET state = 'sending', updated_at = CURRENT_TIMESTAMP WHERE request_key = :key");
                $s->execute(['key' => $key]);
            } else {
                $s = $this->db->prepare("INSERT INTO adria_invoice_dispatches (request_key, country_code, profile_id, state) VALUES (:key, :country, :id, 'sending')");
                $s->execute(['key' => $key, 'country' => $country, 'id' => $id]);
            }
            $this->db->commit();
        } catch (Throwable $e) {
            if ($this->db->inTransaction()) $this->db->rollBack();
            throw $e;
        }
        try { $sender($message); }
        catch (Throwable $e) {
            $s = $this->db->prepare('UPDATE adria_invoice_dispatches SET state = :state, updated_at = CURRENT_TIMESTAMP WHERE request_key = :key');
            $s->execute(['state' => $e instanceof AdriaInvoiceNotSent ? 'failed' : 'uncertain', 'key' => $key]);
            throw new RuntimeException($e instanceof AdriaInvoiceNotSent
                ? 'A levél nem indult el; a jelzés piros maradt. Javítsa a levelezési beállításokat.'
                : 'A küldés eredménye bizonytalan; a jelzés piros maradt. Ellenőrzés nélkül nem küldjük újra.');
        }
        try {
            $this->db->beginTransaction();
            $fresh = $this->select($country, $id, true)[0];
            // Do not mark a changed approval/contract green using an older e-mail.
            if (!hash_equals($key, self::requestKey($country, $fresh))) throw new RuntimeException('Az adatlap szerződése időközben megváltozott.');
            $m = $this->map($country);
            $sql = 'UPDATE '.$this->quote($m['table'])." SET invoice_status = 'green' WHERE ".$this->quote($m['fields']['id']).' = :id';
            $args = ['id' => $id];
            if (isset($m['country_column'])) { $sql .= ' AND '.$this->quote($m['country_column']).' = :country'; $args['country'] = $m['country_value'] ?? $country; }
            $s = $this->db->prepare($sql); $s->execute($args);
            $s = $this->db->prepare("UPDATE adria_invoice_dispatches SET state = 'accepted', updated_at = CURRENT_TIMESTAMP WHERE request_key = :key");
            $s->execute(['key' => $key]);
            $this->db->commit();
        } catch (Throwable $e) {
            if ($this->db->inTransaction()) $this->db->rollBack();
            // The committed 'sending' reservation blocks duplicates even if this UPDATE fails.
            try {
                $s = $this->db->prepare("UPDATE adria_invoice_dispatches SET state = 'accepted', updated_at = CURRENT_TIMESTAMP WHERE request_key = :key");
                $s->execute(['key' => $key]);
            } catch (Throwable) {}
            throw new RuntimeException('Az SMTP átvette a levelet, de a zöld állapot mentését ellenőrizni kell. Ne küldje újra.');
        }
        return ['invoice_status' => 'green', 'already_sent' => false, 'message' => 'A Loopia SMTP átvette a számlázási adatokat. Ez nem számlakiállítási igazolás.'];
    }
}
