---
name: Többalkalmazásos környezet memóriahiánya
description: A sok alkalmazás nyelvi indexelése a Node indulása előtt is megakaszthatja a parancsokat.
---

Ebben a sokalkalmazásos munkaterületben a nyelvi indexelő nagy memóriaigénye miatt egyszerű Node-parancsok is indulás előtt megakadhatnak.

**Why:** A szintaktikai ellenőrzés és az FTPS-előkészítés kimenet nélkül időtúllépést adott, miközben a RAM szinte teljesen elfogyott; az indexelő átmeneti újraindítása után ugyanazok a parancsok azonnal működtek.

**How to apply:** Több, egymástól független egyszerű parancs kimenet nélküli elakadása esetén előbb ellenőrizd a memóriahelyzetet és a legnagyobb fogyasztókat. Ne módosíts alkalmazáskódot vagy feltöltési beállításokat pusztán ilyen időtúllépés miatt; ne állíts le kapcsolódó termékeket találomra.

A képernyőkészítés erőforráshiánynál az egész munkatér kapcsolatát is megszakíthatja, nem csak a böngészőt.

**Why:** Kevés szabad memória mellett a képernyőkészítő szerver levált, és az összes munkafolyamat nem indított állapotba került, miközben a külön Loopia-oldal működött.

**How to apply:** Ilyenkor ne jelentsd az éles oldalt leálltnak és ne indíts újabb böngészőt változatlan feltételekkel. A szükséges helyi előnézeti szolgáltatásokat állítsd helyre, a vizuális próba korlátját pedig külön jelezd.

A böngészős ellenőrzés környezeti megszakadásakor a képernyőszerver és
a videórögzítő memóriaigényét is vizsgáld, ne csak az alkalmazást.

**Why:** Egy élő oldalas audit közben a képernyőszerver és a rögzítő
együttesen jelentős memóriát foglalt, a böngészős munkamenet többször
megszakadt, miközben a külső éles oldal helyes HTTP-válaszokat adott.

**How to apply:** A tesztkörnyezet összeomlását ne jelentsd weboldalhibának.
Ha a megszakadt teszt nem folytatható megbízhatóan, használj egyszerűbb,
videórögzítés nélküli fej nélküli böngészőt és olvasási HTTP-próbákat;
a sikeres és a nem lefedett lépéseket külön dokumentáld.

Ha a videórögzítés nélküli Chromium is összeomlik, ellenőrizd a szabad RAM-ot, mielőtt újabb teljes oldalas böngészőt indítasz.

**Why:** A gyakorlóteszt-javítás előnézeti próbái sikeresek voltak, majd a későbbi éles böngészős ellenőrzésnél a sima Chromium is összeomlott; a munkatérben néhány száz MB szabad memória maradt, miközben az éles fájlok HTTP-ellenőrzése sikeres volt.

**How to apply:** Ne ismételd a nehéz böngészőindítást változatlan erőforráshelyzetben. A pontos éles fájlegyezést és a korábban sikeres megjelenítési próbát külön bizonyítékként kezeld; a befejezetlen teljes éles böngészős kört ne állítsd sikeresnek.

Hosszú, csoportokra bontott böngészős bejárásnál a lezárt mérőböngészők átmeneti profiljai is elfogyaszthatják a munkatér memóriakeretét.

**Why:** A folyamatok mérsékelt RSS-e mellett is több gigabájt megosztott/cache memória gyűlt fel; a saját, már lezárt auditprofilok törlése után a rendelkezésre álló memória néhány száz MB-ról több GB-ra nőtt.

**How to apply:** A RAM és a nyelvi indexelő mellett az audit saját ideiglenes profiljainak összméretét is ellenőrizd. Csoportonként, csak a böngésző bezárása után takaríts; az aktív vagy bizonytalan tulajdonú profilt és a mentett mérési eredményeket hagyd érintetlenül.