<?php
declare(strict_types=1);
// Reuse the existing login, role validation, country selection and dashboard.

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
$_GET['tab'] = 'category-manager';
require __DIR__ . '/index.php';
