# Approved public member parity

Six operating sites, twelve countries. Italy is excluded.

| Site | Countries | Public source |
|---|---|---|
| szakmester.hu | HU | public-workers.php; map-master-search.php |
| fachmeister.eu | AT, DE | public-member-listings.php; country-scoped approved exports |
| mojmajstor.eu | HR, RS Latin/Cyrillic, SI, BA, ME, MK | Same country-isolated wrapper |
| masterbun.ro | RO | Single-country approved exports and active approved registrations |
| dobrymistrz.pl | PL | Same single-country contract |
| werkbijons.eu | NL | Same single-country contract |

The additive UI has desired/experience filters, complete public profile dialogs and newest approved home sections. Demonstration cards remain explicitly fictional and never enter the genuine member feed. Menus, content and existing approval stores are preserved.

Admin approval, publication consent and active packages where required remain authoritative. Pending/private records are not published to populate an empty feed. RO/PL/NL currently report approval-export-not-initialized; this is not proof of a working registration-to-approval chain.

Commands:
- `php scripts/public-member-parity/server-tests.php`: synthetic privacy/filter/projection fixtures, no real account changes.
- `node scripts/public-member-parity/publish.cjs`: guarded code-only FTPS release, no data-store writes.
- `node scripts/public-member-parity/check.cjs`: read-only live public API/module parity checks; aggregate-only report.
- `node scripts/public-member-parity/check.cjs --daily`: repeat every 24 hours while the workspace process runs. Not a guaranteed always-on production cron.

Canonical shared PHP modules are supplied by the targeted publisher from Fachmeister. Future full/static builds must preserve these standalone dependencies and the loader; an artifact-only frontend build is not the complete PHP server release.
