---
name: Desktop navigation detection
description: Why pointer/hover-only media queries cannot reliably identify desktop previews.
---

Do not make the desktop navigation depend solely on CSS `hover` and `pointer` capabilities. Use viewport width for the desktop layout and a separate handheld/tablet distinction for compact navigation.

**Why:** An external screenshot of the live site at desktop width presented itself without a fine pointer and showed the compact menu, even though a local desktop preview showed the full navigation. A layout that passed the local screenshot therefore failed the live visual check.

**How to apply:** When changing site headers, verify both the local laptop preview and a live desktop screenshot after upload. Keep Android/iOS tablets on the compact menu, including iPadOS devices that identify as Macintosh.