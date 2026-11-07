<?php
declare(strict_types=1);
/** Live HU statistics contain no synthetic listings. Kept for existing callers. */

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
function huMapPublicDemoRows(string $root): array { return ['masters'=>[], 'workers'=>[]]; }
