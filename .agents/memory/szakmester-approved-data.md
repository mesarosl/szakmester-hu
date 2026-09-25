---
name: Szakmester PHP-admin approval persistence
description: PHP-admin listings have protected approval records that must survive public feed exports.
---

Treat Loopia-approved masters, workers, and jobs as a separate source of truth from Replit database exports. Approval must persist to protected admin-managed storage before a listing is put into the public feed. Never rely only on changing the public JSON.

**Why:** A later FTP export can replace public listings. Without merging protected approvals back, valid listings disappear; without clearing protected or source records, deleted examples return.

**How to apply:** For exports, merge approved records from both sources, and fail closed on approved-job retrieval errors rather than publishing a feed that silently omits them. For a listing purge, inventory the public feed, protected approved/pending lists, and database source; keep a private backup and verify all source counts afterward. Do not put credentials in this memory.