---
name: Linkedom fixture isolation
description: Fake browser globals and base URLs need explicit isolation in independent runtime fixtures.
---

Independent Linkedom documents can expose the same custom window properties through their global proxy. A fresh document alone does not isolate a module's window singleton guard. Linkedom also does not supply a usable browser base URI automatically in these fixtures.

**Why:** A successful first HU fixture caused a later native-host fixture to silently skip initialization; an absent base URI also made URL construction fail despite an absolute script URL.

**How to apply:** Explicitly isolate or reset the tested singleton per fixture and provide the intended document base URI. Do not remove a valid production singleton guard to make fake-browser tests pass.
