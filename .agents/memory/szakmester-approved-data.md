---
name: Szakmester admin-managed data preservation
description: Protected, live admin edits must survive public feed exports and static frontend deployments.
---

Treat Loopia-approved masters, workers, and jobs as a separate source of truth from Replit database exports. Approval must persist to protected admin-managed storage before a listing is put into the public feed. Never rely only on changing the public JSON.

**Why:** A later FTP export can replace public listings. Without merging protected approvals back, valid listings disappear; without clearing protected or source records, deleted examples return.

**How to apply:** For exports, merge approved records from both sources, and fail closed on approved-job retrieval errors rather than publishing a feed that silently omits them. For a listing purge, inventory the public feed, protected approved/pending lists, and database source; keep a private backup and verify all source counts afterward. Do not put credentials in this memory.

For admin-managed display content such as banners, keep the live, protected records authoritative and serve them at runtime instead of baking a snapshot into the static frontend.

**Why:** Admin edits must appear without rebuilding the site, and a later static FTP deployment must not silently replace the latest live content.

**How to apply:** When deploying frontend code, upload only code and assets. Read back, back up, and merge protected live content before changing it; never replace it with a build-time copy.