<?php
/** A mesterfiók admin által tárolt csomagadatának közös, szerveroldali ellenőrzése. */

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

function masterAdsEligible(array $ad, ?array $masters = null, ?array $packages = null): bool
{
    $email = $ad['ownerEmail'] ?? null;
    if (!is_string($email) || !filter_var($email, FILTER_VALIDATE_EMAIL)) return false;
    if (!masterAdsAccountExists($email, $masters)) return false;
    $today = gmdate('Y-m-d');
    foreach ($packages ?? masterAdsReadList(__DIR__ . '/../admin-data/master-packages.json') as $package) {
        if (!is_array($package) || !is_string($package['email'] ?? null)
            || strcasecmp($package['email'], $email) !== 0) continue;
        return ($package['tier'] ?? null) === 'maximalista'
            && masterAdsDate($package['startsAt'] ?? null)
            && masterAdsDate($package['endsAt'] ?? null)
            && $package['startsAt'] <= $today && $package['endsAt'] >= $today;
    }
    return false;
}