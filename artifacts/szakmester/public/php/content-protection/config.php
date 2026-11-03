<?php
declare(strict_types=1);

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
if (realpath((string)($_SERVER['SCRIPT_FILENAME'] ?? '')) === __FILE__) {
    http_response_code(404);
    exit;
}
return [
    // Both switches require separate review before any entry-page integration.
    'enabled' => false,
    'frontendEnabled' => true,
    'limit' => 10,
    'windowSeconds' => 1.0,
    'cooldownSeconds' => 60,
    'maxClients' => 5000,
    'retentionSeconds' => 3600,
    // Loopia: /<domain>/private-data, outside /<domain>/public_html.
    'storageDirectory' => dirname(__DIR__, 3) . '/private-data/content-protection',
];
