---
name: National-site API availability checks
description: Static national hosting can return the homepage for missing API routes; frontend and backend availability are separate.
---

National-site API availability must not be inferred from HTTP 200 alone or from whether a registration form is visible. A missing PHP route can return a 200 HTML homepage; conversely, a country can have a JSON account service even when its new frontend preparation form is not connected.

**Why:** Anonymous live checks found HTML responses on account-service routes for some national domains, while a Romanian master service returned JSON despite an unconnected preparation interface.

**How to apply:** Check response type and the expected API contract, then separately verify authorized registration, persistence and email delivery when that work is permitted. A JSON status response does not prove a completed registration or delivery. Keep working country services intact during frontend-only fixes.
