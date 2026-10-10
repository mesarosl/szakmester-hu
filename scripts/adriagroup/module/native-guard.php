<?php
declare(strict_types=1);
require_once __DIR__ . '/native-source.php';
function adr_nexus_filter_auth(array $user): ?array
{
    try {
        if (!defined('ADRIAGROUP_INTERNAL')) define('ADRIAGROUP_INTERNAL',true);
        $root = dirname(__DIR__,3);
        $config = require $root . '/admin-data/adriagroup-bridge/config.php';
        $country = defined('COUNTRY') ? (string)COUNTRY : ($config['countries'][0] ?? '');
        $source = new AdriaNativeSource($root,$config);
        return $source->allowed($country,$user['role'] ?? '',$user['uname'] ?? '') ? $user : null;
    } catch (Throwable $e) { return null; } // Fail closed; never revive revoked cookies.
}
