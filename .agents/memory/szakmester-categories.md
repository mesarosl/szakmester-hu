---
name: Szakmester categories shared source
description: Where category data lives, how many, and which components import from it
---

## Rule
Do not assume the shared frontend category list, exported live categories, SEO category pages and PHP-admin edits agree. The previous one-source assumption became stale; inspect each surface before a category change and reconcile them only after approval.

**Why:** The live export and frontend list have materially different category sets; the admin writes an export file that may be overwritten on deploy. Treating any one as authoritative without reconciliation risks silently losing or duplicating categories.

**How to apply:** For category work, compare the current lists, agree on names/groups/icons/slugs with the owner first, then design one durable source that feeds registration, search, SEO and admin publishing. Do not run a seed/export or overwrite Loopia categories as a shortcut.
