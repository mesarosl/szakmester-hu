---
name: React és a megjelenítési jelölők tulajdonosa
description: Egérmozgáskor eltűnő stílusok és a képkockák közötti betűméret-váltás megelőzése.
---

Külső megjelenítési kiegészítés ne kizárólag egy React által kezelt elem utólag hozzáadott CSS-osztályától függjön. A React által nem kezelt, tartós adatattribútum is tartsa érvényben ugyanazokat a szabályokat, az eredeti szelektorspecifikusság megtartásával.

**Why:** A slider szüneteltetése és folytatása újraírta a className értékét. A megfigyelő később visszaadta a helyes osztályt, de közben valódi képkockákon a régi, nagyobb betűméret látszott. Az egér infósávra mozgatása ugyanezt a kilépési eseményt váltotta ki. A várakozás utáni végállapot helyes volt, ezért nem mutatta ki a hibát.

**How to apply:** Hover- vagy fókuszállapotot váltó React-elemnél a köztes képkockák számított betűméretét és elrendezését is vizsgáld. A headless böngésző nem feltétlenül jelent finom egérmutatót; biztosítsd, hogy a próba ténylegesen aktiválja a szüneteltetés–folytatás ágat, ne csak az egér koordinátáját mozgassa.
