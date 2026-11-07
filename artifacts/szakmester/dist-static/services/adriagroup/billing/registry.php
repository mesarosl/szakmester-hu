<?php
declare(strict_types=1);

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
require_once __DIR__.'/InvoiceEngine.php';

/**
 * Separate billing ledger, not a replacement for country account stores.
 * Only explicitly billable master contracts belong here. Gift/free/demo profiles
 * must not be inferred to be paid merely from a Profi/Maximalista package name.
 */
function adr_invoice_registry_maps(array $countries): array
{
    $map = [
        'table'=>'adria_invoice_profiles', 'paid_column'=>'billing_type',
        'paid_values'=>['paid'], 'approval_column'=>'is_approved',
        'country_column'=>'country_code',
        'fields'=>[
            'id'=>'profile_id', 'company_name'=>'company_name', 'tax_number'=>'tax_number',
            'business_registration_number'=>'business_registration_number',
            'billing_address'=>'billing_address', 'secondary_email'=>'secondary_email',
            'contract_end'=>'contract_end', 'contract_days'=>'contract_days',
        ],
    ];
    AdriaInvoiceEngine::validateMap($map);
    $out = [];
    foreach ($countries as $country) {
        if (!is_string($country) || !preg_match('/^[a-z]{2}$/D', $country)) {
            throw new InvalidArgumentException('Érvénytelen számlázási ország.');
        }
        $out[$country] = $map;
    }
    if (!$out) throw new InvalidArgumentException('Hiányzó számlázási országok.');
    return $out;
}

/** Explicit one-off provisioning only. Never invoked by normal list requests. */
function adr_invoice_registry_schema(PDO $db): void
{
    $driver = $db->getAttribute(PDO::ATTR_DRIVER_NAME);
    if (!in_array($driver, ['mysql','pgsql'], true)) throw new RuntimeException('Nem támogatott SQL-kapcsolat.');
    $mysql = $driver === 'mysql';
    $date = $mysql ? 'DATETIME' : 'TIMESTAMP WITH TIME ZONE';
    $suffix = $mysql ? ' ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin' : '';
    $db->exec("CREATE TABLE IF NOT EXISTS adria_invoice_profiles (
        country_code VARCHAR(2) NOT NULL,
        profile_id VARCHAR(100) NOT NULL,
        billing_type VARCHAR(16) NOT NULL DEFAULT 'not_billable' CHECK (billing_type IN ('paid','not_billable')),
        is_approved SMALLINT NOT NULL DEFAULT 0 CHECK (is_approved IN (0,1)),
        company_name VARCHAR(500) NULL,
        tax_number VARCHAR(250) NULL,
        business_registration_number VARCHAR(250) NULL,
        billing_address TEXT NULL,
        secondary_email VARCHAR(254) NULL,
        contract_end $date NULL,
        contract_days INTEGER NULL,
        approved_at $date NULL,
        invoice_status VARCHAR(5) NOT NULL DEFAULT 'red' CHECK (invoice_status IN ('red','green')),
        created_at $date NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at $date NOT NULL DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (country_code, profile_id)
    )$suffix");
    $db->exec("CREATE TABLE IF NOT EXISTS adria_invoice_dispatches (
        request_key CHAR(64) PRIMARY KEY,
        country_code VARCHAR(2) NOT NULL,
        profile_id VARCHAR(100) NOT NULL,
        state VARCHAR(12) NOT NULL CHECK (state IN ('sending','accepted','failed','uncertain')),
        updated_at $date NOT NULL DEFAULT CURRENT_TIMESTAMP
    )$suffix");
    // No historical approval dates, paid entitlements or green statuses are invented.
}
