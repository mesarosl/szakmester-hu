---
name: Marketingvideók automatikus pufferelése
description: Miért nem elég önmagában a preload none az automatikus videóletöltések megakadályozására.
---

A teljesítménycélként kért automatikus videópufferelés-tiltást a lejátszási viselkedéssel együtt kell biztosítani. A felhasználó szándékos lejátszásához meg kell hagyni a vezérlést.

**Why:** A böngésző az autoplay esetén felülbírálhatja a preload none-t; így egy látszólag javított marketingvideó továbbra is automatikusan letölthető.

**How to apply:** Új vagy módosított reklámvideónál a preload mellett az autoplay és az automatikus slider-aktiválás viselkedését is ellenőrizd. Ne szüntesd meg a videó megtekintésének lehetőségét.
