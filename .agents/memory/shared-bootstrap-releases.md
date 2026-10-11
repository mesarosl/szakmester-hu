---
name: Több közös oldalkiegészítés kiadása
description: Egymástól független kiegészítések jelölt blokkjai együtt élnek az országos bootstrapban.
---

A közös bootstrap célzott frissítése csak a saját jelölt blokkját cserélje, annak fájlbeli helyétől függetlenül. Más kiegészítő vagy ország saját kódját ne írja felül; a blokk ne többszöröződjön.

**Why:** Ha egy másik kiegészítés a korábbi blokk után kerül, a csak fájlvégi blokkra kereső csere nem távolítja el a régi verziót. Az új kód ugyan feltölthető, de a régi példány inicializálási őre miatt rejtetten inaktív maradhat.

**How to apply:** Több blokk mindkét sorrendjét és az ismételt frissítést szöveges fixture-ökön ellenőrizd. Ne az egyik ország teljes bootstrapját másold a többire. A kiadás utáni fájlegyezés mellett a valóban aktív böngészős viselkedést is igazold.
