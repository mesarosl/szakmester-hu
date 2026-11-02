---
name: Account identity parity
description: Keep legacy and email-registration identity projections aligned and test both real response paths.
---

Identity/privacy fixes must cover both the legacy account entry point and the newer email-registration entry point. Do not assume a shared function name means both requests load the same implementation.

**Why:** The two entry points load separate copies of their basic helpers. Updating and unit-testing one copy still left the other authenticated response offering a private login identifier as a real first name.

**How to apply:** Verify both authenticated response paths after a projection change. Keep actual supplied names intact, and never silently convert a login identifier into a public application name. Avoid a broad authentication refactor during a targeted live repair.
