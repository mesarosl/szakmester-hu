<?php
declare(strict_types=1);

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
require_once __DIR__.'/bootstrap.php';
require_once dirname(__DIR__).'/module/file-nexus.php';

function adr_invoice_action(string $root, string $country, string $action, array $input): array
{
    $private = $root.'/admin-data/adriagroup-nexus';
    $owner = require $private.'/owner.php';
    $key = base64_decode($owner['encryption_key'] ?? '', true);
    if ($key === false || strlen($key) !== 32) throw new RuntimeException('Hiányzó tulajdonosi konfiguráció.');
    $nexus = new AdriaFileNexus($root, $private, $key);
    $settings = $nexus->settings($country, true); // validates the existing country registry
    $engine = adr_invoice_engine($root);
    if ($action === 'invoice-list') {
        $ready = !empty($settings['smtp_user']) && !empty($settings['smtp_password']) && !empty($settings['from_email']);
        return ['ok' => true, 'country' => $country, 'profiles' => $engine->profiles($country), 'smtp_ready' => $ready,
            'registry_ready'=>true];
    }
    if ($action !== 'invoice-send' || !is_string($input['id'] ?? null)) throw new InvalidArgumentException('Érvénytelen számlázási művelet.');
    return ['ok' => true, 'country' => $country] + $engine->issue($country, $input['id'], adr_invoice_sender($settings));
}
