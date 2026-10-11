# Central shop catalog: approved 210-category append-only seeder

The owner's latest supplied list is authoritative for this import, not the
earlier proposed workwear breakdown. It contains **100 RENTAL + 110 SALE**
categories in ten main blocks. All names are preserved verbatim in uppercase,
including unusual spellings. Main blocks are metadata on the leaf rows, not
ten extra rows: the imported pack contains exactly 210 synchronized records.

## Safety and data format

`approved-210.json` is the complete source pack.
`ShopProductGroupSeeder::dictionary()` exposes its flattened dictionary:
`seed_key`, `name`, `transaction_type`, `main_block`, `sort_order`.
Each approved sequence number has a stable uppercase `SHOP210_001` … `SHOP210_210` key.
These keys are not primary IDs; existing primary IDs are never reset.

The seeder accepts an explicitly provided, verified **primary Szakmester**
PDO connection. It never picks a database from the visitor's host, silently
uses development SQL, or creates satellite copies. MySQL and PostgreSQL are
supported without converting an existing store or changing login schemas.

It may create the missing `shop_product_groups` dictionary table. If an existing
table lacks the expected columns or unique seed key, it fails instead of
altering or guessing the live schema. Compare the actual live columns before
applying; adapt with an explicitly reviewed mapping if necessary.

The importer uses parameterized INSERTs, an import lock, a data transaction,
full post-insert field comparison and existing-row preservation checks.
A repeated identical import adds zero rows. A conflicting existing seeded
value fails and rolls back all inserts rather than overwriting an owner edit.
Unrelated existing categories remain. “Exactly 210” describes this pack,
not the total size of a table that already contains other approved categories.

MySQL schema creation is separate from the data transaction because its DDL
commits implicitly. On a failed first import an empty new dictionary table may
remain; no partial category pack is committed.

## Commands

```sh
php scripts/shop-catalog/run-seed.php --validate
php scripts/shop-catalog/tests.php --development-integration
```

After the **external production** primary connection and live table mapping
have been verified, a private owner-controlled PHP bootstrap returning the
existing PDO connection can be supplied explicitly:

```sh
php scripts/shop-catalog/run-seed.php --apply szakmester.hu \
  --connection-file /absolute/private/verified-central-pdo.php
```

The apply command is CLI-only. Do not upload the runner as a public web endpoint,
embed credentials in it, or run it against Replit-managed production SQL.
The integration test uses only a disposable development schema and removes it.
No app-startup or deployment hook executes this import automatically.

## Live verification and current limitation

`probe-live.mjs` reads the saved connection on the primary Loopia host behind a
one-use temporary inspection endpoint. It checks that anonymous requests are
denied, returns no credentials or user data, verifies protected configuration
and login-file hashes remain unchanged, and removes the inspection endpoint.

The latest live inspection found no saved database configuration. An independent
read-only connection check using the available secure configuration failed at
DNS resolution. **No production category rows have been inserted, and no
production schema has been changed.** JSON here is a seeder input, not a
replacement production datastore.

The subsequent broader audit also inspected the accessible primary-domain
PHP/configuration files and private configuration locations, and checked
common database environment keys inside the live PHP runtime without
returning values. No additional configured primary SQL connection was found.
The live content/account modules inspected use private file storage; the
workspace PostgreSQL connection is a separate development connection.
Replit reports no published deployment or managed production database.
These findings describe the accessible application configuration, not proof
that the hosting account has no separately provisioned database in its control panel.

Do not claim production completion until a successful primary-host SQL import
and a subsequent full 210-row readback are available.
