---
name: Native registration security policy
description: Preserve nonce-based styles and distinguish native PHP production checks from Vite previews.
---

Keep the strict native registration CSP. Shared scripts that create styles on that page must inherit its per-response style nonce before inserting the style element; do not add unsafe-inline as a workaround.

**Why:** A shared public counter worked on normal pages but its styling was rejected on the stricter registration page. This is a styling failure, not evidence that account creation failed.

**How to apply:** When shared dynamic styles change, check both nonce-bearing and ordinary pages. Separate expected authentication/validation rejections from actual failed assets; do not infer missing URLs from console status alone.

Vite does not execute native PHP pages. A direct PHP URL in the development preview can display source rather than the live form.

**Why:** A preview capture of the native registration path displayed PHP source, while the production URL correctly rendered the form.

**How to apply:** Verify native production journeys against the live domain. Do not claim native-preview parity from a healthy SPA or a running API workflow.
