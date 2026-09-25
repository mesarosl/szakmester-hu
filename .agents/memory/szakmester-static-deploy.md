---
name: Szakmester static deploy
description: Production uses a static hash-routed bundle on Loopia; protect mutable live data during updates.
---

Use the static build, not the normal development build, for Loopia. Routine UI/PHP updates must upload only the changed assets, entry page, and changed PHP handlers; do not use a recursive upload that replaces live JSON files.

**Why:** Loopia serves an Apache/PHP site with hash routing. Its admin-managed category catalogue and user listings can be newer than local snapshots, so copying the local data directory can undo live edits or restore old examples.

**How to apply:** Build with the static Vite configuration, check the resulting entry page uses the static JavaScript bundle, upload the entry page last, and compare live category/listing counts before and after. Preserve live admin data unless a deliberate merge or approved migration requires changing it.