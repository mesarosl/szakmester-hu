---
name: Szakmester PHP-admin approval persistence
description: How approved masters/workers survive FTP deploys — two-file architecture with merge on deploy.
---

## The problem
FTP deploy overwrites `data/masters.json` from Replit DB, losing any masters approved via PHP admin on Loopia.

## Solution (two-source merge)
1. **PHP admin approves mester** → saves to BOTH:
   - `admin-data/approved-masters.json` (protected, never overwritten by FTP)
   - `data/masters.json` (immediate display on live site)
2. **FTP deploy** (dump-szakmester-data.ts):
   - Exports Replit DB → mastersJson
   - Fetches `https://www.szakmester.hu/php/approved-data.php?key=szak2024&type=masters`
   - Merges: skips duplicates by email or name, assigns new IDs
   - Writes merged result to `data/masters.json`, then uploads via FTP
3. **PHP endpoint**: `php/approved-data.php?key=szak2024&type=masters|workers|jobs`
   - Returns `admin-data/approved-masters.json` (or `[]` if not yet created)
   - Protected by secret key `szak2024`

## Why
- `admin-data/` is .htaccess protected (Deny from all) so browsers can't read it directly
- The PHP endpoint serves it selectively with the secret key
- deploy script fetches with 8s timeout, gracefully degrades if site offline

## Files
- `artifacts/szakmester/public/php/approved-data.php` — endpoint
- `artifacts/szakmester/public/admin/index.php` — approve-mester + approve-munkas actions
- `scripts/src/dump-szakmester-data.ts` — fetchApproved() merge logic

## Deletion rule
Deleting a public Loopia listing file alone is not permanent. Cleanup must also remove the originating records from the database export source and any protected PHP-admin approved or pending lists; otherwise the next export or approval can republish them. Keep any single reference example outside the public and approved-list paths.

**Why:** The live site merges independently maintained sources, so a successful-looking public deletion can silently reverse on the next upload.

**How to apply:** Before a user-authorized listing purge, inventory both sources, verify a private rollback copy, then check the live public lists and the source counts afterward. Do not treat category rules as approved just because listings were removed.
