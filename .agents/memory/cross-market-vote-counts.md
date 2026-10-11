---
name: Shared expansion poll counts
description: Why public country-vote counts must come from persistent server storage rather than static browser mocks.
---

For expansion polls, count and deduplicate votes on the live server and return the server's tally to every visitor. Sister platforms should use the same shared tally rather than create a separate count per domain. A static build's fetch interceptor can silently answer the vote request from each browser's localStorage even when a working PHP endpoint exists.

**Why:** This caused every visitor to see their own single vote instead of the total. Past browser-local votes cannot be reconstructed into a reliable shared tally after the fact. Separate national polls for identical candidate countries would also divide votes that are meant to express a combined preference.

**How to apply:** When adding polls to sister markets, verify the published JS does not intercept vote requests, that the live API responds with the shared tally across origins, and that updates remain in protected live storage rather than a static deployment snapshot. A country with its own existing platform should not be offered as an expansion candidate on that same country's page.

After migrating a browser-local poll to the shared backend, ignore legacy browser “already voted” flags. Only the server’s returned voted state can establish whether a vote is already recorded.

**Why:** A browser can remember a simulated vote that was never sent to persistent storage. Honoring that flag after migration would prevent the visitor from contributing a real vote, while separate domain flags cannot reliably deduplicate shared votes.

**How to apply:** Hydrate both totals and vote-button state from the shared GET response and confirm submission or duplicate status from POST responses. Do not import simulated counts or legacy flags into the shared results.

This interception risk also applies to public editorial JSON, not just vote APIs.

**Why:** A correctly updated live file can coexist with Hungarian text in the browser when the static application's fetch interceptor substitutes a bundled snapshot. A successful direct HTTP check does not prove that the browser consumed that file.

**How to apply:** Verify the actual browser consumer separately from the endpoint. Public editorial reads must reach the server without the mock interception; do not remove intentional registration pauses or replace authenticated account calls while fixing public reads.