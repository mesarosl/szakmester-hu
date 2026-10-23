<?php
declare(strict_types=1);
if (PHP_SAPI !== 'cli' && realpath((string)($_SERVER['SCRIPT_FILENAME'] ?? '')) === __FILE__) {
    http_response_code(404);
    exit;
}
require_once __DIR__ . '/worker-account-core.php';

/** Fixed Austrian scope. A query, session from DE, or forwarded host cannot select another store. */
function atEmploymentHost(): string
{
    $host = strtolower((string)($_SERVER['HTTP_HOST'] ?? ''));
    if (!in_array($host, ['fachmeister.eu', 'www.fachmeister.eu'], true)) {
        throw new DomainException('Dieser Dienst gehört zu Fachmeister Österreich.');
    }
    // "country" is a jobseeker's desired work-country filter, not a storage selector.
    if (isset($_GET['market']) && (!is_string($_GET['market']) || strtolower($_GET['market']) !== 'at')) {
        throw new DomainException('Dieser Dienst ist ausschließlich für Österreich bestimmt.');
    }
    return $host;
}

function atEmploymentCounties(): array
{
    return ['Burgenland', 'Kärnten', 'Niederösterreich', 'Oberösterreich', 'Salzburg',
        'Steiermark', 'Tirol', 'Vorarlberg', 'Wien'];
}

function atEmploymentCounty(string $value): string
{
    return trim($value);
}

function atEmploymentSameOrigin(): bool
{
    $host = atEmploymentHost();
    $origin = parse_url((string)($_SERVER['HTTP_ORIGIN'] ?? ''));
    $site = strtolower((string)($_SERVER['HTTP_SEC_FETCH_SITE'] ?? ''));
    return workerAccountIsHttps() && is_array($origin)
        && ($origin['scheme'] ?? '') === 'https'
        && strtolower((string)($origin['host'] ?? '')) === $host
        && (!isset($origin['port']) || (int)$origin['port'] === 443)
        && !array_intersect(['user', 'pass', 'path', 'query', 'fragment'], array_keys($origin))
        && ($site === '' || $site === 'same-origin');
}

/** Apply the same raw-record country check as the existing e-mail account service, before projection. */
function atEmploymentAccountMatches(array $row, string $id, int $version): bool
{
    return is_string($row['id'] ?? null) && hash_equals($row['id'], $id)
        && ($row['sessionVersion'] ?? null) === $version
        && ($row['verified'] ?? false) === true
        && ($row['country'] ?? null) === 'at'
        && ($row['originDomain'] ?? null) === 'fachmeister.eu'
        && in_array(workerAccountRole($row), ['master', 'megrendelo'], true);
}

function atEmploymentCurrentAccount(): ?array
{
    atEmploymentHost();
    $id = $_SESSION['worker_account_id'] ?? null;
    $version = $_SESSION['worker_session_version'] ?? null;
    if (!is_string($id) || !is_int($version)) return null;
    $result = workerAccountWithStore(static function (array &$state) use ($id, $version): array {
        foreach ($state['accounts'] as $row) {
            if (is_array($row) && atEmploymentAccountMatches($row, $id, $version)) {
                return [workerAccountPublicIdentity($row), false];
            }
        }
        return [null, false];
    });
    if (!is_array($result)) throw new RuntimeException('Der Kontodienst ist derzeit nicht erreichbar.');
    return is_array($result[0] ?? null) ? $result[0] : null;
}

function atEmploymentStore(callable $callback, bool $write = false): mixed
{
    atEmploymentHost();
    $root = workerAccountStorageDirectory();
    if (!$root) throw new RuntimeException('Der geschützte Speicher ist nicht erreichbar.');
    // Never use HU's employment-data or the DE/country profile publication files.
    $dir = workerAccountResolvePrivateDirectory(dirname($root) . '/employment-at-data');
    if (!$dir) throw new RuntimeException('Der geschützte Speicher ist nicht verfügbar.');
    $file = $dir . '/offers.json';
    $lockFile = $dir . '/.offers.lock';
    if (is_link($file) || is_link($lockFile)) throw new RuntimeException('Unsicherer Speicherpfad.');
    $lock = fopen($lockFile, 'c');
    if (!$lock) throw new RuntimeException('Der Speicher ist derzeit nicht erreichbar.');
    try {
        if (!flock($lock, $write ? LOCK_EX : LOCK_SH)) throw new RuntimeException('Der Speicher ist belegt.');
        $state = ['version' => 1, 'country' => 'AT', 'offers' => []];
        if (is_file($file)) {
            if (filesize($file) > 5000000) throw new RuntimeException('Der Speicher ist zu groß.');
            $state = json_decode((string)file_get_contents($file), true, 64, JSON_THROW_ON_ERROR);
            if (!is_array($state) || ($state['version'] ?? null) !== 1
                || ($state['country'] ?? null) !== 'AT' || !is_array($state['offers'] ?? null)) {
                throw new RuntimeException('Der Speicher ist ungültig; vorhandene Daten werden nicht überschrieben.');
            }
        }
        $result = $callback($state);
        if ($write) {
            if (($state['country'] ?? null) !== 'AT' || ($state['version'] ?? null) !== 1 || !is_array($state['offers'] ?? null)) {
                throw new RuntimeException('Ungültiger Speicherzustand.');
            }
            $json = json_encode($state, JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR);
            if (strlen($json) > 4900000) throw new RuntimeException('Der Speicher ist voll.');
            $tmp = $dir . '/.offers-' . bin2hex(random_bytes(12)) . '.tmp';
            try {
                if (file_put_contents($tmp, $json) !== strlen($json) || !chmod($tmp, 0600) || !rename($tmp, $file)) {
                    throw new RuntimeException('Die Angaben konnten nicht gespeichert werden.');
                }
            } finally {
                if (is_file($tmp)) unlink($tmp);
            }
        }
        return $result;
    } finally {
        flock($lock, LOCK_UN);
        fclose($lock);
    }
}
