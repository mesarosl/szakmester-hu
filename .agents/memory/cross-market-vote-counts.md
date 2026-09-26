---
name: Shared expansion poll counts
description: Why public country-vote counts must come from persistent server storage rather than static browser mocks.
---

For expansion polls, count and deduplicate votes on the live server and return the server's tally to every visitor. A static build's fetch interceptor can silently answer the vote request from each browser's localStorage even when a working PHP endpoint exists.

**Why:** This caused every visitor to see their own single vote instead of the total. Past browser-local votes cannot be reconstructed into a reliable shared tally after the fact.

**How to apply:** When adding polls to sister markets, verify the published JS does not intercept vote requests, that the live API responds with the shared tally, and that updates remain in protected live storage rather than a static deployment snapshot.