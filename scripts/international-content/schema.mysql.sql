-- REVIEW COPY ONLY. Do not execute automatically or replace existing article tables.
-- MySQL 8 / MariaDB with InnoDB, UTC timestamps, database outside the public web root.
CREATE TABLE seo_articles_queue (
    id CHAR(64) CHARACTER SET ascii COLLATE ascii_bin PRIMARY KEY,
    domain VARCHAR(190) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
    market VARCHAR(16) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
    local_day DATE NOT NULL,
    slot TINYINT UNSIGNED NOT NULL,
    publish_at DATETIME NOT NULL,
    status VARCHAR(16) CHARACTER SET ascii COLLATE ascii_bin NOT NULL DEFAULT 'queued',
    attempts SMALLINT UNSIGNED NOT NULL DEFAULT 0,
    lease_token CHAR(32) CHARACTER SET ascii COLLATE ascii_bin NULL,
    lease_until DATETIME NULL,
    content_json JSON NULL,
    fingerprint CHAR(64) CHARACTER SET ascii COLLATE ascii_bin NULL,
    canonical_url VARCHAR(768) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NULL,
    published_at DATETIME NULL,
    retry_after DATETIME NULL,
    last_error VARCHAR(100) CHARACTER SET ascii COLLATE ascii_bin NULL,
    UNIQUE KEY queue_daily_slot (domain, local_day, slot),
    UNIQUE KEY queue_content_fingerprint (fingerprint),
    UNIQUE KEY queue_canonical_url (canonical_url),
    KEY queue_worker (domain, status, publish_at),
    KEY queue_public_feed (domain, market, status, published_at),
    CONSTRAINT queue_valid_status CHECK (status IN ('queued','generating','ready','failed','expired','published')),
    CONSTRAINT queue_valid_slot CHECK (slot BETWEEN 0 AND 2)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE seo_publication_days (
    id CHAR(64) CHARACTER SET ascii COLLATE ascii_bin PRIMARY KEY,
    domain VARCHAR(190) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
    local_day DATE NOT NULL,
    published_count TINYINT UNSIGNED NOT NULL DEFAULT 0,
    UNIQUE KEY domain_publication_day (domain, local_day),
    CONSTRAINT publication_count_range CHECK (published_count BETWEEN 0 AND 3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
