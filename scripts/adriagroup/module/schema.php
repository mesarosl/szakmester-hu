<?php
declare(strict_types=1);

/** Explicit MySQL production schema; SQLite is supported only for isolated tests. */
function adr_create_schema(PDO $db): void
{
    $driver = $db->getAttribute(PDO::ATTR_DRIVER_NAME);
    if (!in_array($driver, ['mysql', 'sqlite'], true)) {
        throw new RuntimeException('Az ADRIAGROUP MySQL-adatbázist igényel.');
    }
    $tables = $driver === 'mysql'
        ? $db->query('SELECT TABLE_NAME FROM information_schema.TABLES WHERE TABLE_SCHEMA=DATABASE()')->fetchAll(PDO::FETCH_COLUMN)
        : $db->query("SELECT name FROM sqlite_master WHERE type='table'")->fetchAll(PDO::FETCH_COLUMN);
    if (!in_array('nexus_schema_version', $tables, true)
        && array_intersect(['admin_users', 'moderator_users'], $tables)) {
        throw new RuntimeException('A kiválasztott adatbázisban már léteznek más rendszerhez tartozó fióktáblák. Nem módosítottuk őket.');
    }
    $id = $driver === 'mysql' ? 'BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY' : 'INTEGER PRIMARY KEY AUTOINCREMENT';
    $tail = $driver === 'mysql' ? ' ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci' : '';
    foreach (['admin_users', 'moderator_users'] as $table) {
        $db->exec("CREATE TABLE IF NOT EXISTS $table (
            id $id, email VARCHAR(254) NOT NULL, password_hash VARCHAR(255) NOT NULL,
            country_code VARCHAR(8) NOT NULL, created_at VARCHAR(32) NOT NULL,
            login_name VARCHAR(190) NOT NULL, active INTEGER NOT NULL DEFAULT 1,
            metadata_json TEXT NOT NULL, source_key VARCHAR(190) NOT NULL,
            UNIQUE(country_code, source_key), UNIQUE(country_code, login_name)
        )$tail");
    }
    $db->exec("CREATE TABLE IF NOT EXISTS nexus_sessions (
        token_hash VARCHAR(64) PRIMARY KEY, user_role VARCHAR(16) NOT NULL,
        user_id BIGINT NOT NULL, country_code VARCHAR(8) NOT NULL, expires_at BIGINT NOT NULL
    )$tail");
    $db->exec("CREATE TABLE IF NOT EXISTS nexus_country_settings (
        country_code VARCHAR(8) PRIMARY KEY, settings_json TEXT NOT NULL,
        imap_secret TEXT NOT NULL, smtp_secret TEXT NOT NULL, updated_at VARCHAR(32) NOT NULL
    )$tail");
    $db->exec("CREATE TABLE IF NOT EXISTS nexus_migrations (
        country_code VARCHAR(8) PRIMARY KEY, source_digest VARCHAR(64) NOT NULL,
        admin_count INTEGER NOT NULL, moderator_count INTEGER NOT NULL,
        activated INTEGER NOT NULL DEFAULT 0, imported_at VARCHAR(32) NOT NULL
    )$tail");
    $db->exec("CREATE TABLE IF NOT EXISTS nexus_audit (
        id $id, event_name VARCHAR(64) NOT NULL, country_code VARCHAR(8) NOT NULL,
        target_role VARCHAR(16) NOT NULL, target_id BIGINT NOT NULL, created_at VARCHAR(32) NOT NULL
    )$tail");
    $db->exec("CREATE TABLE IF NOT EXISTS nexus_recipients (
        country_code VARCHAR(8) NOT NULL, email VARCHAR(254) NOT NULL,
        marketing_opt_in INTEGER NOT NULL DEFAULT 0, verified INTEGER NOT NULL DEFAULT 0,
        active INTEGER NOT NULL DEFAULT 0, refreshed_at BIGINT NOT NULL,
        PRIMARY KEY(country_code, email)
    )$tail");
    $db->exec("CREATE TABLE IF NOT EXISTS nexus_suppressions (
        country_code VARCHAR(8) NOT NULL, email VARCHAR(254) NOT NULL, created_at VARCHAR(32) NOT NULL,
        PRIMARY KEY(country_code, email)
    )$tail");
    $db->exec("CREATE TABLE IF NOT EXISTS nexus_campaigns (
        id $id, country_code VARCHAR(8) NOT NULL, purpose VARCHAR(16) NOT NULL,
        subject VARCHAR(300) NOT NULL, body TEXT NOT NULL, status VARCHAR(32) NOT NULL,
        created_at VARCHAR(32) NOT NULL
    )$tail");
    $db->exec("CREATE TABLE IF NOT EXISTS nexus_outbox (
        id $id, campaign_id BIGINT NOT NULL, country_code VARCHAR(8) NOT NULL,
        recipient VARCHAR(254) NOT NULL, status VARCHAR(32) NOT NULL,
        attempts INTEGER NOT NULL DEFAULT 0, claim_token VARCHAR(64), claimed_at BIGINT,
        sent_at VARCHAR(32), UNIQUE(campaign_id, recipient)
    )$tail");
    $db->exec("CREATE TABLE IF NOT EXISTS nexus_schema_version (version INTEGER PRIMARY KEY)$tail");
    if (!(int)$db->query('SELECT COUNT(*) FROM nexus_schema_version')->fetchColumn()) {
        $db->exec('INSERT INTO nexus_schema_version(version) VALUES(1)');
    }
}
