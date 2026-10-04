---
name: Többalkalmazásos környezet memóriahiánya
description: A sok alkalmazás nyelvi indexelése a Node indulása előtt is megakaszthatja a parancsokat.
---

Ebben a sokalkalmazásos munkaterületben a nyelvi indexelő nagy memóriaigénye miatt egyszerű Node-parancsok is indulás előtt megakadhatnak.

**Why:** A szintaktikai ellenőrzés és az FTPS-előkészítés kimenet nélkül időtúllépést adott, miközben a RAM szinte teljesen elfogyott; az indexelő átmeneti újraindítása után ugyanazok a parancsok azonnal működtek.

**How to apply:** Több, egymástól független egyszerű parancs kimenet nélküli elakadása esetén előbb ellenőrizd a memóriahelyzetet és a legnagyobb fogyasztókat. Ne módosíts alkalmazáskódot vagy feltöltési beállításokat pusztán ilyen időtúllépés miatt; ne állíts le kapcsolódó termékeket találomra.