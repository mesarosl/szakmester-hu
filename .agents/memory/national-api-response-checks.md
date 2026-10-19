---
name: National-site API availability checks
description: Static national hosting can return the homepage for missing API routes; frontend and backend availability are separate.
---

National-site API availability must not be inferred from HTTP 200 alone or from whether a registration form is visible. A missing PHP route can return a 200 HTML homepage; conversely, a country can have a JSON account service even when its new frontend preparation form is not connected.

**Why:** Anonymous live checks found HTML responses on account-service routes for some national domains, while a Romanian master service returned JSON despite an unconnected preparation interface.

**How to apply:** Check response type and the expected API contract, then separately verify authorized registration, persistence and email delivery when that work is permitted. A JSON status response does not prove a completed registration or delivery. Keep working country services intact during frontend-only fixes.

Registration checks must include a fresh browser session, not only sequential API requests with a manually maintained cookie jar.

**Why:** Sequential API account creation and actual mail delivery passed while an initial browser submission received a security rejection; reopening the same flow later succeeded. Overlapping requests alone did not establish the underlying cause.

**How to apply:** Verify the email-link-to-authenticated-account transition with fresh cookies and retain sanitized response codes. Distinguish verified account creation from later company-data attestation and public-profile submission; do not falsely attest synthetic business records in production.

A private-editor save and an unknown-public-ID 404 do not verify the positive approved-public-profile path. Disposable test storage must follow the full real approval schema, and the test must call the real public endpoint.

**Why:** Private save/reload passed while an incomplete synthetic approval store blocked the public response; a positive approval case also exposed a mistaken assumption about the storage callback's result envelope.

**How to apply:** For public/private projection changes, test one valid active approved snapshot through the actual endpoint, inspect the rendered public DTO for private-field omission, and confirm a subsequent private edit does not alter that snapshot. Keep all synthetic stores outside production.
