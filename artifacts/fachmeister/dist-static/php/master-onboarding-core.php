<?php
declare(strict_types=1);

require_once __DIR__ . '/worker-account-core.php';
require_once __DIR__ . '/advertiser-details-core.php';
if(!defined('MASTER_ONBOARDING_NO_MEDIA_BOOTSTRAP'))
    require_once __DIR__ . '/image-upload-context.php';

const MASTER_ONBOARDING_COUNTRIES = ['HU', 'AT', 'DE', 'SI', 'HR', 'RS', 'BA', 'ME', 'MK', 'NL', 'RO', 'PL', 'IT'];

/** Drafts are private preparation, never approved profiles or package entitlements. */
function masterOnboardingValidateDraft(mixed $input): array
{
    if (!is_array($input) || ($input['version'] ?? null) !== 1) {
        throw new InvalidArgumentException('Die Daten des Formulars sind fehlerhaft.');
    }
    $plan = $input['plan'] ?? '';
    if (!in_array($plan, ['', 'minimalista', 'profi', 'maximalista'], true)) {
        throw new InvalidArgumentException('Ismeretlen csomag.');
    }
    $clean = ['version' => 1, 'plan' => $plan];
    if (array_key_exists('advertiserDetails',$input)) {
        $clean['advertiserDetails']=advertiserDetailsValidate($input['advertiserDetails']);
    }
    $sanitize = static function (mixed $value, int $depth = 0) use (&$sanitize): mixed {
        if ($depth > 8) throw new InvalidArgumentException('Die Struktur des Formulars ist zu komplex.');
        if (is_array($value)) {
            if (count($value) > 300) throw new InvalidArgumentException('Zu viele Daten.');
            $result = [];
            foreach ($value as $key => $entry) {
                if (is_string($key) && preg_match('/password|token|csrf|secret|owner|approved|entitlement/i', $key)) {
                    throw new InvalidArgumentException('Geheime oder Berechtigungsdaten dürfen nicht im Formular gespeichert werden.');
                }
                $result[$key] = $sanitize($entry, $depth + 1);
            }
            return $result;
        }
        if (is_string($value)) {
            if (mb_strlen($value) > 3000) throw new InvalidArgumentException('Ein Text darf höchstens 3000 Zeichen umfassen.');
            return trim($value);
        }
        if (is_bool($value) || is_int($value) || $value === null) return $value;
        throw new InvalidArgumentException('Fehlerhafter Feldwert.');
    };
    foreach (['business', 'listings', 'video', 'terms'] as $key) {
        $clean[$key] = $sanitize($input[$key] ?? []);
    }
    if (!is_array($clean['business']) || !is_array($clean['video']) || !is_array($clean['listings'])) {
        throw new InvalidArgumentException('Die Formularfelder sind fehlerhaft.');
    }
    foreach (['mediaConsent', 'commentConsent'] as $consent) {
        if (isset($clean['video'][$consent]) && !is_bool($clean['video'][$consent])) {
            throw new InvalidArgumentException('Der Wert des Kontrollkästchens für die Videoerlaubnis ist fehlerhaft.');
        }
    }
    if (isset($clean['video']['musicStyle']) && !in_array($clean['video']['musicStyle'],
        ['modern_pop','acoustic','jazz','soul','dynamic','afro','traditional'], true)) {
        throw new InvalidArgumentException('Unbekannter Musikstil.');
    }
    $listings = $clean['listings'];
    $limit = $plan === 'maximalista' ? 13 : ($plan === 'profi' ? 4 : 1);
    if (count($listings) > $limit) throw new InvalidArgumentException('Das Länderlimit des Pakets wurde überschritten.');
    $countries = [];
    foreach ($listings as $listing) {
        if (!is_array($listing) || !in_array($listing['country'] ?? null, MASTER_ONBOARDING_COUNTRIES, true)) {
            throw new InvalidArgumentException('Unbekanntes Anzeigenland.');
        }
        $country = $listing['country'];
        if (in_array($country, $countries, true) || ($plan === 'minimalista' && $country !== 'HU')) {
            throw new InvalidArgumentException('Wiederholtes oder nicht erlaubtes Land.');
        }
        $countries[] = $country;
        $categories = $listing['categorySlugs'] ?? [];
        if (!is_array($categories) || count($categories) > ($plan === 'maximalista' ? 12 : ($plan === 'profi' ? 6 : 3))) {
            throw new InvalidArgumentException('Das Kategorienlimit wurde überschritten.');
        }
        foreach ($categories as $slug) {
            if (!is_string($slug) || preg_match('/^[a-z0-9][a-z0-9-]*$/D', $slug) !== 1) {
                throw new InvalidArgumentException('Fehlerhafte Berufswahl.');
            }
        }
        foreach (['shortDescription', 'shortIntroduction', 'shortBio'] as $field) {
            if (isset($listing[$field]) && (!is_string($listing[$field]) || mb_strlen($listing[$field]) > 500)) {
                throw new InvalidArgumentException('Die kurze Vorstellung darf höchstens 500 Zeichen umfassen.');
            }
        }
    }
    if ($plan === 'profi' && count(array_diff($countries, ['HU'])) > 3) {
        throw new InvalidArgumentException('Im Profi-Paket können höchstens drei weitere Länder gewählt werden.');
    }
    if (strlen(json_encode($clean, JSON_THROW_ON_ERROR)) > 120000) {
        throw new InvalidArgumentException('Das Formular ist zu groß.');
    }
    return $clean;
}

function masterOnboardingDirectory(string $ownerId): string
{
    if (preg_match('/^[a-f0-9]{32}$/D', $ownerId) !== 1) throw new RuntimeException('Fehlerhafte Konto-ID.');
    $root = workerAccountStorageDirectory();
    if ($root === null) throw new RuntimeException('Der private Speicherplatz ist nicht verfügbar.');
    $path = $root . '/master-onboarding-' . $ownerId;
    if (is_link($path) || (!is_dir($path) && !mkdir($path, 0700))) {
        throw new RuntimeException('Der private Formularspeicherplatz ist nicht verfügbar.');
    }
    chmod($path, 0700);
    return $path;
}

/** Serialize owner changes, including media membership, across browser sessions. */
function masterOnboardingWithDraft(string $ownerId, callable $callback): mixed
{
    $directory = masterOnboardingDirectory($ownerId);
    $lock = fopen($directory . '/draft.lock', 'c');
    if (!$lock || !flock($lock, LOCK_EX)) throw new RuntimeException('Das Sperren des Formulars ist fehlgeschlagen.');
    try {
        chmod($directory . '/draft.lock', 0600);
        $path = $directory . '/draft.json';
        $state = ['draft' => null, 'media' => []];
        if (is_file($path)) {
            $raw = file_get_contents($path);
            $loaded = is_string($raw) ? json_decode($raw, true) : null;
            if (!is_array($loaded) || !is_array($loaded['media'] ?? null)) {
                throw new RuntimeException('Das gespeicherte Formular ist nicht lesbar. Wir haben es nicht überschrieben.');
            }
            $state = $loaded;
        }
        [$result, $changed] = $callback($state, $directory);
        if ($changed) {
            imageUploadNameMasterMedia($state, $directory);
            $json = json_encode($state, JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR);
            $temporary = $directory . '/.draft-' . bin2hex(random_bytes(8));
            if (file_put_contents($temporary, $json, LOCK_EX) !== strlen($json)) {
                @unlink($temporary);
                throw new RuntimeException('Das Speichern ist fehlgeschlagen.');
            }
            chmod($temporary, 0600);
            if (!rename($temporary, $path)) {
                @unlink($temporary);
                throw new RuntimeException('Das Speichern ist fehlgeschlagen.');
            }
        }
        return $result;
    } finally {
        flock($lock, LOCK_UN);
        fclose($lock);
    }
}