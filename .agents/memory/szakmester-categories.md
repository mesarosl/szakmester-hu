---
name: Szakmester categories shared source
description: Where category data lives, how many, and which components import from it
---

## Rule
Do not assume the shared frontend category list, exported live categories, SEO category pages and PHP-admin edits agree. The previous one-source assumption became stale; inspect each surface before a category change and reconcile them only after approval.

**Why:** The live export and frontend list have materially different category sets; the admin writes an export file that may be overwritten on deploy. Treating any one as authoritative without reconciliation risks silently losing or duplicating categories.

**How to apply:** For category work, compare the current lists, agree on names/groups/icons/slugs with the owner first, then design one durable source that feeds registration, search, SEO and admin publishing. Do not run a seed/export or overwrite Loopia categories as a shortcut.

## Approved grouping and catalogue
Keep exactly three top-level groups: house/home, car/vehicle, and other services. Place subcategories in each group in Hungarian alphabetical order; tourism, hairdressing, animal hotels and grave care belong to Other. The owner expressly approved the full 152-item catalogue and its publication on 2026-09-25. This approval does not automatically cover future additions, renames or regrouping.

**Why:** The owner expressly chose the three groups, later approved the specific list, and requires discussion before further category changes.

**How to apply:** Preserve the approved list unless the owner asks to change it. Discuss new additions and deduplications within the three buckets first and seek explicit approval of subsequent editorial changes before publishing them.
