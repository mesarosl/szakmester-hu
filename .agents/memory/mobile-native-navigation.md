---
name: Élő mobilmenük ellenőrzése
description: Látható, mégis lefagyó mobilgombok és egyszerre jelen levő, eltérő országú rejtett menük.
---

A mobilmenüt tényleges megnyitással és a natív kategóriaoldalra navigálva kell igazolni; egy látható, engedélyezett gomb képernyőképe nem elég.

**Why:** Az éles magyar oldalon a 44 px-es, nem takart gomb kattintása blokkolta a böngésző eseménykezelését. Az önálló menü megnyitása és a magyar kategóriaoldalra navigálás már sikerült, teljes React-fejléc-újrarajzolás nélkül.

**How to apply:** A valódi natív fejléc útvonalait őrizd meg. A javításnál ne hozd vissza a teljes fejlécet újrarajzoló mobilkattintást pusztán azért, mert a gomb jól látszik.

Az első dokumentumbeli vagy rejtett menü nem feltétlenül az aktuális ország menüje.

**Why:** Német országváltás után az osztrák menü rejtett példánya továbbra is jelen volt. A testvéroldalak eltérő gombokat és országneves útvonalakat is használnak; egy magyar szelektor nem igazolja az összes ország működését.

**How to apply:** Az aktuális ország útvonalait és az aktív fejlécet részesítsd előnyben. A szerb latin/cirill mód a javított gomb és bezárási felirat nyelvére is vonatkozzon. Rejtett régi linkeket ne tévessz össze a ténylegesen megnyitott menüvel.

A kattinthatósági vagy stabilitási időtúllépés önmagában nem bizonyít böngésző-lefagyást. Az országos gomb vezérlőneve sem feltétlenül tartalmazza a „mobile” vagy „navigation” szót.

**Why:** A boszniai menü látható volt, de a kategórialink kattintása stabilitási ellenőrzésen elakadt. A valódi helyi vezérlő felismerése és az izolált menü egyetlen látható linkje működött a következő ellenőrzésen.

**How to apply:** Az aktív gomb tényleges aria-controls értékét, a hozzá tartozó megnyitott panelt és a link egyediségét vizsgáld. Ne kerüld meg kényszerített kattintással az eseménykezelési hibát.
