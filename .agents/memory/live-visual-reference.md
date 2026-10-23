---
name: Éles vizuális referencia
description: Országos felületek egyezőségéhez egyetlen, böngészőben ellenőrzött referencia szükséges.
---

A szakmester.hu javításának és teljes másolásának kiindulópontja a teljes, futó éles oldal, nem a helyi React- vagy országos sablon.

**Why:** A tulajdonos a korábbi másolat alapvető hibájaként azonosította, hogy a helyi sablonból készült, ezért az éles PHP- és JavaScript-kiegészítések kimaradtak.

**How to apply:** Először az éles kiszolgálási láncot és a ténylegesen betöltött felületet ellenőrizd. Helyi builddel ne írd felül az éles oldalt pusztán azért, mert azonos a márkajelzés vagy a projekt neve.

Az „azonos másolat” ellenőrzése mindig közvetlen forrás–cél összehasonlítás legyen. Az önmagában sikeres céllapteszt nem igazolja a hű másolatot.

**Why:** A sorrend és a szűrők átadása működött, miközben a térkép megjelenése, a betűk, a próbafejléc olvashatósága és a kiegészítő számláló eltért a magyar eredetitől.

**How to apply:** Ugyanabban a nézetméretben rögzítsd és nézd meg mindkét éles oldalt. A szakaszok mellett a vezérlők, számlálók és olvashatóság eltéréseit is nevezd meg; a katalógus eltérő elemszáma egyeztetést igényel, nem automatikus kategóriamódosítást.

Az elkülönített Loopia-látványtervek is örökölhetik az éles HTML-védelmi és SEO-feldolgozást; azonos feltöltött fájl mellett is módosulhat a kiszolgált fejléc.

**Why:** Élő előnézetnél a szerver további fejlécadatokat és védelmi szkripteket illesztett be, miközben a bemutató törzse változatlan maradt. Ez önmagában nem hibás feltöltés.

**How to apply:** Az eltérést vizsgáld meg, ne kapcsold ki miatta az oldal védelmét. A bemutató sértetlenségét és a tényleges élő megjelenést külön ellenőrizd.

Az országos felületek teljes vizuális egyezőségénél a renderelt éles magyar oldalt kell felmérni, mielőtt a megjelenésen dolgozó segítőknek elrendezési utasítást adunk. A forráskomponens sorrendje vagy egy betöltött kompatibilitási szkript önmagában nem bizonyítja a tényleges megjelenést.

**Why:** Az éles kiadás és a helyi forrás eltérhet. Egy betöltött overlay a saját feltételei miatt inaktív lehet; a jelenlétéből kikövetkeztetett menü, szakaszsorrend vagy biztosítási elhelyezés egymásnak ellentmondó javításokhoz vezetett.

**How to apply:** Egy közös böngészős referenciában rögzítsük a tényleges menüt, szakaszsorrendet, főbb sablonokat, biztosítási blokkot és mobilmenüt. Ugyanezt a referenciát kapja minden országos segítő. A betöltött szkriptek feltételeit és a renderelt DOM-ot együtt ellenőrizzük; a helyi forrásból levont feltételezést ne nevezzük éles bizonyítéknak.

Az országos munkakeresői oldalak egyezőségét a tulajdonos ismételten teljes felületként kérte, nem pusztán azonos bemutatóhirdetésekként. Az AT és DE nézetet, majd a többi országot külön kell ellenőrizni; a helyi képfájlnév és a tényleges képhivatkozás is része az egyezésnek.

**Why:** A közös hirdetési réteg korábbi sikeres ellenőrzése mellett az éles osztrák és német lap egész más felülettel indult, mint a magyar referencia.

**How to apply:** A magyar képes bevezetőt, négy belépőt, keresőt, útmutatókat és funkciókat együtt hasonlítsd össze; a közös kártyák vagy a jelen lévő, de inaktív modul nem bizonyít teljes javítást. Meglévő menü, tartalom és jóváhagyási korlát maradjon meg.

## Betöltés és auditbizonyíték

Egy ország tiszta URL-es és hash-es belépőjét külön ellenőrizd. A szakaszok vizuális sorrendjét a tényleges képernyőkoordinátákkal is egyeztesd; a megfelelő DOM-testvérsorrend nem elég.

**Why:** Az eltérő belépők külön megjelenítési rétegeket tölthetnek be. Egy második pozicionáló megfigyelő visszamozgathatja a tartalmat, a flex/grid `order` pedig helyes DOM-sorrend mellett is más helyen jelenítheti meg.

**How to apply:** Egy natív szakasz elhelyezésének egyetlen felelőse legyen. A kapcsolódó konténer tényleges rendezési szabályait is vedd figyelembe; a beállt és későn változó elrendezést, a külön belépőket és a mobilnézetet is ellenőrizd. Egyik útvonal sikerét se általánosítsd automatikusan a másikra.

Régi megjelenítési rétegre illesztett tartalomnál ne feltételezz minden útvonalon azonos szemantikus oldalkonténert.

**Why:** Egy betöltött kiegészítő részben működött, de a teljesen div-alapú oldalon nem jelent meg az érdemi tartalma. A csak szemantikus főtartalommal felépített próbák ezt nem mutatták ki.

**How to apply:** A tényleges régi oldaljelöléssel is ellenőrizd a beillesztést. Tartsd meg a React-elemek szülőjét, és az új tartalom sose kerüljön a lábléc után.

Slider vagy utólagos megjelenítési réteg átadásánál a beállt oldalkép mellett a friss, gyorsítótár nélküli első kirajzolást is ellenőrizd.

**Why:** A végső képernyőképen és a működési próbákon megfelelő Munkabörze-slider későn betöltött stíluslappal mégis utólag ugrott be; ezt a tulajdonos észlelte.

**How to apply:** Mérd a stíluslap kérésének kezdetét és a slider jelenlétét a főtartalom első megjelenési képkockájában. A fejléc későbbi elmozdulását különítsd el a slider késői beillesztésétől; a beállt screenshot nem betöltési bizonyíték.

Kategóriaoldal hiányát csak a végső útvonal és a tartalom betöltése után állapítsd meg. Egy böngészőlapon ne induljanak párhuzamos navigációk. A HTTP 200 és a helyes canonical önmagában nem bizonyítja a megjelenő törzsszöveget.

**Why:** Az éles összehasonlítás korai magyar pillanatfelvételei csak fejlécet/láblécet mutattak, és navigációs ütközések is előfordultak. Stabil betöltéssel a gyanús kategóriák címe és tartalma megjelent.

**How to apply:** Várd meg az átirányítás végét, a várt H1-et és az érdemi oldalszöveget; az ütközött mérést ne sorold termékhibának. A végső lefedettséget az egyedi típus/azonosító/URL rekordokból számold, ne a részellenőrzésekből megmaradt összesítő mezőkből.

A dia sorszáma és a bemutatott munkalépés száma nem feltétlenül azonos. A borító utáni második dia lehet az első munkalépés; ez nem lapozási hiba.

**Why:** A magyar hatdiás munkabörze-bemutató korábbi összehasonlításában az 02/06 és az „1. Meghirdeted…” együttállását tévesen hibának minősítettük. Friss lapon az összes cím és az állapotjelzés helyesen változott.

**How to apply:** Hibajavítás előtt léptesd végig a teljes bemutatót; az előző és következő tartalmat hasonlítsd össze, ne a munkalépés számát a diák számlálójával.