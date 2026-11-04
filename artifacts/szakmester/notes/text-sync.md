# Szakmester HU editorial text versions

This feature is limited to the Hungarian site's existing public/editorial
content. The existing JSON files remain authoritative; version metadata and
history live in the existing private `public/admin-data/` directory as
`.text-sync-state.json`, `.text-sync.lock`, and a recoverable
`.text-sync-journal.json`. No SQL connection, database schema, JWT, API secret,
credential, or second content registry is introduced. Never deploy until the
live `admin-data/` protection and native admin guard are verified.

## Native PHP endpoints (primary supported integration)

- The authenticated HU admin navigation links to
  `https://www.szakmester.hu/php/text-sync-admin.php`, where an owner can read
  current text, inspect retained versions/provenance and restore a prior value.
  Restore confirms in-browser and appends a new version; no new menu redesign.
- `GET https://www.szakmester.hu/php/db-save-sync.php` returns the allowlisted
  text inventory and the existing cookie-bound action CSRF token. Add
  `?element_id=...` to return one current value and its complete retained
  version history.
- `POST https://www.szakmester.hu/php/db-save-sync.php` saves a text value.
- `POST https://www.szakmester.hu/php/db-rollback-sync.php` restores a prior
  value as a **new increasing version**.
- POST JSON requests include the browser's existing `sz_adm4` cookie
  automatically and send the CSRF value from the authenticated same-origin GET
  in `X-Admin-CSRF`. GET/POST calls require the canonical HTTPS Szakmester origin.
- Same-origin browser `fetch()` GETs may omit `Origin`; the PHP endpoint accepts
  that only with `Sec-Fetch-Site: same-origin` and an HTTPS canonical-host
  `Referer` whose path is under `/admin/`. POST never uses the Referer fallback.
- PHP verifies the native Szakmester main-admin identity and any configured
  ADRIAGROUP native guard. Missing/invalid credentials, a missing required
  guard, wrong role, bad CSRF, or unavailable private store fails closed. The
  history/rollback page and direct save/restore API are main-admin-only.

IDs use `store:record:field`; nested article sections use a field such as
`sections.0.heading`. The runtime registry is explicit and derives IDs only
from existing records/fields:

- `site-config`: approved public contact/header/info-strip strings, slide text,
  and homeHero text/compact labels. HomeHero writes preserve all other entries.
- `articles`: title, subtitle, excerpt, body and section heading/body/link label.
- `news`: title, body and link label (including unpublished editorial drafts).
- `banners`: visible title/body, studio copy, accessible alt text and SEO copy.
- `category-pages`: existing category editorial/SEO descriptions.
- `subcategories`: existing public name, description and SEO text.
- `pricing`: the existing four-plan form's visible name, description, feature
  lines and SEO title/description. The `slug` is a structural route key and
  `price` is monetary data; neither is writable.
- `settings`: site name, tagline and footer note.

The category manager can also edit category structure, translated labels and
category-page copy across multiple catalogues/locales. The registry includes
only the existing HU `category-pages.json` and `subcategories.json` text fields;
it does not rewrite category structure, translated/category labels, worker
catalogues or other country stores. Existing writes to registered page text are
detected as out-of-band changes on the next inventory/history read.

The native admin's existing `readJson`/write helpers and banner/subcategory
writers use request-local file hashes and the same lock for covered stores.
Existing article/news/category permissions for native moderators are still
checked by the existing HU admin permission functions for ordinary form saves;
their verified username (not token) is recorded as actor. The history/rollback
tool does not grant moderators new write permissions.
Stale admin forms receive an explicit 409 instead of a success page. Direct
out-of-band file changes are detected by hash and reconciled on the next
authenticated inventory read; stale save/rollback requests receive 409.
Transactions use a private write-ahead journal and atomic per-file replacement.
If a request is interrupted between file replacements, the next request either
completes the journal when all bytes are still at a known before/after hash or
fails closed for manual comparison. This is crash-recoverable, not an assertion
that separate files are simultaneously observable as one filesystem atomic.

Every archived value records the verified actor class/identifier (never the
cookie or token), UTC timestamp, operation (`legacy-admin`, `save`, `rollback`,
or `external`), source version and, for rollback, target version. History is
retained without a silent cap.

## Replit Node adapter

`artifacts/api-server/src/routes/szakmester-text-sync.ts` is mounted at
`/api/admin/szakmester/text-sync` in the Replit API server. It is a fixed-URL,
cookie/CSRF-preserving pass-through to the PHP endpoints above; it does not
reuse the shared Szakmester sister-site admin middleware or create an
authorization bridge. The PHP endpoints remain the authority.
The adapter allows bounded responses up to 5 MiB for a real content inventory;
larger retained histories return an explicit upstream-size error.

This Node adapter is **not** a production SSO or a demonstrated same-origin
route. The Replit preview/browser cannot send the host-only HttpOnly `sz_adm4`
cookie to a different Replit/API origin. A browser Node flow is supported only
if a separately verified same-origin routing layer forwards the native cookie
and action CSRF header; no such production route is configured here. Without
that, Node requests fail closed and the native same-origin PHP endpoints are
the working integration.

## Deliberate exclusions

This does not edit user/master/worker/job profiles, email/contact PII, moderator
accounts, authentication/credentials, private notes, monetary amounts/billing
terms,
media/URLs/record metadata, or cross-country data. The repository's HU admin
does not expose a verified editor for legal/help source text, so deploy-owned
legal/help files are not writable by this tool. Whole-record create/delete,
media restoration, and arbitrary paths/HTML execution are not exposed. Text is
bounded by the existing field constraints and the 20,000 UTF-8-byte request
limit; an older retained value exceeding the current field limit cannot be
restored through this endpoint.
