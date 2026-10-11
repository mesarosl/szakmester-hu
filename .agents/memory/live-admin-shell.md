---
name: Élő adminhéj ellenőrzése
description: Miért kell a közös szerkesztők valódi adminhéját és cookie/munkamenet-életciklusát külön ellenőrizni
---

Az admin PHP több teljes HTML-sablont is tartalmazhat: az utolsó `</body>` lehet a belépési ág vége, nem a belépés utáni felületé.

**Why:** A közös számlázási panel forrása felkerült, de belépés után nem jelent meg, mert a belépési sablonágba került.

**How to apply:** Új adminblokkot a tényleges szerepkörös/tabos renderelési ágba illessz; az éles, bejelentkezett HTML-ben is ellenőrizd, ne csak a fájlban vagy az API-n.

Az országos admin belépője átirányíthat egy `/admin/<ország>/` wrapperre.
A saját fület az átirányításkor meg kell őrizni; az eszközök és CSS relatív
útját a valódi wrapper mélységéhez kell igazítani.

**Why:** A gyökér-adminra küldött POST nem jutott el a német/szerb
hitelesítéshez; a gyökérben működő `../assets` a wrapperből hibás helyre mutatott.

**How to apply:** Előbb ellenőrizd a tényleges belépő átirányítását, majd a
wrapper URL-jében oldd fel és kérd le a natív letöltéseket. Ne állíts sikeres
éles belépést egy puszta 302 válaszból.

A közös szerkesztő funkcionális tesztje használhat izolált PHP-harness-t, de a mobilnézetet a tényleges, bejelentkezés mögötti országos adminhéjban is ellenőrizni kell. A szülő fix oldalsó navigációjától függetlenül a kreatív a rendelkezésre álló konténerszélességhez igazodjon, ne csak a viewporthoz.

**Why:** az izolált szerkesztő működött, miközben az éles admin szülőelrendezése mobilon majdnem teljesen összenyomta. A videószövegnek emellett a Grid alapértelmezett minimális tartalomszélessége is okozhat levágást.

**How to apply:** a valódi bejelentkezett oldalon, tartalommentés nélkül mérj szerkesztő- és szövegszélességet, ellenőrizd a vízszintes túlcsordulást. Mobilos javításnál a meglévő navigáció összes eleme maradjon hozzáférhető; csak az érintett fül héját változtasd.

A szerkesztő CSRF-munkamenete bármilyen HTML-kimenet előtt induljon. Egy későn beillesztett PHP-modul vagy egy munkamenetet indító függvény puszta létezése nem bizonyítja, hogy a szükséges cookie időben kiadható.

**Why:** egy izolált harness korai munkamenet-indítása elfedheti, hogy az éles admin később tölti be a modult. A Loopia-n a feltöltött PHP változása és a kiszolgált változat rövid ideig eltérhet.

**How to apply:** a valódi bejelentkezett GET-válaszon ellenőrizd az új szerkesztőt, a munkamenetcookie megmaradását, az újratöltéskor stabil CSRF-t és a PHP-figyelmeztetések hiányát. Ehhez nincs szükség éles hirdetés létrehozására.

Az egységes országos adminfelület nem jelentheti az országos PHP-kezelők vak lecserélését a magyar változatra. A közös menükeret és fordítás önmagában nem bizonyít funkcióegyezést.

**Why:** Az élő országos adminok eltérnek a helyi forrásoktól és egymástól; egyes országos kezelők külön, erősebb jogosultsági, kategória- és jóváhagyási őrökkel dolgoznak.

**How to apply:** Az aktuális élő kezelőkre célzottan építsd rá a közös UI-t. A hiányzó műveleteket országonkénti tárolással és tényleges nyilvános felhasználással kösd be; ne kínálj működés nélküli menüpontot, és ne nevezd teljes egységesítésnek a keret elkészültét.

Az interceptált szerkesztő API sikeres válasza és az akadálymentesítési pillanatkép találatszáma önmagában nem bizonyít működő böngészős szerkesztést. Eltérő képernyőkép vagy elakadó DOM-ellenőrzés mellett a CRUD-teszt nem tekinthető teljesítettnek.

**Why:** A tesztböngésző külön adatmásolatot használó ellenőrzésén az elérhető API és a látszólag betöltött akadálymentesítési állapot ellenére a képernyőkép és a DOM-ellenőrzés nem volt összhangban. A valódi okot nem sikerült igazolni.

**How to apply:** A hitelesítést és a tiltott kérések elutasítását valós éles lekérésekkel ellenőrizd; a szerkesztési próbákat külön adatmásolaton végezd. Bizonytalan böngészőállapotból ne írj éles adatot, és külön jelezd, ha csak a backend ellenőrzése sikerült.