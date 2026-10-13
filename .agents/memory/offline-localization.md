---
name: Offline lokalizációk tokenkerete
description: Strukturált fordítások tokenkerete és biztonságos visszatöltése külön azonosítónévterekből.
---

Nagy, egyszerű fordítási JSON-oknál előbb egy kis próbahívással ellenőrizd, hogy a választott modell támogatja-e a reasoning kikapcsolását; támogatás esetén használj kikapcsolt reasoninget.

**Why:** A completion-tokenkeret a belső reasoninget is tartalmazhatja. Több nagyobb kerettel és újrapróbálással végzett kísérlet is csonkolt JSON-t eredményezett; a támogatott reasoning-kikapcsolás teljes válaszokat adott. A régebbi SDK típusdefiníciója nem feltétlenül tükrözi a ténylegesen támogatott értéket.

**How to apply:** Ellenőrizd a tényleges API-támogatást, ne csak a típusdefiníciót. Validáld minden batch teljes JSON-ját és az eredeti azonosítókat, és csak a sikeres, teljes batch-eket cache-eld. Ne tekints sikernek részleges vagy javítással megtippelt kimenetet.

A fordítási kötegeknek a szövegterjedelmét is korlátozd, ne csak az elemszámát.

**Why:** Rövid feliratoknál működő elemszám hosszú dokumentumbekezdéseknél csonkolt strukturált választ eredményezett. A sikeres kötegek újrahasználása mellett terjedelem alapján kellett kisebb kötegekre bontani a maradékot.

**How to apply:** A korábbi teljes fordításokat őrizd meg; a hosszú szövegeket külön kezeld. Dokumentumnál az ékezet nélküli nagybetűs címsor is fordítandó emberi tartalom.

A dokumentumminta csak a törzsszöveg, a fix feliratok, az előnézet és minden felkínált letölthető formátum ellenőrzése után tekinthető helyi nyelvűnek.

**Why:** Német cím és gomb mögött magyar dokumentumtörzs maradhat; a szerkeszthető PDF-mezők fordítása sem fordítja le a háttérképre rögzített feliratokat.

**How to apply:** A jelenlegi eredeti művészeti forrást és elrendezést használd, ne egy régebbi vagy újonnan kitalált mintát; a fix márkajelzést őrizd meg az országos márkával.

A fordítási checkpoint azonosítója tartalmazza a tartalomtípust is; külön forrásgyűjtemények azonosítói nem feltétlenül globálisan egyediek.

**Why:** Az éles kategóriaforrásban főkategória és alkategória kaphat ugyanazon értékű azonosítót. Egy közös, csak azonosítóval kulcsolt fordítási cache felülírhatja a másik típus szövegét, és a visszatöltés hibás fordítást tekinthet késznek.

**How to apply:** A típust és az azonosítót együtt ellenőrizd, a checkpointot kösd a forrás ujjlenyomatához. A régi, típus nélküli cache-ből csak bizonyíthatóan egyértelmű bejegyzést használj újra; az ütköző elemeket generáld újra. Az ikon-hozzárendelésnél ugyanez a névtérszabály érvényes: egy alkategória száma nem jogosít az azonos számú, más jelentésű főkategória ikonjának használatára; külön jóváhagyott alkategóriaikon hiányában a saját szülője ikonja az elfogadott irány.

## Szakmai tartalom és országfüggő állítások

Statikus UI-fordításnál se támaszkodj pusztán a válasz tömbjének sorrendjére: használj stabil kulcsokat és minden kulcsot kötelezővé tevő kimeneti sémát.

**Why:** Egy fordítási köteg a kért elemszám ellenére nem teljes választ adott; pozíció szerinti visszaillesztésnél ez más feliratokhoz rendelhet szöveget.

**How to apply:** Minden köteg kulcskészletét és nem üres értékeit ellenőrizd a forrással szemben. Csak a teljes köteget mentsd, a részlegeset ne illeszd vissza és ne tekintsd kész nyelvi fájlnak.

Az országos szakmaleírás fordítása őrizze meg a szolgáltatási kört, de ne örökölje automatikusan a forrásoldal működő piactérre, elérhető szolgáltatókra, garantált eredményekre vagy helyi jogi kötelezettségekre vonatkozó állításait. A helyes azonosítók és a nyelvi forma ellenőrzése nem helyettesíti a tartalmi ellenőrzést.

**Why:** A román fordítás első, szerkezetileg helyes változatában is megmaradtak a forrásból átvett elérhetőségi állítások és magyar eljárásokból levezetett jogi érvényességi kijelentések, a fordítási utasítás ellenére. Egyes szakkifejezések és foglalkozásnevek szó szerinti fordítása szintén pontatlan szakmai jelentést adott.

**How to apply:** Publikálás előtt a címeket külön szakmai szempontból ellenőrizd, a leírásokban pedig külön keress piactéri és jogi állításokat. Szünetelő vagy indulás előtti országos oldalon semleges szakmaleírást használj; a helyi szabályozást ne állítsd tényként ellenőrzött helyi forrás nélkül.