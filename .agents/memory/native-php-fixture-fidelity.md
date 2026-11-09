---
name: Natív PHP-próbák környezethűsége
description: A tesztelő-router és a fájlrendszeri assetek hiánya tévesen üres vagy átirányított űrlapot eredményezhet.
---

A natív PHP-űrlapok próbájában a tényleges belépőfájl azonosságát és a CSS/JS-fájlok fájlrendszeri elérhetőségét is meg kell őrizni; a böngészőből kiszolgált asset-URL önmagában nem elég.

**Why:** A router neve alapján választott regisztrációs kapu másik oldalra irányította a már belépett felhasználót. A lemezen hiányzó, de HTTP-n elérhető stílusok és szkriptek miatt a hash-t készítő kimeneti réteg teljesen üres, mégis 200-as oldalt adott.

**How to apply:** A próbában a tényleges céloldal legyen a `SCRIPT_FILENAME`, és a hash-elt assetek a PHP számára is legyenek elérhetők. A vizsgálat ne csak státuszkódot ellenőrizzen: az elvárt űrlapnak és szerkeszthető mezőknek valóban szerepelniük kell a válaszban.
