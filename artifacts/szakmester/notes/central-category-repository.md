# Central-only category pack

The central backend uses the existing PostgreSQL `szakmester_categories` and
`szakmester_subcategories` tables. Table names and existing identifiers are retained.

## Saved source

- `scripts/category-extension/CategorySeeder.php`: central-only transactional import.
- `scripts/category-extension/central-schema.sql`: additive pack-identity columns/indexes.
- `scripts/category-extension/run-central-seed.php`: guarded CLI entry point.
- `scripts/category-extension/CentralCategoryRepository.php` and `CategoryHostLookup.php`:
  central PDO reads with `$_SERVER['HTTP_HOST']` translation selection.
- `artifacts/api-server/src/routes/central-categories.ts`: the same central DB through
  `/api/szakmester/category-repository`, with its contract in `lib/api-spec/openapi.yaml`.

## Verified development state

The approved 80 categories and 41 subcategories were reconciled into the central
backend development database. A second import was safe. Existing table totals
remain 291 categories and 41 subcategories; existing structural/admin values
are checked inside the transaction before commit. Four market requests returned
central data, and an invalid host/locale pairing returned 400.

No category-page, profile, token, satellite database or static landing-page changes
were made by this import. Marketing nodes remain static and must forward to verified
primary-core paths.

## Production boundary

The published Loopia site's existing JSON/PHP readers have NOT been switched to SQL.
Primary production connectivity, live readers/admin write authority and category-path
compatibility need a separately verified release. No satellite database should be
created during that release. Source progress is saved; do not publish automatically.
