---
name: Nyilvános segítő és privát admin szétválasztása
description: A feltöltött segítőpélda adminmintája és kérdésnaplója nem nyilvános weboldali funkció.
---

A nyilvános weboldali segítő és a tudásbázis adminisztrációja maradjon külön jogosultsági határ mögött. A beszélgetések szerveroldali naplózását ne kapcsold be hallgatólagosan.

**Why:** A tulajdonos jobb oldali, bezárható segítőhöz adott HTML-példája egy nyilvános adminmintát és kérdésnaplót is tartalmazott. Ezek változatlan beillesztése jogosulatlan szerkesztést és adatvédelmi félreértést okozna.

**How to apply:** A látogató csak a beszélgetőfelületet kapja meg. A valódi tudásbázis-szerkesztéshez védett adminfelület és tartós, jogosultságellenőrzött mentés kell; a kérdésgyűjtéshez előbb külön cél és adatkezelési szabály szükséges.

A kulcsszavas válaszkeresést ne nevezd generatív AI-nak vagy tartós tanulásnak.

**Why:** A feltöltött példa „ingyenes AI/RAG” leírása ellenére csak kulcsszavas böngészős szövegkeresést végzett. Ennek beépítése nem volt külső AI-szolgáltatás vagy beszélgetésküldés engedélyezése.

**How to apply:** A tényleges képességet egyértelműen jelezd, a biztos válasz nélküli kérdést ne válaszold meg kitalált információval. Külső AI-ra váltáskor külön tisztázd az adatküldést és a működési feltételeket.

## Kifejezetten engedélyezett kérdésgyűjtés

A tulajdonos az AI gyenge válaszai miatt kifejezetten kérte az utolsó 100 látogatói kérdés és a rájuk adott válasz privát tárolását, valamint a leggyakoribb kérdések összesítését. A főadmin javíthassa a kérdést és a választ, és külön mentéssel hozzáadhassa a kérdés–válasz tudástárhoz.

**Why:** A valóban feltett kérdésekből és a kézzel helyesbített válaszokból kívánja javítani a segítőt. Ez felülírja a korábbi, kérés nélküli naplózás tiltását erre a konkrét magyar funkcióra, nem általános engedély teljes beszélgetések vagy fiókadatok gyűjtésére.

**How to apply:** A látogató kapjon látható tájékoztatást a gyűjtés céljáról és korlátjáról. A napló ne legyen nyilvános, ne tartalmazzon fiókazonosítót vagy nyers IP-t; a felismerhető elérhetőségi és titokmintákat takard ki. A korábbi, ténylegesen nem tárolt kérdéseket ne állítsd vissza kitalált tartalommal. A privát javításmentés és az aktív tudástárba emelés maradjon külön lépés; a látogatói szöveg önmagában nem jóváhagyott tudásanyag.

A főadmin által jóváhagyott pontos kérdés–válasz pár elsőbbséget élvezzen a kulcsszavas kereséssel és a generált átfogalmazással szemben.

**Why:** A tulajdonosi javítás nem lehet hatásos, ha azt a segítő egy korábbi, általános kulcsszóegyezéssel vagy más AI-válasszal újra felülírja.

**How to apply:** Új kérdéskor az aktuális tudásanyagot használd; az ékezet-, írásjel- és kisbetűkülönbség ne kerülje meg a jóváhagyott választ. A külső modell nem kerül automatikus betanításra.

A naplóhoz mentett javítás privát állapotát nem lehet a kapcsolódó tudástárbejegyzés létezéséből kikövetkeztetni.

**Why:** A tudástárba emelés előtt is lehet privát szerkesztés, és a kapcsolódó tudástárbejegyzés később törölhető úgy, hogy az eredeti kérdésnapló megmarad. Az editor alapértéke ilyenkor nem aktiválhatja újra a korábbi piszkozatot.

**How to apply:** A szerkesztő összes választását a privát javítással együtt őrizd meg, újratöltéskor is. Ismeretlen korábbi publikálási állapotot ne értelmezz automatikus aktív jóváhagyásként.

A mondatok pontozásán alapuló kereséshez is csak nyilvános, ellenőrzött tudásanyag használható, nem az éppen megnyitott oldal teljes DOM-szövege.

**Why:** A segítő belépés után is elérhető lehet; az automatikus oldalszöveg-gyűjtés így privát fiókadatot emelhetne a válaszok közé. A csatolt alapminta tájékoztatása sem mindenben felelt meg a tényleges oldal működésének.

**How to apply:** A meglévő, ellenőrzött tájékoztatómondatokat használd. A csatolt minta „tanulási anyagát” ne kezeld bizonyított termékszabályként.

A tulajdonos később a külső, ingyenes keretes AI-megoldást választotta a böngészőben futó modell helyett, az adatküldés és a használati korlátok ismertetése után. Automatikus fizetős átváltás nem része a jóváhagyásnak.

**Why:** Az ingyenes külső AI és a helyben futó modell közötti választásra kifejezetten a külső szolgáltatást kérte.

**How to apply:** A külső AI csak a kérdést és az aktív, jóváhagyott tudásanyagot kaphatja meg; a privát DOM, fiókadatok és piszkozatok nem kerülhetnek a kérésbe. A látogatót tájékoztasd és kérj külön engedélyt a továbbításhoz. Kulcs, hozzájárulás vagy rendelkezésre álló keret hiányában a saját tudásbázis maradjon használható. A tudásbázis bővítése nem automatikus modellbetanítás.
