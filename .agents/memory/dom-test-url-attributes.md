---
name: Encoded URL assertions in DOM tests
description: Linkedom can report double-escaped percent sequences through anchor.href.
---

In Linkedom URL serialization tests, compare `getAttribute("href")` for deliberately encoded profile identifiers.

**Why:** The anchor's raw attribute contained the correct encoded colon, but its `href` getter double-escaped the percent character. Treating this as a production URL bug would incorrectly modify working browser links.

**How to apply:** Check the raw attribute and, when needed, a real browser before changing application URL encoding.
