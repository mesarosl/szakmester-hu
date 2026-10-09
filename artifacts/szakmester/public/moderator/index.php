<?php
declare(strict_types=1);
// Main and moderator roles already share the central, verified PHP auth entry.
// Do not create a second login or weaken the active-moderator token checks.
header('Cache-Control: no-store, private');
header('Location: ../admin/index.php?tab=brand-logos', true, 302);
exit;
