-- OPTIONAL MySQL/PDO projection only. Existing private account storage is NOT migrated.
-- Never run this against an assumed "users" table. owner_id maps an existing account ID.
CREATE TABLE IF NOT EXISTS professional_video_records (
    id CHAR(32) NOT NULL,
    owner_id CHAR(32) NOT NULL,
    origin_domain VARCHAR(253) NOT NULL,
    destination_domain VARCHAR(253) NOT NULL,
    country_code CHAR(2) NOT NULL,
    video_consent TINYINT(1) NOT NULL DEFAULT 0,
    comment_consent TINYINT(1) NOT NULL DEFAULT 0,
    selected_music_style VARCHAR(50) NOT NULL DEFAULT 'modern_pop',
    generated_video_path VARCHAR(255) NULL,
    status VARCHAR(32) NOT NULL DEFAULT 'queued',
    approved_by_owner TINYINT(1) NOT NULL DEFAULT 0,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY video_owner_domain (owner_id, origin_domain)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;