<?php

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');
if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'GET') {
    http_response_code(405);
    header('Allow: GET');
    echo json_encode(['error' => 'Video generation and publication are not enabled.']);
    exit;
}
require_once __DIR__ . '/master-video-preferences.php';
// Never expose private account configuration, assets, consent or profile data.
$music = [];
foreach (masterVideoSettings()['music'] ?? [] as $track) {
    if (is_array($track) && ($track['commercialUse'] ?? false) === true && ($track['downloadAllowed'] ?? false) === true
        && is_string($track['id'] ?? null) && preg_match('/^[a-z0-9_-]{1,80}$/', $track['id'])
        && is_string($track['title'] ?? null) && strlen($track['title']) <= 200) {
        $music[] = ['id' => $track['id'], 'title' => $track['title']];
    }
}
echo json_encode([
    'schemaVersion' => 1,
    'generationEnabled' => false,
    'autoPublishEnabled' => false,
    'status' => 'awaiting_configuration',
    'durationSeconds' => 25,
    'sceneCount' => 3,
    'configuredScenes' => 0,
    'music' => $music,
    'connectedPlatforms' => [],
]);