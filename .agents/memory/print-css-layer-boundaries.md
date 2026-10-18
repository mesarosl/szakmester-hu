---
name: Print clone and CSS layer boundaries
description: Tailwind's layered important utilities can defeat unlayered important print or page-width fixes.
---

For a print-only profile clone, hide it with a dedicated CSS selector, not the HTML `hidden` attribute.

**Why:** Tailwind's layered `[hidden] { display: none !important }` beat an unlayered print rule despite its higher selector specificity, producing an empty print view.

**How to apply:** Remove `hidden` from the clone, give its own screen-only hiding rule, and verify the actual computed print display and generated PDF. Selector specificity alone does not resolve important declarations across CSS layers.

For intentional public page-width overrides, use an existing early CSS layer when the target is constrained by Tailwind's important utilities.

**Why:** Unlayered full-width rules with `!important` widened most sections but still left the Hungarian header and navigation capped. Increasing specificity outside the layer hierarchy is not the correct general fix.

**How to apply:** Check actual computed widths, not just the presence of an override. Layered important declarations reverse normal layer priority; preserve media-query scope so a desktop correction does not change mobile layouts or private account screens.
