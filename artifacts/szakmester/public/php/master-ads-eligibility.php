<?php
/** A mesterfiók admin által tárolt csomagadatának közös, szerveroldali ellenőrzése. */


/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
function masterAdsDate($value): bool
{
    if (!is_string($value) || !preg_match('/^\d{4}-\d{2}-\d{2}$/D', $value)) return false;
    [$year, $month, $day] = array_map('intval', explode('-', $value));
    return checkdate($month, $day, $year);
}

function masterAdsReadList(string $file): array
{
    if (!is_file($file)) return [];
    $raw = @file_get_contents($file);
    $items = is_string($raw) ? json_decode($raw, true) : null;
    if (!is_array($items) || ($items !== [] && array_keys($items) !== range(0, count($items) - 1))) {
        throw new RuntimeException('A mesterfiók adatai nem olvashatók.');
    }
    return $items;
}

function masterAdsAccountExists(string $email, ?array $masters = null): bool
{
    // A nyilvános mesterlista csak jóváhagyott profilokat tartalmaz. Hiányzó export esetén nincs jogosultság.
    foreach ($masters ?? masterAdsReadList(__DIR__ . '/../data/masters.json') as $master) {
        if (!is_array($master) || !is_string($master['email'] ?? null)
            || strcasecmp($master['email'], $email) !== 0) continue;
        if (($master['isApproved'] ?? true) !== true) return false;
        return true;
    }
    return false;
}

function masterAdsTier(string $email, ?array $packages = null): string
{
    if ($packages === null) {
        require_once __DIR__.'/master-registration-core.php';
        $registration = registrationPackageForEmail($email);
        if ($registration['managed']) return in_array($registration['package']['tier'] ?? '', ['profi','maximalista'],true)
            && !in_array($registration['package']['active'] ?? true,[false,0,'0','false','inactive','no'],true)
            ? $registration['package']['tier'] : 'none';
    }
    $today = gmdate('Y-m-d');
    $matches = [];
    foreach ($packages ?? masterAdsReadList(__DIR__ . '/../admin-data/master-packages.json') as $package) {
        if (!is_array($package) || !is_string($package['email'] ?? null)
            || strcasecmp($package['email'], $email) !== 0) continue;
        $matches[] = $package;
    }
    if (count($matches) !== 1) return 'none';
    $package = $matches[0];
    return in_array($package['tier'] ?? null, ['profi', 'maximalista'], true)
            && !in_array($package['active'] ?? true,[false,0,'0','false','inactive','no'],true)
            && masterAdsDate($package['startsAt'] ?? null)
            && masterAdsDate($package['endsAt'] ?? null)
            && $package['startsAt'] <= $today && $package['endsAt'] >= $today
        ? $package['tier'] : 'none';
}

function masterAdsLimit(string $email, ?array $packages = null): int
{
    return ['none' => 0, 'profi' => 3, 'maximalista' => 15][masterAdsTier($email, $packages)];
}

/** Pending moderation reserves a slot too. Expired/rejected records do not. */
function masterAdsReservations(array $items, string $email, int $excludeId = 0): array
{
    $ids = [];
    foreach ($items as $item) {
        if (strcasecmp((string)($item['ownerEmail'] ?? ''), $email) !== 0
            || ($item['id'] ?? 0) === $excludeId
            || !in_array($item['status'] ?? '', ['pending', 'approved'], true)
            || (isset($item['expiresAt']) && $item['expiresAt'] !== '' && $item['expiresAt'] < gmdate('Y-m-d'))) continue;
        $ids[] = $item['id'];
    }
    sort($ids, SORT_NUMERIC);
    if (count($ids) !== count(array_unique($ids))) throw new RuntimeException('A hirdetésazonosítók nem egyediek.');
    return $ids;
}

/** Must be called under the same lock as the ad write and package writes. */
function masterAdsAssertQuota(array $items, string $email, int $excludeId = 0): void
{
    $limit = masterAdsLimit($email);
    if ($limit === 0) throw new RuntimeException('AKCIÓ: FRISSÍTSEN PROFI VAGY MAXIMALISTA CSOMAGRA A HIRDETÉSHEZ!');
    if (count(masterAdsReservations($items, $email, $excludeId)) >= $limit) {
        throw new RuntimeException('A csomag hirdetési kerete betelt. A moderálásra váró és nyilvános hirdetések együtt számítanak.');
    }
}

function masterAdsEligible(array $ad, ?array $masters = null, ?array $packages = null): bool
{
    $email = $ad['ownerEmail'] ?? null;
    return is_string($email) && filter_var($email, FILTER_VALIDATE_EMAIL)
        && masterAdsAccountExists($email, $masters) && masterAdsLimit($email, $packages) > 0;
}