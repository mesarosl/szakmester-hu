---
name: Több közös oldalkiegészítés kiadása
description: Egymástól független kiegészítések jelölt blokkjai együtt élnek az országos bootstrapban.
---

A közös bootstrap célzott frissítése csak a saját jelölt blokkját cserélje, annak fájlbeli helyétől függetlenül. Más kiegészítő vagy ország saját kódját ne írja felül; a blokk ne többszöröződjön.

**Why:** Ha egy másik kiegészítés a korábbi blokk után kerül, a csak fájlvégi blokkra kereső csere nem távolítja el a régi verziót. Az új kód ugyan feltölthető, de a régi példány inicializálási őre miatt rejtetten inaktív maradhat.

**How to apply:** Több blokk mindkét sorrendjét és az ismételt frissítést szöveges fixture-ökön ellenőrizd. A saját komponens nem feltétlenül a fájl vége: az előtte ÉS utána álló modulokat őrizd meg és ellenőrizd. Ne az egyik ország teljes bootstrapját másold a többire. A kiadás utáni fájlegyezés mellett a valóban aktív böngészős viselkedést is igazold.

Az örökölt betöltők ugyanazt a hirdetésmegjelenítőt több gyorsítótár-verziós
URL-ről is futtathatják. A „modul telepítve” állapot nem bizonyítja, hogy
továbbra is az új megjelenítő kezeli a kattintást.

**Why:** Az éles oldal egy korábban betöltött megjelenítőt újra hozzárendelt
az új nézet után; a sikeres feltöltés és a jelen lévő új modul ellenére a
látogató még a régi ablakot kapta.

**How to apply:** Az ismételt és régi–új sorrendű betöltést is ellenőrizd.
Éles kiadás után friss dokumentumban vizsgáld a valódi kattintást; azonos
oldalon egy hash-navigáció nem tölti újra a korábban megnyitott kódot.
