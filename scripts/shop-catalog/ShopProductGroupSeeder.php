<?php
declare(strict_types=1);
namespace Szakmester\ShopCatalog;

/** Append-only catalog import using the caller's verified existing central SQL connection. */
final class ShopProductGroupSeeder
{
    public static function approved(): array
    {
        return json_decode((string)file_get_contents(__DIR__.'/approved-210.json'), true, 512, JSON_THROW_ON_ERROR);
    }

    /** The dictionary contains exactly 210 leaves; main blocks are retained on every leaf. */
    public static function dictionary(array $payload): array
    {
        if (($payload['target_host'] ?? '') !== 'szakmester.hu'
            || ($payload['table'] ?? '') !== 'shop_product_groups'
            || ($payload['expected_categories'] ?? 0) !== 210
            || count($payload['blocks'] ?? []) !== 10) {
            throw new \InvalidArgumentException('INVALID_CATALOG_HEADER');
        }
        $rows = [];
        $names = [];
        foreach ($payload['blocks'] as $blockIndex => $block) {
            $type = $blockIndex < 5 ? 'RENTAL' : 'SALE';
            if (($block['transaction_type'] ?? '') !== $type
                || !is_string($block['main_block'] ?? null)
                || $block['main_block'] === ''
                || preg_match('/\p{Ll}/u', $block['main_block']) !== 0
                || !is_array($block['categories'] ?? null)
                || ($block['range'] ?? []) !== [count($rows)+1, count($rows)+count($block['categories'])]) {
                throw new \InvalidArgumentException('INVALID_BLOCK');
            }
            foreach ($block['categories'] as $name) {
                if (!is_string($name) || $name === '' || trim($name) !== $name
                    || preg_match('/\p{Ll}/u', $name) !== 0
                    || strlen($name) > 1000 || isset($names[$type."\0".$name])) {
                    throw new \InvalidArgumentException('INVALID_CATEGORY');
                }
                $names[$type."\0".$name] = true;
                $number = count($rows)+1;
                $rows[] = [
                    'seed_key'=>sprintf('SHOP210_%03d', $number),
                    'name'=>$name,
                    'transaction_type'=>$type,
                    'main_block'=>$block['main_block'],
                    'sort_order'=>$number,
                ];
            }
        }
        if (count($rows) !== 210
            || count(array_filter($rows, fn($row) => $row['transaction_type']==='RENTAL')) !== 100
            || count(array_filter($rows, fn($row) => $row['transaction_type']==='SALE')) !== 110) {
            throw new \InvalidArgumentException('INVALID_BRANCH_COUNTS');
        }
        return $rows;
    }

    public static function schema(string $driver): string
    {
        if ($driver === 'pgsql') {
            return "CREATE TABLE IF NOT EXISTS shop_product_groups (
                id BIGSERIAL PRIMARY KEY,
                seed_key VARCHAR(64) NOT NULL UNIQUE,
                name TEXT NOT NULL,
                transaction_type VARCHAR(6) NOT NULL CHECK (transaction_type IN ('SALE','RENTAL')),
                main_block TEXT NOT NULL,
                sort_order INTEGER NOT NULL CHECK (sort_order >= 0),
                created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
            )";
        }
        if ($driver === 'mysql') {
            return "CREATE TABLE IF NOT EXISTS shop_product_groups (
                id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
                seed_key VARCHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL UNIQUE,
                name TEXT NOT NULL,
                transaction_type ENUM('SALE','RENTAL') NOT NULL,
                main_block TEXT NOT NULL,
                sort_order INT NOT NULL,
                created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
            ) ENGINE=InnoDB DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_bin";
        }
        throw new \InvalidArgumentException('UNSUPPORTED_SQL_DRIVER');
    }

    private static function ensureSchema(\PDO $db, string $driver): void
    {
        // Only this new dictionary table may be created. Never ALTER an existing table.
        $db->exec(self::schema($driver));
        $columns = $db->query('SELECT * FROM shop_product_groups WHERE 1=0');
        $available = [];
        for ($index=0; $index<$columns->columnCount(); $index++) {
            $available[] = $columns->getColumnMeta($index)['name'] ?? '';
        }
        if (array_diff(['id','seed_key','name','transaction_type','main_block','sort_order'], $available)) {
            throw new \RuntimeException('EXISTING_TABLE_SCHEMA_REQUIRES_EXPLICIT_MAPPING');
        }
        if ($driver === 'mysql') {
            $engine = $db->query("SELECT ENGINE FROM information_schema.TABLES WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='shop_product_groups'")->fetchColumn();
            if ($engine !== 'InnoDB') throw new \RuntimeException('TRANSACTIONAL_TABLE_REQUIRED');
            $indexes = $db->query('SHOW INDEX FROM shop_product_groups')->fetchAll(\PDO::FETCH_ASSOC);
            $unique = [];
            foreach ($indexes as $index) {
                if ((int)$index['Non_unique'] === 0) $unique[$index['Key_name']][] = $index['Column_name'];
            }
            if (!in_array(['seed_key'], $unique, true)) throw new \RuntimeException('UNIQUE_SEED_KEY_REQUIRED');
        } else {
            $definitions = $db->query("SELECT indexdef FROM pg_indexes WHERE schemaname=current_schema() AND tablename='shop_product_groups'")->fetchAll(\PDO::FETCH_COLUMN);
            $valid = array_filter($definitions, fn($definition) =>
                str_contains($definition, 'CREATE UNIQUE INDEX') && preg_match('/\(seed_key\)$/', $definition));
            if (!$valid) throw new \RuntimeException('UNIQUE_SEED_KEY_REQUIRED');
        }
    }

    public static function seed(\PDO $db, array $payload, string $targetHost): array
    {
        if ($targetHost !== 'szakmester.hu') throw new \InvalidArgumentException('PRIMARY_HOST_ONLY');
        if ($db->inTransaction()) throw new \RuntimeException('SEED_REQUIRES_OWN_TRANSACTION');
        $rows = self::dictionary($payload);
        $driver = $db->getAttribute(\PDO::ATTR_DRIVER_NAME);
        $db->setAttribute(\PDO::ATTR_ERRMODE, \PDO::ERRMODE_EXCEPTION);
        $db->setAttribute(\PDO::ATTR_EMULATE_PREPARES, false);
        // MySQL DDL commits implicitly: schema preparation is intentionally before data BEGIN.
        self::ensureSchema($db, $driver);
        $mysqlLocked = false;
        try {
            if ($driver === 'mysql') {
                $mysqlLocked = (int)$db->query("SELECT GET_LOCK('SHOP_PRODUCT_GROUPS_210',10)")->fetchColumn() === 1;
                if (!$mysqlLocked) throw new \RuntimeException('SEED_LOCK_TIMEOUT');
            }
            $db->beginTransaction();
            if ($driver === 'pgsql') {
                $db->exec('LOCK TABLE shop_product_groups IN SHARE ROW EXCLUSIVE MODE');
            }
            $before = $db->query('SELECT * FROM shop_product_groups ORDER BY id')->fetchAll(\PDO::FETCH_ASSOC);
            $existing = [];
            foreach ($before as $row) $existing[$row['seed_key']] = $row;
            $insert = $db->prepare('INSERT INTO shop_product_groups (seed_key,name,transaction_type,main_block,sort_order) VALUES (?,?,?,?,?)');
            $inserted = 0;
            foreach ($rows as $row) {
                if (isset($existing[$row['seed_key']])) {
                    foreach ($row as $column=>$value) {
                        if ((string)$existing[$row['seed_key']][$column] !== (string)$value) {
                            throw new \RuntimeException('SEED_KEY_CONFLICT_NO_EXISTING_VALUE_OVERWRITTEN');
                        }
                    }
                    continue;
                }
                $insert->execute(array_values($row));
                $inserted++;
            }
            $after = $db->query('SELECT * FROM shop_product_groups ORDER BY id')->fetchAll(\PDO::FETCH_ASSOC);
            $byId = [];
            $byKey = [];
            foreach ($after as $row) {
                $byId[(string)$row['id']] = $row;
                $byKey[$row['seed_key']] = $row;
            }
            foreach ($before as $row) {
                if (($byId[(string)$row['id']] ?? null) !== $row) {
                    throw new \RuntimeException('EXISTING_ROWS_CHANGED');
                }
            }
            foreach ($rows as $row) {
                foreach ($row as $column=>$value) {
                    if ((string)($byKey[$row['seed_key']][$column] ?? '') !== (string)$value) {
                        throw new \RuntimeException('POST_INSERT_VERIFICATION_FAILED');
                    }
                }
            }
            if (count($after) !== count($before)+$inserted) throw new \RuntimeException('ROW_COUNT_MISMATCH');
            $db->commit();
            return ['ok'=>true, 'target_host'=>$targetHost, 'table'=>'shop_product_groups',
                'verified_categories'=>210, 'rental'=>100, 'sale'=>110,
                'inserted'=>$inserted, 'already_present'=>210-$inserted, 'existing_rows_preserved'=>true];
        } catch (\Throwable $error) {
            if ($db->inTransaction()) $db->rollBack();
            throw $error;
        } finally {
            if ($mysqlLocked) $db->query("SELECT RELEASE_LOCK('SHOP_PRODUCT_GROUPS_210')");
        }
    }
}
