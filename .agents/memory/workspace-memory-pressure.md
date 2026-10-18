---
name: Többalkalmazásos környezet memóriahiánya
description: A sok alkalmazás nyelvi indexelése a Node indulása előtt is megakaszthatja a parancsokat.
---

Ebben a sokalkalmazásos munkaterületben a nyelvi indexelő nagy memóriaigénye miatt egyszerű Node-parancsok is indulás előtt megakadhatnak.

**Why:** A szintaktikai ellenőrzés és az FTPS-előkészítés kimenet nélkül időtúllépést adott, miközben a RAM szinte teljesen elfogyott; az indexelő átmeneti újraindítása után ugyanazok a parancsok azonnal működtek.

**How to apply:** Több, egymástól független egyszerű parancs kimenet nélküli elakadása esetén előbb ellenőrizd a memóriahelyzetet és a legnagyobb fogyasztókat. Ne módosíts alkalmazáskódot vagy feltöltési beállításokat pusztán ilyen időtúllépés miatt; ne állíts le kapcsolódó termékeket találomra.

A böngészős ellenőrzés környezeti megszakadásakor a képernyőszerver és
a videórögzítő memóriaigényét is vizsgáld, ne csak az alkalmazást.

**Why:** Egy élő oldalas audit közben a képernyőszerver és a rögzítő
együttesen jelentős memóriát foglalt, a böngészős munkamenet többször
megszakadt, miközben a külső éles oldal helyes HTTP-válaszokat adott.

**How to apply:** A tesztkörnyezet összeomlását ne jelentsd weboldalhibának.
Ha a megszakadt teszt nem folytatható megbízhatóan, használj egyszerűbb,
videórögzítés nélküli fej nélküli böngészőt és olvasási HTTP-próbákat;
a sikeres és a nem lefedett lépéseket külön dokumentáld.