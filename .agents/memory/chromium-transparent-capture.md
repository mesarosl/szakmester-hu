---
name: Chromium átlátszó nagyfelbontású kimentés
description: A CDP clip.scale megváltoztathatja az alfa-csatornát és a méretet
---

Átlátszó nagyfelbontású exportnál a Chromium CDP-kimentés felbontását
deviceScaleFactor segítségével növeld, és a clip.scale maradjon 1.
A vágási szélesség egész CSS-pixel legyen.

**Why:** A 1-nél nagyobb clip.scale egy ellenőrzött kimentésben RGB-re
lapította az átlátszó hátteret; tört CSS-szélességnél a pixelméret is
eltért a számított céltól. Az alapfelbontású kimentés megőrizte az alfát.

**How to apply:** Közvetlen böngészős kép-exportnál ellenőrizd a tényleges
pixelméretet és alfa-csatornát. DPI-metaadat hozzáadásakor ellenőrizd,
hogy a dekódolt képpontok változatlanok maradtak.

A kiválasztott elem exportját külön, szkriptmentes dokumentumban jelenítsd
meg, az eredeti betűtípussal és számított stílusokkal.

**Why:** A teljes élő oldalból eltávolított tartalom után egy reklámszkript
megfigyelője újra beillesztett egy réteget a logo-only kimentésbe. A
fájlméret-, alfa- és hash-ellenőrzés nem vette észre a vizuális szennyezést.

**How to apply:** A kimentett képet publikálás előtt vizuálisan is ellenőrizd;
a hibátlan HTTP-letöltés nem bizonyítja a kép helyes tartalmát.
