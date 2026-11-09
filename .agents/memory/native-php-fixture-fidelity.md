---
name: Natív PHP-próbák környezethűsége
description: A tesztelő-router és a fájlrendszeri assetek hiánya tévesen üres vagy átirányított űrlapot eredményezhet.
---

A natív PHP-űrlapok próbájában a tényleges belépőfájl azonosságát és a CSS/JS-fájlok fájlrendszeri elérhetőségét is meg kell őrizni; a böngészőből kiszolgált asset-URL önmagában nem elég.

**Why:** A router neve alapján választott regisztrációs kapu másik oldalra irányította a már belépett felhasználót. A lemezen hiányzó, de HTTP-n elérhető stílusok és szkriptek miatt a hash-t készítő kimeneti réteg teljesen üres, mégis 200-as oldalt adott.

**How to apply:** A próbában a tényleges céloldal legyen a `SCRIPT_FILENAME`, és a hash-elt assetek a PHP számára is legyenek elérhetők. A vizsgálat ne csak státuszkódot ellenőrizzen: az elvárt űrlapnak és szerkeszthető mezőknek valóban szerepelniük kell a válaszban.

A próbarouter a valódi űrlap által kért JSON-katalógusokat is szolgálja ki. A kliens „belépett” felirata nem bizonyítja az aktuális szerveroldali munkamenetet.

**Why:** Egy helyi próbában a kategóriafájl a lemezen létezett, de a router 404-et adott; egy korábbról megmaradt helyi fiókjelzés pedig lejárt munkamenet mellett is látszott.

**How to apply:** Az eredeti katalógus URL-jét és a tényleges státuszválasz fiókját ellenőrizd. Szükség esetén valódi újrabelépést használj; a CSRF-et és a fiókellenőrzést ne kerüld meg a teszt kedvéért.
