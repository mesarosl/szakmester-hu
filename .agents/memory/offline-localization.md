---
name: Offline lokalizációk tokenkerete
description: Strukturált fordítások tokenkerete és biztonságos visszatöltése külön azonosítónévterekből.
---

Nagy, egyszerű fordítási JSON-oknál előbb egy kis próbahívással ellenőrizd, hogy a választott modell támogatja-e a reasoning kikapcsolását; támogatás esetén használj kikapcsolt reasoninget.

**Why:** A completion-tokenkeret a belső reasoninget is tartalmazhatja. Több nagyobb kerettel és újrapróbálással végzett kísérlet is csonkolt JSON-t eredményezett; a támogatott reasoning-kikapcsolás teljes válaszokat adott. A régebbi SDK típusdefiníciója nem feltétlenül tükrözi a ténylegesen támogatott értéket.

**How to apply:** Ellenőrizd a tényleges API-támogatást, ne csak a típusdefiníciót. Validáld minden batch teljes JSON-ját és az eredeti azonosítókat, és csak a sikeres, teljes batch-eket cache-eld. Ne tekints sikernek részleges vagy javítással megtippelt kimenetet.

A fordítási checkpoint azonosítója tartalmazza a tartalomtípust is; külön forrásgyűjtemények azonosítói nem feltétlenül globálisan egyediek.

**Why:** Az éles kategóriaforrásban főkategória és alkategória kaphat ugyanazon értékű azonosítót. Egy közös, csak azonosítóval kulcsolt fordítási cache felülírhatja a másik típus szövegét, és a visszatöltés hibás fordítást tekinthet késznek.

**How to apply:** A típust és az azonosítót együtt ellenőrizd, a checkpointot kösd a forrás ujjlenyomatához. A régi, típus nélküli cache-ből csak bizonyíthatóan egyértelmű bejegyzést használj újra; az ütköző elemeket generáld újra. Az ikon-hozzárendelésnél ugyanez a névtérszabály érvényes: egy alkategória száma nem jogosít az azonos számú, más jelentésű főkategória ikonjának használatára; külön jóváhagyott alkategóriaikon hiányában a saját szülője ikonja az elfogadott irány.