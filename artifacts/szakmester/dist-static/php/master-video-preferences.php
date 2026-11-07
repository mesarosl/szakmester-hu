<?php
/**
 * Private registration metadata only. Never renders, publishes, creates a
 * public profile, stores credentials or opens registration.
 */

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
function masterVideoSettings(): array {
    $file = __DIR__ . '/../admin-data/master-video-config.json';
    $config = is_file($file) ? json_decode((string)file_get_contents($file), true) : null;
    return is_array($config) ? $config : ['generationEnabled' => false, 'autoPublishEnabled' => false, 'scenes' => [null, null, null], 'music' => []];
}

function masterVideoNormalize($input): array {
    $empty = ['schemaVersion' => 1, 'requested' => false, 'mediaConsent' => false,
        'musicId' => null, 'platforms' => [], 'musicStyle' => 'modern_pop', 'commentConsent' => false, 'status' => 'not_requested'];
    $context = null;
    $autoload = __DIR__ . '/video/autoload.php';
    if (is_file($autoload) && isset($_SERVER['HTTP_HOST'])) {
        require_once $autoload;
        $context = \Szakmester\Video\DomainContext::request();
        $empty += ['originDomain'=>$context->domain,'domain'=>$context->domain,
            'country'=>$context->country,'language'=>$context->language];
    }
    if ($input === null) return $empty;
    if (!is_array($input) || ($input['schemaVersion'] ?? null) !== 1
        || !is_bool($input['requested'] ?? null) || !is_bool($input['mediaConsent'] ?? null)
        || !array_key_exists('musicId', $input) || ($input['musicId'] !== null
            && (!is_string($input['musicId']) || !preg_match('/^[a-z0-9_-]{1,80}$/', $input['musicId'])))
        || !is_array($input['platforms'] ?? null)) {
        throw new InvalidArgumentException('Invalid video preferences.');
    }
    $style = $input['musicStyle'] ?? 'modern_pop';
    $comments = $input['commentConsent'] ?? false;
    if (!is_string($style) || !in_array($style, ['modern_pop','acoustic','jazz','soul','dynamic','afro','traditional'], true)
        || !is_bool($comments)) throw new InvalidArgumentException('Invalid video consent or music style.');
    $country = $context?->country;
    if ($context && isset($input['market'])) {
        $selected = strtoupper((string)$input['market']);
        if ($selected === 'SRB') $selected = 'RS';
        if (!in_array($selected, $context->countries, true)) throw new InvalidArgumentException('Country does not belong to this domain.');
        $context = \Szakmester\Video\DomainContext::request($selected);
        $country = $context->country;
        $empty['country']=$country;
        $empty['language']=$context->language;
    }
    $platforms = $input['platforms'];
    if (!array_is_list($platforms) || count($platforms) > 4
        || count($platforms) !== count(array_unique($platforms, SORT_REGULAR))) {
        throw new InvalidArgumentException('Invalid publication choices.');
    }
    foreach ($platforms as $platform) {
        if (!is_string($platform) || !in_array($platform, ['youtube', 'tiktok', 'instagram', 'facebook'], true)) {
            throw new InvalidArgumentException('Unknown publication platform.');
        }
    }
    if (!$input['requested']) {
        if ($input['mediaConsent'] || $platforms !== []) throw new InvalidArgumentException('Video opt-in required.');
        return array_replace($empty, ['musicStyle'=>$style, 'commentConsent'=>$comments]);
    }
    if (!$input['mediaConsent']) throw new InvalidArgumentException('Permission to use profile data and images is required.');
    if ($input['musicId'] !== null) {
        $licensed = false;
        foreach (masterVideoSettings()['music'] ?? [] as $track) {
            if (is_array($track) && ($track['id'] ?? null) === $input['musicId']
                && ($track['commercialUse'] ?? false) === true && ($track['downloadAllowed'] ?? false) === true
                && is_array($track['allowedPlatforms'] ?? null)
                && array_diff($platforms, $track['allowedPlatforms']) === []) $licensed = true;
        }
        if (!$licensed) throw new InvalidArgumentException('Configured licensed music is required.');
    }
    return [
        'schemaVersion' => 1, 'requested' => true, 'mediaConsent' => true,
        'musicId' => $input['musicId'], 'platforms' => array_values($platforms),
        'musicStyle' => $style, 'commentConsent' => $comments,
        'originDomain' => $context?->domain, 'domain' => $context?->domain,
        'country' => $country, 'language' => $context?->language,
        'consentVersion' => 'master-video-1', 'consentRecordedAt' => gmdate('c'),
        'status' => 'awaiting_configuration',
    ];
}

function masterVideoApplyRegistration(array &$data): void {
    $data['videoPreferences'] = masterVideoNormalize($data['videoPreferences'] ?? null);
}