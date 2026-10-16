---
name: Print clone and CSS layer boundaries
description: Tailwind's important hidden rule can keep a supposedly print-revealed clone invisible.
---

For a print-only profile clone, hide it with a dedicated CSS selector, not the HTML `hidden` attribute.

**Why:** Tailwind's layered `[hidden] { display: none !important }` beat an unlayered print rule despite its higher selector specificity, producing an empty print view.

**How to apply:** Remove `hidden` from the clone, give its own screen-only hiding rule, and verify the actual computed print display and generated PDF. Selector specificity alone does not resolve important declarations across CSS layers.
