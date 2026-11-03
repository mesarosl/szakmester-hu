<?php
declare(strict_types=1);
// Embedded in the owner's existing authenticated workspace, never a new login.

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
if (!defined('ADRIAGROUP_FRIEND_EMBED')) { http_response_code(403); exit; }
require __DIR__.'/friend-panel.php';
