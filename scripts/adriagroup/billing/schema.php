<?php
declare(strict_types=1);
require_once __DIR__.'/InvoiceEngine.php';

/** Explicit CLI migration against already existing, explicitly mapped regional MASTER tables. */
function adr_invoice_schema(PDO $db, array $maps): void
{
    $engine = new AdriaInvoiceEngine($db, $maps);
    $mysql = $db->getAttribute(PDO::ATTR_DRIVER_NAME) === 'mysql';
    $tables = [];
    // Preflight ALL mappings before the first DDL; MySQL DDL cannot roll back.
    foreach ($maps as $m) {
        $table = $m['table'];
        $s = $db->prepare($mysql
            ? 'SELECT COLUMN_NAME FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ?'
            : 'SELECT column_name FROM information_schema.columns WHERE table_schema = current_schema() AND table_name = ?');
        $s->execute([$table]); $columns = $s->fetchAll(PDO::FETCH_COLUMN);
        if (!$columns) throw new RuntimeException('Nem létező regionális mestertábla: '.$table);
        foreach (array_merge(array_values($m['fields']), [$m['paid_column'], $m['approval_column']], isset($m['country_column']) ? [$m['country_column']] : []) as $column) {
            if (!in_array($column, $columns, true)) throw new RuntimeException('Hiányzó valódi forrásmező: '.$table.'.'.$column);
        }
        if (isset($tables[$table]) && $tables[$table]['map'] !== $m) {
            // Shared country tables must use identical mappings except country_value.
            $a = $tables[$table]['map']; $b = $m; unset($a['country_value'], $b['country_value']);
            if ($a !== $b) throw new RuntimeException('Ellentmondó megosztott regionális táblatérkép.');
        }
        $tables[$table] = ['map' => $m, 'columns' => $columns];
    }
    foreach ($tables as $table => $entry) {
        $q = $engine->quote($table);
        if (!in_array('approved_at', $entry['columns'], true)) {
            $db->exec('ALTER TABLE '.$q.' ADD COLUMN approved_at '.($mysql ? 'DATETIME' : 'TIMESTAMP WITH TIME ZONE').' NULL');
        }
        if (!in_array('invoice_status', $entry['columns'], true)) {
            $db->exec('ALTER TABLE '.$q." ADD COLUMN invoice_status ".($mysql ? "ENUM('red','green')" : "VARCHAR(5) CHECK (invoice_status IN ('red','green'))")." NOT NULL DEFAULT 'red'");
        }
        // A historical NULL approval date stays unknown. Never backfill it with today's date.
        $m = $entry['map']; $paid = $engine->quote($m['paid_column']); $approved = $engine->quote($m['approval_column']);
        $values = implode(',', array_map(fn($v) => $db->quote($v), $m['paid_values']));
        $name = 'adr_inv_'.substr(hash('sha256', $table), 0, 20);
        if ($mysql) {
            $s = $db->prepare('SELECT TRIGGER_NAME FROM information_schema.TRIGGERS WHERE TRIGGER_SCHEMA = DATABASE() AND TRIGGER_NAME IN (?,?)');
            $s->execute([$name.'_ins', $name.'_upd']); $existing = $s->fetchAll(PDO::FETCH_COLUMN);
            if (!in_array($name.'_ins', $existing, true)) $db->exec('CREATE TRIGGER '.$engine->quote($name.'_ins').' BEFORE INSERT ON '.$q.' FOR EACH ROW BEGIN IF NEW.'.$paid.' IN ('.$values.') AND NEW.'.$approved.' = 1 THEN SET NEW.approved_at = UTC_TIMESTAMP(); SET NEW.invoice_status = \'red\'; END IF; END');
            if (!in_array($name.'_upd', $existing, true)) $db->exec('CREATE TRIGGER '.$engine->quote($name.'_upd').' BEFORE UPDATE ON '.$q.' FOR EACH ROW BEGIN IF NEW.'.$paid.' IN ('.$values.') AND NEW.'.$approved.' = 1 AND (COALESCE(OLD.'.$approved.',0) <> 1 OR OLD.'.$paid.' NOT IN ('.$values.') OR OLD.'.$paid.' IS NULL) THEN SET NEW.approved_at = UTC_TIMESTAMP(); SET NEW.invoice_status = \'red\'; END IF; END');
        } else {
            $fn = $engine->quote($name.'_fn');
            $db->exec('CREATE OR REPLACE FUNCTION '.$fn.'() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN IF NEW.'.$paid.'::text IN ('.$values.') AND NEW.'.$approved.'::text IN (\'1\',\'true\',\'t\') THEN IF TG_OP = \'INSERT\' THEN NEW.approved_at := CURRENT_TIMESTAMP; NEW.invoice_status := \'red\'; ELSIF COALESCE(OLD.'.$approved.'::text,\'\') NOT IN (\'1\',\'true\',\'t\') OR OLD.'.$paid.'::text IS NULL OR OLD.'.$paid.'::text NOT IN ('.$values.') THEN NEW.approved_at := CURRENT_TIMESTAMP; NEW.invoice_status := \'red\'; END IF; END IF; RETURN NEW; END $$');
            $s = $db->prepare('SELECT 1 FROM pg_trigger WHERE tgname = ? AND tgrelid = CAST(? AS regclass)');
            $s->execute([$name, $q]);
            if (!$s->fetchColumn()) $db->exec('CREATE TRIGGER '.$engine->quote($name).' BEFORE INSERT OR UPDATE ON '.$q.' FOR EACH ROW EXECUTE FUNCTION '.$fn.'()');
        }
    }
    $db->exec("CREATE TABLE IF NOT EXISTS adria_invoice_dispatches (
        request_key CHAR(64) PRIMARY KEY, country_code VARCHAR(2) NOT NULL, profile_id VARCHAR(100) NOT NULL,
        state VARCHAR(12) NOT NULL CHECK (state IN ('sending','accepted','failed','uncertain')),
        updated_at ".($mysql ? 'DATETIME' : 'TIMESTAMP WITH TIME ZONE')." NOT NULL DEFAULT CURRENT_TIMESTAMP
    )");
}

if (PHP_SAPI === 'cli' && realpath($_SERVER['SCRIPT_FILENAME'] ?? '') === __FILE__) {
    if (($argv[1] ?? '') !== '--apply' || !isset($argv[2]) || !is_file($argv[2]) || is_link($argv[2])) {
        fwrite(STDERR, "Használat: php schema.php --apply /ABSZOLÚT/PRIVÁT/invoice-sql.php\n"); exit(1);
    }
    try { $c = require $argv[2]; adr_invoice_schema($c['pdo'], $c['countries']); echo "Az igazolt regionális SQL-táblák hozzáfűző módosítása kész.\n"; }
    catch (Throwable) { fwrite(STDERR, "SQL-migráció sikertelen; ellenőrizze a védett kapcsolatot és a valódi regionális táblatérképet.\n"); exit(1); }
}
