<?php
declare(strict_types=1);
function pmp_registration_text($value, int $limit): ?string {
    if (!is_string($value)) return null;
    $value = trim(strip_tags($value));
    if ($value === '' || preg_match('/[\x00-\x1f\x7f]|@|https?:\/\/|www\.|(?:\+?\d[\s().-]*){7,}/iu', $value)) return null;
    return mb_substr($value, 0, $limit, 'UTF-8');
}
/** Read the already approved, active registration store; never activate or modify an application. */
function pmp_registered_masters(string $country): array {
    if (!defined('MASTER_ONBOARDING_NO_MEDIA_BOOTSTRAP')) define('MASTER_ONBOARDING_NO_MEDIA_BOOTSTRAP', true);
    require_once __DIR__ . '/master-registration-core.php';
    require_once __DIR__ . '/advertiser-details-core.php';
    $root = workerAccountStorageDirectory();
    if (!$root) throw new RuntimeException('Registration publication store unavailable.');
    $file = $root . '/master-registration.json';
    if (!is_file($file)) return [];
    ProfileReadGuard::budget((int)filesize($file));
    $today = (new DateTimeImmutable('today', new DateTimeZone('Europe/Vienna')))->format('Y-m-d');
    return registrationWithStore(static function(array &$state) use ($country, $today): array {
        $items = [];
        foreach ($state['applications'] as $row) {
            if (!is_array($row) || ($row['country'] ?? null) !== $country
                || ($row['status'] ?? '') !== 'approved' || empty($row['approvedAt'])
                || !is_string($row['package']['startsAt'] ?? null) || !is_string($row['package']['endsAt'] ?? null)
                || $row['package']['startsAt'] > $today || $row['package']['endsAt'] < $today
                || !is_array($row['draft'] ?? null) || !is_string($row['id'] ?? null)
                || !preg_match('/^[a-f0-9]{32}$/D', $row['id'])) continue;
            foreach ($row['draft']['listings'] ?? [] as $listing) {
                if (!is_array($listing) || ($listing['country'] ?? '') !== $country) continue;
                $details = advertiserDetailsPublic($row['draft']['advertiserDetails'] ?? null, $country);
                $name = pmp_registration_text($details['publicName'] ?: ($listing['displayName'] ?? null), 120);
                if ($name === null) continue;
                $item = ['id'=>$row['id'], 'title'=>$name, 'approved'=>true, 'originCountry'=>$country,
                    'advertiserDetails'=>$details, 'approvedAt'=>$row['approvedAt']];
                foreach (['category','city','county','shortDescription'] as $key) {
                    $value = pmp_registration_text($listing[$key] ?? null, $key === 'shortDescription' ? 800 : 120);
                    if ($value !== null) $item[$key] = $value;
                }
                $items[] = $item;
                break;
            }
        }
        return [$items, false];
    });
}
