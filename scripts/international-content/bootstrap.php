<?php
declare(strict_types=1);
require_once __DIR__ . '/module/TipsTricksService.php';

/** App-specific private provider factory. Does not expose credentials to a public endpoint. */
function internationalContentService(): ?\InternationalContent\TipsTricksService
{
    $config = require __DIR__ . '/config.php';
    if (($config['enabled'] ?? false) !== true) return null;
    // A reviewed factory injects the existing DB/AI/media adapters and config.
    // Its file must be outside every web root and never be a request parameter.
    $factory = dirname(__DIR__, 2) . '/private-config/international-content-factory.php';
    if (!is_file($factory)) throw new \RuntimeException('REVIEWED_PRIVATE_PROVIDER_FACTORY_REQUIRED');
    $create = require $factory;
    if (!$create instanceof \Closure) throw new \RuntimeException('INVALID_PROVIDER_FACTORY');
    $service = $create($config);
    if (!$service instanceof \InternationalContent\TipsTricksService) throw new \RuntimeException('INVALID_CONTENT_SERVICE');
    return $service;
}
