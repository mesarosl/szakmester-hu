<?php
declare(strict_types=1);
// Install outside public_html, alongside the already verified PDO factory.
// No credentials are copied into this file or into the repository.
$root = dirname(__DIR__).'/public_html';
require_once $root.'/services/adriagroup/billing/registry.php';
require_once $root.'/services/adriagroup/module/core.php';
$pdo = require __DIR__.'/shop-central-pdo.php';
if (!$pdo instanceof PDO) throw new RuntimeException('Hiányzó központi SQL-kapcsolat.');
return [
    'pdo'=>$pdo,
    'countries'=>adr_invoice_registry_maps(array_keys(AdriaNexus::COUNTRIES)),
];
