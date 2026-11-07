---
name: Országos kategóriaazonosítás
description: Helyi kategóriahivatkozások egyeztetése és a keresés által eltávolított listák kezelése.
---

A helyi kategóriahivatkozásból nem szabad általánosan számszerű azonosítót feltételezni. Az egyeztetésben az eredeti helyi fordításokat és a jóváhagyott kanonikus hivatkozásokat is használni kell.

**Why:** A német–osztrák és a balkáni alkalmazás eltérő URL-formátumot használ; a csak számszerű utótagra támaszkodó egyeztetés egyikben működött, a másikban nem.

**How to apply:** Az aktív kategóriaazonosság központi referencia maradjon; a helyi fordítási kulcsok csak a megjelenített elemek azonosítását segítsék, ne önálló kategória-hierarchiát hozzanak létre.

Az élő, jóváhagyott kategóriaslugot ne igazítsd automatikusan egy szigorúbb, idealizált URL-formátumhoz.

**Why:** A tárolt magyar kategóriacímek között kötőjelre végződő is előfordul; a csak két szó közötti kötőjelet engedő ellenőrzés működő katalógusbejegyzéseket zárhat ki. A név vagy az URL átírása külön tulajdonosi jóváhagyást igényel.

**How to apply:** Az útvonal és az oldaltérkép ugyanazt a tényleges katalógusértéket fogadja el; a biztonságos karakterellenőrzést pontos katalógustalálattal egészítsd ki, ne néma átnevezéssel.

Azonos helyi név több külön kategória fordítása is lehet; a látható cím nem egyedi azonosító.

**Why:** Több balkáni fordítás két külön szakmát ugyanazzal a címkével jelöl. A névre keresett első találat a második szakma azonosítóját elfedte.

**How to apply:** A forrásazonosságot és az eredeti sorrendet őrizd meg, az azonos nevű rekordokat ne vond össze. A fordításnál a ténylegesen renderelt összes tartalomváltozatot ellenőrizd, ne csak a név és egyetlen hosszú szövegmező fordítását.

A böngészős katalógus és a közvetlen szerveroldali leírás ugyanazt a jóváhagyott fordítást tükrözze.

**Why:** A katalógus fordításának publikálása önmagában nem frissítette a külön tárolt, PHP által renderelt leírásváltozatokat.

**How to apply:** A fordítást minden tényleges fogyasztóhoz vezessük át, az eredeti útvonalak, azonosítók és hierarchia módosítása nélkül. Az index ellenőrzése mellett legalább egy közvetlen szülő- vagy gyermekoldalt is ellenőrizni kell.

A kiegészített kategóriák keresését a tényleges React-újrarenderelés után ellenőrizd, ne csak a bevitel azonnali pillanatában.

**Why:** A natív kereső az üres csoportokkal együtt a kiegészített kártyák szülőjét is eltávolíthatja. Így a DOM-szintű szűrés önmagában nem biztosít működő keresést.

**How to apply:** A natív találatokat és alkategóriákat őrizd meg; a hiányzó kiegészítő találatok saját, újra létrehozható megjelenítést kapjanak. A pontosan ismételt hivatkozások deduplikálása ne rejtse el az egyedi alkategória- vagy régi útvonalakat.

A helyes keresési URL nem igazolja, hogy a kereső ténylegesen szűrt is.

**Why:** A magyar térkép történelmi rövid kategóriaazonosítói eltértek a jóváhagyott katalógus slugjaitól. A helyes URL mellett üresen maradt a kategóriaválasztó, és a teljes hirdetéslista látszott.

**How to apply:** A térképes opciókat az elfogadott katalógus stabil, számszerű azonossága alapján egyeztesd; a régi keresőaliasok támogatását őrizd meg. Ez nem engedély kategóriaátnevezésre vagy meglévő opció törlésére. A tényleges vezérlőértéket és a szűkített találati állapotot is ellenőrizd. A külön, vezérlő nélküli találati nézetnél az URL és a megjelenített szakma vagy üres állapot az igazolás alapja; nem létező vezérlőt ne állíts kiválasztottnak.
