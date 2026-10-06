<?php
declare(strict_types=1);
// Reuse the existing login, role validation, country selection and dashboard.
$_GET['tab'] = 'category-manager';
require __DIR__ . '/index.php';
