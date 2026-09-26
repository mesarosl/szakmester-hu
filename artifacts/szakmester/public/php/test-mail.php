<?php
// The former public mail diagnostic accepted arbitrary recipients and exposed
// server information. Keep a 404 here so the SPA fallback does not mask removal.
http_response_code(404);
header('Cache-Control: no-store');
exit;
