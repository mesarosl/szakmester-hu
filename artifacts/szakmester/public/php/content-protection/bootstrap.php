<?php
declare(strict_types=1);

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
if (realpath((string)($_SERVER['SCRIPT_FILENAME'] ?? '')) === __FILE__) {
    http_response_code(404);
    exit;
}
require_once __DIR__ . '/HoneypotMiddleware.php';
$contentProtectionConfig = require __DIR__ . '/config.php';
return new \Szakmester\Security\HoneypotMiddleware(
    new \Szakmester\Security\RateLimiter(
        $contentProtectionConfig['storageDirectory'],
        $contentProtectionConfig['limit'],
        $contentProtectionConfig['windowSeconds'],
        $contentProtectionConfig['cooldownSeconds'],
        (string)($_SERVER['DOCUMENT_ROOT'] ?? ''),
        $contentProtectionConfig['maxClients'] ?? 5000,
        $contentProtectionConfig['retentionSeconds'] ?? 3600
    ),
    $contentProtectionConfig['enabled'],
    $contentProtectionConfig['frontendEnabled']
);
