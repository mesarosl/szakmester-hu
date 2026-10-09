---
name: Loopia PHP tárolási képességek
description: A fejlesztői PDO/SQLite támogatás nem bizonyít éles támogatást; a tárolóformátum ne változzon automatikusan.
---

A szakmester.hu Loopia PHP-környezete 2026-10-09-én nem támogatta a PDO SQLite drivert, miközben a fejlesztői PHP igen. A meglévő privát fióktároló élesen működik.

Az éles, főadminnal hitelesített képességellenőrzés szerint a PDO MySQL
driver támogatott. Ez önmagában nem bizonyít beállított vagy elérhető
MySQL-adatbázist.

**Why:** A driver megléte és az adatbázis-kapcsolat rendelkezésre állása két
külön feltétel; az új, kifejezetten SQL-t kérő modulokat nem szabad JSON-os
helyettesítéssel késznek tekinteni.

**How to apply:** Új SQL-modul előtt ellenőrizd a tényleges éles kapcsolatot
és a céladatbázist. A meglévő fájlos fiókokat ne alakítsd át automatikusan.

**Why:** A kizárólag fejlesztői driverellenőrzésre alapozott új modul élesen elérhetetlenné vált. A meglévő adatbázisok cseréje nincs engedélyezve.

**How to apply:** Új PHP-tároló kiválasztásakor élesen ellenőrizd a szükséges képességet. Az új mesterfiók-modul a fiókszolgáltatáshoz igazodó, zárolt és atomikusan mentett privát fájltárolót használ. Egy később megjelenő SQL-driver miatt ne válts automatikusan másik tárolóra: az üres második tároló adatvesztés látszatát és szétváló állapotot okozna. Tárolóváltás csak kifejezett, adatmegőrző migrációként történjen.
