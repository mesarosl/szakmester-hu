-- CENTRAL SZAKMESTER DATABASE ONLY. No satellite schemas or databases.
-- Existing physical table names, IDs, foreign keys and URLs are preserved.
ALTER TABLE szakmester_categories ADD COLUMN IF NOT EXISTS expansion_key text;
ALTER TABLE szakmester_subcategories ADD COLUMN IF NOT EXISTS expansion_key text;
CREATE UNIQUE INDEX IF NOT EXISTS szakmester_categories_expansion_key_unique
  ON szakmester_categories (expansion_key);
CREATE UNIQUE INDEX IF NOT EXISTS szakmester_subcategories_expansion_key_unique
  ON szakmester_subcategories (expansion_key);
