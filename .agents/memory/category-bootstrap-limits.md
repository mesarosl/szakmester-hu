---
name: Category bootstrap boundaries
description: Keep initial public data small and verify the real PHP response pipeline, not just intercepted browser candidates.
---

Initial page data must be a minimal public rendering projection, not the complete catalogue export.

**Why:** Embedding the approximately 1.8 MB multilingual catalogue passed a browser response-override experiment but made live category responses return HTTP 500 with an empty body. Keeping only picker identity, label, order and icon data restored real HTTP 200. The full public export must remain unchanged for its other consumers.

**How to apply:** Read current protected data without changing it; allowlist initial fields. Verify real HTTP status, nonempty response and rendered identity before accepting performance numbers. An error page's zero CLS is never a successful measurement. Offline HTML overrides bypass the server's response-processing chain.

A clean PHP shutdown diagnostic does not prove output-buffer callbacks succeeded.

**Why:** A shutdown diagnostic recorded status 200 and no last error while the actual response still failed during later output processing.

**How to apply:** Treat the final HTTP response as authoritative. Do not disable protection or globally raise processing limits merely to accommodate an oversized bootstrap.
