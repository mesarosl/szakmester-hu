---
name: Kiegészítő PHP-modulok biztonságos kiadása
description: Globális függvénynév-ütközés és a teljes belépővel végzett előzetes próba szükségessége.
---

Új, meglévő PHP-belépőbe illesztett kiegészítés elkülönített névteret használjon. Az egyenként sikeres szintaktikai ellenőrzés nem bizonyítja, hogy a teljes betöltési lánc működik.

**Why:** Két külön kiegészítő azonos globális függvényneve átmeneti éles 500-at okozott, miközben mindkét fájl külön lintje sikeres volt. A közvetlen modulpróba nem töltötte be a teljes régi függőségkészletet.

**How to apply:** Meglévő belépő módosítása előtt mentsd és ellenőrizd az aktív forrást. Az új függőséget előbb tedd elérhetővé; a teljes valódi belépőt a színpadra tett modullal, elkülönített, rövid életű próbával ellenőrizd a végső fájlcsere előtt. Utána ellenőrizd a működő és hibás útvonalat is, és távolítsd el a próbacímet.
