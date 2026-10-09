-- DEVELOPMENT ONLY. Replit Publish applies the managed production schema.
-- Additive: no existing accounts, sessions, ads, marketplace or slider rows are changed.
BEGIN;
DO $$ BEGIN
  CREATE TYPE master_partnership_status AS ENUM ('pending', 'accepted', 'declined');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

CREATE TABLE IF NOT EXISTS master_partnership_members (
  id SERIAL PRIMARY KEY,
  country_code TEXT NOT NULL REFERENCES platform_countries(code) ON DELETE RESTRICT,
  issuer_host VARCHAR(255) NOT NULL,
  source_account_id VARCHAR(128) NOT NULL,
  master_profile_id INTEGER REFERENCES szakmester_master_profiles(id) ON DELETE SET NULL,
  display_name VARCHAR(255) NOT NULL,
  logo_url TEXT,
  is_approved BOOLEAN NOT NULL DEFAULT FALSE,
  is_public BOOLEAN NOT NULL DEFAULT FALSE,
  ad_expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT master_partnership_members_country_check CHECK (country_code ~ '^[a-z]{2}$'),
  CONSTRAINT master_partnership_members_host_check CHECK (issuer_host ~ '^[a-z0-9]+([.-][a-z0-9]+)*[.][a-z]{2,}$'),
  CONSTRAINT master_partnership_members_source_check CHECK (length(btrim(source_account_id)) > 0),
  CONSTRAINT master_partnership_members_name_check CHECK (length(btrim(display_name)) > 0)
);
CREATE UNIQUE INDEX IF NOT EXISTS master_partnership_members_namespace_unique
  ON master_partnership_members(country_code, issuer_host, source_account_id);
CREATE INDEX IF NOT EXISTS master_partnership_members_country_idx
  ON master_partnership_members(country_code);

CREATE TABLE IF NOT EXISTS master_partnerships (
  id SERIAL PRIMARY KEY,
  inviter_id INTEGER NOT NULL REFERENCES master_partnership_members(id) ON DELETE CASCADE,
  invitee_id INTEGER REFERENCES master_partnership_members(id) ON DELETE CASCADE,
  invite_contact VARCHAR(255) NOT NULL,
  status master_partnership_status NOT NULL DEFAULT 'pending',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  accepted_at TIMESTAMPTZ,
  CONSTRAINT master_partnerships_no_self_check CHECK (invitee_id IS NULL OR inviter_id <> invitee_id),
  CONSTRAINT master_partnerships_contact_check CHECK (length(btrim(invite_contact)) BETWEEN 1 AND 255),
  CONSTRAINT master_partnerships_acceptance_check CHECK (
    (status = 'accepted' AND invitee_id IS NOT NULL AND accepted_at IS NOT NULL)
    OR (status <> 'accepted' AND accepted_at IS NULL)
  )
);
CREATE INDEX IF NOT EXISTS master_partnerships_incoming_idx ON master_partnerships(invitee_id, status);
CREATE INDEX IF NOT EXISTS master_partnerships_outgoing_idx ON master_partnerships(inviter_id, status);
CREATE UNIQUE INDEX IF NOT EXISTS master_partnerships_pending_contact_unique
  ON master_partnerships(inviter_id, lower(btrim(invite_contact))) WHERE status = 'pending';
CREATE UNIQUE INDEX IF NOT EXISTS master_partnerships_active_pair_unique
  ON master_partnerships(least(inviter_id, invitee_id), greatest(inviter_id, invitee_id))
  WHERE invitee_id IS NOT NULL AND status IN ('pending', 'accepted');

-- Known sister products: register only, never activate or modify an existing country.
INSERT INTO platform_countries
  (code, name_local, name_hu, name_en, flag_emoji, script, platform, url_path, is_active, sort_order)
VALUES
  ('pl', 'Polska', 'Lengyelország', 'Poland', '🇵🇱', 'latin', 'dobrymistrz', '/', FALSE, 110),
  ('ro', 'România', 'Románia', 'Romania', '🇷🇴', 'latin', 'masterbun', '/', FALSE, 120),
  ('it', 'Italia', 'Olaszország', 'Italy', '🇮🇹', 'latin', 'mastrolavoro', '/', FALSE, 130)
ON CONFLICT (code) DO NOTHING;
COMMIT;
