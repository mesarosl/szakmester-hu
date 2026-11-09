<?php
declare(strict_types=1);


/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
require_once __DIR__ . '/worker-account-core.php';
require_once __DIR__ . '/advertiser-details-core.php';
require_once __DIR__ . '/hu-ad-profile-core.php';
require_once __DIR__ . '/master-form-policy.php';
require_once __DIR__ . '/master-business-record.php';
require_once __DIR__ . '/master-public-profile-fields.php';
if(!defined('MASTER_ONBOARDING_NO_MEDIA_BOOTSTRAP'))
    require_once __DIR__ . '/image-upload-context.php';

const MASTER_ONBOARDING_COUNTRIES = ['HU', 'AT', 'DE', 'SI', 'HR', 'RS', 'BA', 'ME', 'MK', 'NL', 'RO', 'PL', 'IT'];

/** Drafts are private preparation, never approved profiles or package entitlements. */
function masterOnboardingValidateDraft(mixed $input): array
{
    if (!is_array($input) || ($input['version'] ?? null) !== 1) {
        throw new InvalidArgumentException('Az űrlap adatai hibásak.');
    }
    $plan = $input['plan'] ?? '';
    if (!in_array($plan, ['', 'minimalista', 'profi', 'maximalista'], true)) {
        throw new InvalidArgumentException('Ismeretlen csomag.');
    }
    $clean = ['version' => 1, 'plan' => $plan];
    if (($input['formVersion']??null)===2) $clean['formVersion']=2;
    if (array_key_exists('advertiserDetails',$input)) {
        $clean['advertiserDetails']=advertiserDetailsValidate($input['advertiserDetails']);
    }
    $sanitize = static function (mixed $value, int $depth = 0) use (&$sanitize): mixed {
        if ($depth > 8) throw new InvalidArgumentException('Az űrlap szerkezete túl összetett.');
        if (is_array($value)) {
            if (count($value) > 300) throw new InvalidArgumentException('Túl sok adat.');
            $result = [];
            foreach ($value as $key => $entry) {
                if (is_string($key) && preg_match('/password|token|csrf|secret|owner|approved|entitlement/i', $key)) {
                    throw new InvalidArgumentException('Titkos vagy jogosultsági adat nem menthető az űrlapba.');
                }
                $result[$key] = $sanitize($entry, $depth + 1);
            }
            return $result;
        }
        if (is_string($value)) {
            if (mb_strlen($value) > 3000) throw new InvalidArgumentException('Egy szöveg legfeljebb 3000 karakter lehet.');
            return trim($value);
        }
        if (is_bool($value) || is_int($value) || $value === null) return $value;
        throw new InvalidArgumentException('Hibás mezőérték.');
    };
    foreach (['business', 'listings', 'video', 'terms'] as $key) {
        $clean[$key] = $sanitize($input[$key] ?? []);
    }
    if (!is_array($clean['business']) || !is_array($clean['video']) || !is_array($clean['listings'])) {
        throw new InvalidArgumentException('Az űrlap mezői hibásak.');
    }
    foreach (['mediaConsent', 'commentConsent'] as $consent) {
        if (isset($clean['video'][$consent]) && !is_bool($clean['video'][$consent])) {
            throw new InvalidArgumentException('A videóengedély jelölőnégyzet értéke hibás.');
        }
    }
    if (isset($clean['video']['musicStyle']) && !in_array($clean['video']['musicStyle'],
        ['modern_pop','acoustic','jazz','soul','dynamic','afro','traditional'], true)) {
        throw new InvalidArgumentException('Ismeretlen zenei stílus.');
    }
    foreach ($clean['listings'] as &$publicListing) {
        if (!is_array($publicListing)) throw new InvalidArgumentException('Hibás hirdetési adatlap.');
        masterPublicProfileNormalize($publicListing);
    }
    unset($publicListing);
    $listings = $clean['listings'];
    $limit = $plan === 'maximalista' ? 13 : ($plan === 'profi' ? 4 : 1);
    if (count($listings) > $limit) throw new InvalidArgumentException('A csomag országkerete túllépve.');
    $countries = [];
    foreach ($listings as $listing) {
        if(is_array($listing))huAdValidateGoogleListing($listing);
        if (!is_array($listing) || !in_array($listing['country'] ?? null, MASTER_ONBOARDING_COUNTRIES, true)) {
            throw new InvalidArgumentException('Ismeretlen hirdetési ország.');
        }
        $country = $listing['country'];
        if (in_array($country, $countries, true) || ($plan === 'minimalista' && $country !== 'HU')) {
            throw new InvalidArgumentException('Ismétlődő vagy nem engedélyezett ország.');
        }
        $countries[] = $country;
        $categories = $listing['categorySlugs'] ?? [];
        if (!is_array($categories) || count($categories) > ($plan === 'maximalista' ? 12 : ($plan === 'profi' ? 6 : 3))) {
            throw new InvalidArgumentException('A kategóriakeret túllépve.');
        }
        foreach ($categories as $slug) {
            if (!is_string($slug) || preg_match('/^[a-z0-9][a-z0-9-]*$/D', $slug) !== 1) {
                throw new InvalidArgumentException('Hibás szakmaválasztás.');
            }
        }
        foreach (['shortDescription', 'shortIntroduction', 'shortBio'] as $field) {
            $bioLimit=500;
            if (isset($listing[$field]) && (!is_string($listing[$field]) || mb_strlen($listing[$field]) > $bioLimit)) {
                throw new InvalidArgumentException('A rövid bemutatkozás legfeljebb '.$bioLimit.' karakter lehet.');
            }
        }
    }
    if ($plan === 'profi' && count(array_diff($countries, ['HU'])) > 3) {
        throw new InvalidArgumentException('A Profi csomagban legfeljebb három további ország választható.');
    }
    if (strlen(json_encode($clean, JSON_THROW_ON_ERROR)) > 120000) {
        throw new InvalidArgumentException('Az űrlap túl nagy.');
    }
    masterFormValidate($clean);
    return $clean;
}

function masterOnboardingDirectory(string $ownerId): string
{
    if (preg_match('/^[a-f0-9]{32}$/D', $ownerId) !== 1) throw new RuntimeException('Hibás fiókazonosító.');
    $root = workerAccountStorageDirectory();
    if ($root === null) throw new RuntimeException('A privát tárhely nem érhető el.');
    $path = $root . '/master-onboarding-' . $ownerId;
    if (is_link($path) || (!is_dir($path) && !mkdir($path, 0700))) {
        throw new RuntimeException('A privát űrlaptárhely nem érhető el.');
    }
    chmod($path, 0700);
    return $path;
}

/** Serialize owner changes, including media membership, across browser sessions. */
function masterOnboardingWithDraft(string $ownerId, callable $callback): mixed
{
    $directory = masterOnboardingDirectory($ownerId);
    $lock = fopen($directory . '/draft.lock', 'c');
    if (!$lock || !flock($lock, LOCK_EX)) throw new RuntimeException('Az űrlap zárolása nem sikerült.');
    try {
        chmod($directory . '/draft.lock', 0600);
        $path = $directory . '/draft.json';
        $state = ['draft' => null, 'media' => []];
        if (is_file($path)) {
            $raw = file_get_contents($path);
            $loaded = is_string($raw) ? json_decode($raw, true) : null;
            if (!is_array($loaded) || !is_array($loaded['media'] ?? null)) {
                throw new RuntimeException('A mentett űrlap nem olvasható. Nem írtuk felül.');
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
                throw new RuntimeException('A mentés nem sikerült.');
            }
            chmod($temporary, 0600);
            if (!rename($temporary, $path)) {
                @unlink($temporary);
                throw new RuntimeException('A mentés nem sikerült.');
            }
        }
        return $result;
    } finally {
        flock($lock, LOCK_UN);
        fclose($lock);
    }
}