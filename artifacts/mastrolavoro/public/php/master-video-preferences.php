<?php
/**
 * Private registration metadata only. Never renders, publishes, creates a
 * public profile, stores credentials or opens registration.
 */
function masterVideoSettings(): array {
    $file = __DIR__ . '/../admin-data/master-video-config.json';
    $config = is_file($file) ? json_decode((string)file_get_contents($file), true) : null;
    return is_array($config) ? $config : ['generationEnabled' => false, 'autoPublishEnabled' => false, 'scenes' => [null, null, null], 'music' => []];
}

function masterVideoNormalize($input): array {
    $empty = ['schemaVersion' => 1, 'requested' => false, 'mediaConsent' => false,
        'musicId' => null, 'platforms' => [], 'status' => 'not_requested'];
    if ($input === null) return $empty;
    if (!is_array($input) || ($input['schemaVersion'] ?? null) !== 1
        || !is_bool($input['requested'] ?? null) || !is_bool($input['mediaConsent'] ?? null)
        || !array_key_exists('musicId', $input) || ($input['musicId'] !== null
            && (!is_string($input['musicId']) || !preg_match('/^[a-z0-9_-]{1,80}$/', $input['musicId'])))
        || !is_array($input['platforms'] ?? null)) {
        throw new InvalidArgumentException('Invalid video preferences.');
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
        return $empty;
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
        'consentVersion' => 'master-video-1', 'consentRecordedAt' => gmdate('c'),
        'status' => 'awaiting_configuration',
    ];
}

function masterVideoApplyRegistration(array &$data): void {
    $data['videoPreferences'] = masterVideoNormalize($data['videoPreferences'] ?? null);
}