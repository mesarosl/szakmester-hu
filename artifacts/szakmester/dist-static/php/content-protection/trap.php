<?php
declare(strict_types=1);
// The trap affects ONLY this non-content endpoint, not visitors sharing an IP.
// No User-Agent-based allowlist, permanent ban, contact data or crawler exclusion.

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
http_response_code(429);
header('Content-Type: text/html; charset=UTF-8');
header('Retry-After: 60');
header('Cache-Control: private, no-store, max-age=0');
header('X-Robots-Tag: noindex, nofollow, nosnippet');
header('X-Content-Type-Options: nosniff');
header("Content-Security-Policy: default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'");
$contentProtectionDecoyAllowed = true;
require __DIR__ . '/fake_response.php';
