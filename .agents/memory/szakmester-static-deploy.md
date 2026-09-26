---
name: Szakmester static deploy
description: Production uses a static hash-routed bundle on Loopia; protect mutable live data during updates.
---

Use the static build, not the normal development build, for Loopia. Routine UI/PHP updates must upload only the changed assets, entry page, and changed PHP handlers; do not use a recursive upload that replaces live JSON files.

**Why:** Loopia serves an Apache/PHP site with hash routing. Its admin-managed category catalogue and user listings can be newer than local snapshots, so copying the local data directory can undo live edits or restore old examples.

**How to apply:** Build with the static Vite configuration, check the resulting entry page uses the static JavaScript bundle, upload the entry page last, and compare live category/listing counts before and after. Preserve live admin data unless a deliberate merge or approved migration requires changing it.

The normal app and the Loopia static bundle resolve their API client imports differently. A normal TypeScript check can miss an export that the static bundle needs.

**Why:** A shared profile change passed the normal type check but initially failed only in the Loopia static build because the static client lacked a matching export.

**How to apply:** After adding any API-client import to a shared page, ensure both client implementations provide it and verify the static build before uploading.