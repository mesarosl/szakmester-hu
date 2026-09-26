<?php
/** A mesterhirdetés kézi Maximalista-ellenőrzésének közös, szerveroldali kapuja. */

function masterAdsEligible(array $ad): bool
{
    $email = $ad['ownerEmail'] ?? null;
    $until = $ad['maximalistaVerifiedUntil'] ?? null;
    if (!is_string($email) || !filter_var($email, FILTER_VALIDATE_EMAIL)
        || !is_string($until) || !preg_match('/^\d{4}-\d{2}-\d{2}$/D', $until)
        || $until < gmdate('Y-m-d')) return false;
    [$year, $month, $day] = array_map('intval', explode('-', $until));
    if (!checkdate($month, $day, $year)) return false;

    $files = [
        __DIR__ . '/../data/masters.json',
        __DIR__ . '/../admin-data/approved-masters.json',
    ];
    foreach ($files as $file) {
        if (!is_file($file)) continue;
        $raw = @file_get_contents($file);
        $masters = is_string($raw) ? json_decode($raw, true) : null;
        if (!is_array($masters) || !array_is_list($masters)) return false;
        foreach ($masters as $master) {
            if (!is_array($master) || !is_string($master['email'] ?? null)
                || strcasecmp($master['email'], $email) !== 0) continue;
            if (isset($master['isApproved']) && $master['isApproved'] !== true) continue;
            // A lejárt csomagadat akkor is kizár, ha a kézi igazolás későbbi.
            $packageEnd = $master['packageEnd'] ?? null;
            if (is_string($packageEnd) && $packageEnd !== '' && substr($packageEnd, 0, 10) < gmdate('Y-m-d')) continue;
            return true;
        }
    }
    return false;
}