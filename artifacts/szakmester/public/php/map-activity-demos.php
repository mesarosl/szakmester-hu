<?php
declare(strict_types=1);
/** Live HU statistics contain no synthetic listings. Kept for existing callers. */
function huMapPublicDemoRows(string $root): array { return ['masters'=>[], 'workers'=>[]]; }
