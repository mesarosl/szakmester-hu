<?php
declare(strict_types=1);
namespace Szakmester\PlatformShop;

/** The site's own merchant is a business identity, never a registered master account. */
function merchant(): ?array
{
    $host = strtolower(explode(':', (string)($_SERVER['HTTP_HOST'] ?? ''))[0]);
    if (!in_array($host, ['szakmester.hu', 'www.szakmester.hu'], true)) return null;
    return ['id'=>substr(hash('sha256', 'szakmester.hu|official-shop'), 0, 32),
        'role'=>'platform-merchant', 'firstName'=>'Szakmester.hu', 'lastName'=>'',
        'email'=>'info@szakmester.hu', 'country'=>'hu', 'originDomain'=>'szakmester.hu'];
}

function productIds(): array
{
    return array_map(static fn(string $sku): string => substr(hash('sha256', 'szakmester.hu|'.$sku), 0, 32),
        ['polo-kereknyaku', 'polo-galleros']);
}

function owns(array $product): bool
{
    $seller = merchant();
    return $seller !== null && ($product['ownerId'] ?? '') === $seller['id']
        && ($product['platformManaged'] ?? false) === true
        && ($product['trade_type'] ?? '') === 'sale'
        && in_array($product['id'] ?? '', productIds(), true);
}

function onRequest(array $product): bool
{
    return owns($product) && ($product['stockPolicy'] ?? '') === 'on_request';
}
