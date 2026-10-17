---
name: Reszponzív képkivágás ellenőrzése
description: Miért nem bizonyítja a vízszintes görgetés hiánya, hogy a mobilos csempék és feliratok nem vágódnak le.
---

A reszponzív megfelelőséget ne kizárólag a dokumentum `scrollWidth` és a viewport szélességének összevetésével igazold. A szélső képek, menüpontok és feliratok látható határait is ellenőrizd.

**Why:** A szakmester.hu mobilos szakmaképrácsán a szélső csempék és feliratok levágódtak, miközben a teljes oldal nem jelzett vízszintes túlcsordulást. A görgetési teszt emiatt hamis hibátlanságot mutatott.

**How to apply:** Képrács, slider vagy mobilmenü ellenőrzésekor nézd meg a két szélt és a hosszú feliratokat képernyőképen, szükség esetén az elemek befoglaló téglalapját is mérve. A szándékosan részlegesen látható görgetősávot különböztesd meg a nem elérhető, levágott tartalomtól.
