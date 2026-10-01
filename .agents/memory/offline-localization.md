---
name: Offline lokalizációk tokenkerete
description: Miért csonkolódhatnak a nagy, strukturált fordítások az AI-proxyn keresztül.
---

Nagy, egyszerű fordítási JSON-oknál előbb egy kis próbahívással ellenőrizd, hogy a választott modell támogatja-e a reasoning kikapcsolását; támogatás esetén használj kikapcsolt reasoninget.

**Why:** A completion-tokenkeret a belső reasoninget is tartalmazhatja. Több nagyobb kerettel és újrapróbálással végzett kísérlet is csonkolt JSON-t eredményezett; a támogatott reasoning-kikapcsolás teljes válaszokat adott. A régebbi SDK típusdefiníciója nem feltétlenül tükrözi a ténylegesen támogatott értéket.

**How to apply:** Ellenőrizd a tényleges API-támogatást, ne csak a típusdefiníciót. Validáld minden batch teljes JSON-ját és az eredeti azonosítókat, és csak a sikeres, teljes batch-eket cache-eld. Ne tekints sikernek részleges vagy javítással megtippelt kimenetet.