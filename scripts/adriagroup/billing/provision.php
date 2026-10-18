<?php
declare(strict_types=1);

/** Called solely by a temporary, token-guarded installer after owner approval. */
function adr_provision_invoice_registry(string $root): array
{
    require_once $root.'/services/adriagroup/billing/registry.php';
    $private = dirname($root).'/private-data';
    $source = $private.'/shop-central-pdo.php';
    if (!is_file($source) || is_link($source)) throw new RuntimeException('VERIFIED_SOURCE_MISSING');
    $db = require $source;
    if (!$db instanceof PDO || $db->getAttribute(PDO::ATTR_DRIVER_NAME) !== 'mysql') {
        throw new RuntimeException('VERIFIED_MYSQL_REQUIRED');
    }
    $db->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    $snapshot = static function() use ($db): array {
        $out = [];
        foreach (['master_b2b_categories','shop_product_groups'] as $table) {
            $rows = $db->query('SELECT * FROM '.$table)->fetchAll(PDO::FETCH_ASSOC);
            $serialized = array_map(static fn($r)=>json_encode($r, JSON_THROW_ON_ERROR), $rows);
            sort($serialized, SORT_STRING);
            $out[$table] = ['rows'=>count($rows), 'sha256'=>hash('sha256', implode("\n",$serialized))];
        }
        return $out;
    };
    // Confirm the expected existing database, not a development connection.
    $before = $snapshot();
    $all = $db->query('SELECT TABLE_NAME FROM information_schema.TABLES WHERE TABLE_SCHEMA=DATABASE()')->fetchAll(PDO::FETCH_COLUMN);
    if (array_diff($all, ['master_b2b_categories','shop_product_groups','adria_invoice_profiles','adria_invoice_dispatches'])) {
        throw new RuntimeException('UNEXPECTED_DATABASE_SCHEMA');
    }
    adr_invoice_registry_schema($db);
    $configPath = $private.'/invoice-sql.php';
    if (!is_file($configPath) || is_link($configPath)) throw new RuntimeException('PRIVATE_MAPPING_MISSING');
    $config = require $configPath;
    $engine = new AdriaInvoiceEngine($config['pdo'], $config['countries']);
    $counts = [];
    foreach (array_keys($config['countries']) as $country) $counts[$country] = count($engine->profiles($country));
    if ($snapshot() !== $before) throw new RuntimeException('PROTECTED_CATALOG_CHANGED');
    return [
        'ok'=>true, 'registry_ready'=>true, 'countries'=>$counts,
        'catalog_preserved'=>true, 'catalog_counts'=>array_map(static fn($r)=>$r['rows'],$before),
        'dispatches'=>(int)$db->query('SELECT COUNT(*) FROM adria_invoice_dispatches')->fetchColumn(),
        'mail_sent'=>false,
    ];
}
