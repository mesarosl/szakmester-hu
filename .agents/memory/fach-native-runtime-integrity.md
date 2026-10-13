---
name: Országos dokumentumok és futtatókörnyezet integritása
description: Német nyelvű országos UI-k és dokumentumok éles ellenőrzésének nem nyilvánvaló hibái.
---

Az országos karrierfelületen pontosan egy UI-futtató birtokolhatja a párbeszédablakot: a közös magyar modul és a német országspecifikus modul nem csatlakozhat egymás után ugyanahhoz a felülethez.

**Why:** A közös modul korábbi betöltése lefoglalta a globális példányt. A később érkező helyi modul ezért nem vette át a felületet: a kérdések németek voltak, de a gomb és a párbeszédablak magyar maradt, a továbblépés pedig nem bizonyult működőnek.

**How to apply:** Az országos belépőn a helyi modult kell kizárólagos tulajdonosként ellenőrizni. A tiszta kérdésmotor egységtesztje önmagában nem bizonyítja a böngészős gomb működését.

Az előnézeti kép és az eredeti dokumentum útvonala nem lehet azonos; a PDF épségét tényleges `%PDF-` fájlfejléccel és a tartalom értelmezhetőségével kell igazolni, nem a fájlnévvel vagy a HTTP MIME-típussal.

**Why:** Egy korábbi előnézetgenerálás PNG-bájtokkal írta felül a `.pdf` nevű fájlokat, miközben a szerver `application/pdf` választ adott. A felület első pillantásra késznek látszott, a letöltés mégsem működött.

**How to apply:** Minden új vagy átalakított sablonnál külön ellenőrizd a PDF, a szerkeszthető dokumentum és az előnézet fájlfejlécét; a publikálási készséghez a valódi böngészős letöltést is próbáld ki.
