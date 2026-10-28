---
name: Chromium browser testing targets
description: Browser discovery can include extension targets before actual application pages.
---

Select a real page target explicitly when testing through Chromium's debugging protocol; discovery order is not reliable.

**Why:** The workspace Chromium can start extension background pages automatically, ahead of the blank browser tab. Navigating that background target does not exercise the application.

**How to apply:** When a browser test stays on a browser-internal or extension URL despite successful application requests, verify the target type before investigating application routing.

Verify the executing frontend version in a fresh document after publishing changed assets; a successful server readback does not establish which code an already-open SPA is running.

**Why:** Same-document navigation can retain previous globals and event handlers after the server files have changed, producing misleading UI and interaction results.

**How to apply:** Separate checks of the deployed bytes from checks of the running page. Use a new document and confirm its loaded asset version before diagnosing an apparent deployment regression.
