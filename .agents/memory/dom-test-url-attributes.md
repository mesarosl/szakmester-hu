---
name: Encoded URL assertions in DOM tests
description: Linkedom can report double-escaped percent sequences through anchor.href.
---

In Linkedom URL serialization tests, compare `getAttribute("href")` for deliberately encoded profile identifiers.

**Why:** The anchor's raw attribute contained the correct encoded colon, but its `href` getter double-escaped the percent character. Treating this as a production URL bug would incorrectly modify working browser links.

**How to apply:** Check the raw attribute and, when needed, a real browser before changing application URL encoding.

## Isolate VM fixtures

Use a plain, per-scenario `window` object when running application scripts in a VM; keep the Linkedom document and Element type separate. Supply a full location including origin, not only hostname and pathname.

**Why:** Linkedom's window proxy can share initialization flags between documents, causing later scenarios to skip initialization. An incomplete origin also makes valid same-origin links fail matching. Both can look like application regressions.

**How to apply:** Reuse the established isolated VM setup. Compare DOM node counts or attributes instead of formatting entire DOM objects in failed assertions.
