<?php
declare(strict_types=1);
// Workspace shim. The scoped Loopia publisher installs the canonical class here.

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
require_once dirname(__DIR__, 5) . '/services/ImageOptimizer.php';
