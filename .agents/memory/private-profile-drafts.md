---
name: Private profile drafts
description: Optional phone intervals must stay empty, and storing contact details privately must not imply public-display consent.
---

Keep unspecified optional availability intervals empty across rendering, saving and reloading. Do not insert sample business hours into absent slots.

**Why:** An explicit single interval was displayed with an additional default afternoon interval after reload, causing a false overlap and blocking a subsequent contact save.

**How to apply:** Check both the actual stored schedule and the editor after rerender/reload. Test one interval per day as well as two disjoint intervals and intentional overlap rejection.

Private contact storage is distinct from permission to display the contact publicly. A private save must not force a public-consent checkbox on.

**Why:** The backend could safely store nonconsented contacts and remove them from public projections, but an extra frontend check blocked the legitimate private save.

**How to apply:** Preserve the per-country public-consent filter and approval boundary; verify nonconsented contacts and the private birth date never enter the public projection.
