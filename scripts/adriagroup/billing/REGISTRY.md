# Owner-approved billing registry

The registry is a separate billing ledger in the existing, verified external
Loopia MySQL database. It does **not** replace account/application files and is
not an automatic import of registrations. Explicitly paid master contracts need
a separately verified ingestion/review path; free, gift and demo profiles are
not billable by inference.

- `registry.php`: portable MySQL/PostgreSQL table definitions and country maps.
- `invoice-sql.template.php`: credential-free private connection adapter,
  installed outside `public_html`, using the existing protected PDO factory.
- `provision.php`: explicit additive provisioning, never normal-request DDL.
- `provision-live.cjs --live`: targeted, hash-checked FTPS deployment and
  short-lived token-guarded installer. Preserves category contents and existing
  account files. Excludes the parked Italian website.
- `verify-live.cjs`: owner lists for all active countries, HU/RO native admin
  reads and negative authorization checks. Only login POSTs; no invoice sends.
- `probe-bridge.cjs`: signed list requests from five real country PHP runtimes,
  using each country's existing protected bridge configuration. Removes probes.
- `registry-tests.php` and `tests.php`: disposable PostgreSQL schemas, synthetic
  data, in-memory sender callbacks, no real SMTP.

The ledger starts empty. Approval dates, company details, contract ends and paid
entitlements must come from actual approved contracts, never fabricated defaults.
`billing_type = paid` is independent of package labels; its default is
`not_billable`. The original red/green SMTP-acceptance semantics are unchanged.

The PL/NL native admin-shell integration remains separate from a successful
central list or a successful signed server-side read.
