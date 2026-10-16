---
name: Chromium browser testing targets
description: Browser discovery can include extension targets before actual application pages.
---

Select a real page target explicitly when testing through Chromium's debugging protocol; discovery order is not reliable.

**Why:** The workspace Chromium can start extension background pages automatically, ahead of the blank browser tab. Navigating that background target does not exercise the application.

**How to apply:** When a browser test stays on a browser-internal or extension URL despite successful application requests, verify the target type before investigating application routing.
