---
name: Éles vizuális referencia
description: Országos felületek egyezőségéhez egyetlen, böngészőben ellenőrzött referencia szükséges.
---

Az országos felületek teljes vizuális egyezőségénél a renderelt éles magyar oldalt kell felmérni, mielőtt a megjelenésen dolgozó segítőknek elrendezési utasítást adunk. A forráskomponens sorrendje vagy egy betöltött kompatibilitási szkript önmagában nem bizonyítja a tényleges megjelenést.

**Why:** Az éles kiadás és a helyi forrás eltérhet. Egy betöltött overlay a saját feltételei miatt inaktív lehet; a jelenlétéből kikövetkeztetett menü, szakaszsorrend vagy biztosítási elhelyezés egymásnak ellentmondó javításokhoz vezetett.

**How to apply:** Egy közös böngészős referenciában rögzítsük a tényleges menüt, szakaszsorrendet, főbb sablonokat, biztosítási blokkot és mobilmenüt. Ugyanezt a referenciát kapja minden országos segítő. A betöltött szkriptek feltételeit és a renderelt DOM-ot együtt ellenőrizzük; a helyi forrásból levont feltételezést ne nevezzük éles bizonyítéknak.