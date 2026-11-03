<?php
// The former public mail diagnostic accepted arbitrary recipients and exposed
// server information. Keep a 404 here so the SPA fallback does not mask removal.

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
http_response_code(404);
header('Cache-Control: no-store');
exit;
