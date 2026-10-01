---
name: Országos írásmód egységessége
description: A szerb URL-ben választott írásmód a teljes felületre vonatkozik, nem csak a kategória törzsére.
---

A kifejezett URL-írásmód legyen elsődleges a mentett látogatói beállításhoz képest, és ugyanazt használja a fejléc, navigáció, tartalom, visszalink és lábléc.

**Why:** A cirill kategória szövege és szerveroldali nyelvi metaadatai helyesek voltak, miközben a külön mentett beállításból olvasó globális menü latin maradt. A leírások és metaadatok ellenőrzése önmagában ezt nem mutatta ki.

**How to apply:** Natív és hash-útvonalon is ellenőrizd a teljes felületet egy kifejezett írásmód-paraméterrel. Belső navigáció és írásmódváltás után is egységes maradjon; a többi ország saját nyelve ne változzon.

## A látható fordítás és a dokumentum nyelve külön ellenőrzés

A lokalizáció ellenőrzésének része a ténylegesen megnyitott dokumentum nyelve is, a kliensoldali átirányítás és a belső navigáció után. A helyes törzsszöveg vagy a kategóriaoldal kezdeti szerverválasza nem bizonyítja ezt a többi oldaltípuson.

**Why:** Az éles szlovén felület szlovén szöveget mutatott, miközben a futásidejű HTML nyelve horvát maradt. A korábbi kategóriameta- és fordításellenőrzés nem fedte le a kezdőlapokat és tájékoztatókat.

**How to apply:** Országonként ellenőrizd a kezdőlap, katalógus, kereső és tájékoztató dokumentumnyelvét; szerbnél mindkét írásmódot. A kezdeti szerveroldali nyelvet és canonical célt külön vesd össze a betöltés utáni értékekkel.