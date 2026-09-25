---
name: Szakmester categories shared source
description: Where category data lives, how many, and which components import from it
---

## Rule
Do not assume the shared frontend category list, exported live categories, SEO category pages and PHP-admin edits agree. The previous one-source assumption became stale; inspect each surface before a category change and reconcile them only after approval.

**Why:** The live export and frontend list have materially different category sets; the admin writes an export file that may be overwritten on deploy. Treating any one as authoritative without reconciliation risks silently losing or duplicating categories.

**How to apply:** For category work, compare the current lists, agree on names/groups/icons/slugs with the owner first, then design one durable source that feeds registration, search, SEO and admin publishing. Do not run a seed/export or overwrite Loopia categories as a shortcut.

## Approved grouping constraint
Keep exactly three top-level groups: house/home, car/vehicle, and other services. Place all proposed subcategories in the relevant group in Hungarian alphabetical order; tourism, hairdressing, animal hotels and grave care belong to Other. The specific subcategory list is not approved merely because the grouping is.

**Why:** The owner expressly chose to retain the three existing groups rather than expand to many thematic top-level groups.

**How to apply:** Research and discuss additions and deduplications in these three buckets first. Seek explicit approval of the complete subcategory list before publishing it or wiring it to registration and admin.
