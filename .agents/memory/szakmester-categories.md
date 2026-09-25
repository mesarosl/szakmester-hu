---
name: Szakmester categories shared source
description: Where category data lives, how many, and which components import from it
---

## Rule
Do not assume the shared frontend category list, exported live categories, SEO category pages and PHP-admin edits agree. The previous one-source assumption became stale; inspect each surface before a category change and reconcile them only after approval.

**Why:** The live export and frontend list have materially different category sets; the admin writes an export file that may be overwritten on deploy. Treating any one as authoritative without reconciliation risks silently losing or duplicating categories.

**How to apply:** For category work, compare the current lists, agree on names/groups/icons/slugs with the owner first, then design one durable source that feeds registration, search, SEO and admin publishing. Do not run a seed/export or overwrite Loopia categories as a shortcut.

## Approved grouping and catalogue
Keep exactly three top-level groups: house/home, car/vehicle, and other services. The approved baseline was alphabetically arranged, but display order must follow the admin's numeric "Sorrend" within each group, ascending (older category first on a tie). Tourism, hairdressing, animal hotels and grave care belong to Other. The owner expressly approved the full 152-item baseline catalogue and its publication on 2026-09-25. This approval does not automatically cover future additions, renames or regrouping.

**Why:** The owner expressly chose the three groups and approved the specific list, then reported that changing order numbers failed to move categories and explicitly asked for numeric reordering. They require discussion before further editorial category changes.

**How to apply:** Preserve the approved baseline list unless the owner asks to change it. Treat admin-provided numbers—not the original ABC list—as the current display-order control in both the admin and public site. Discuss new additions and deduplications within the three buckets first and seek explicit approval of subsequent editorial changes before publishing them.

## Live URL identifier compatibility
Accept existing path-safe category identifiers even when they end in a hyphen; do not silently rewrite published identifiers while fixing admin validation.

**Why:** Historical admin edits generated trailing-hyphen identifiers from accented Hungarian input. Rejecting those otherwise safe identifiers made the entire public category catalogue disappear, not just the affected categories.

**How to apply:** Check validation changes against the current Loopia catalogue before deployment. Clean new identifiers at save time, but preserve old identifiers and their links until an approved redirect or migration exists.
