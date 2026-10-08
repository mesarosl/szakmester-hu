---
name: Masterbun eredeti forrás és nyelvi illesztés
description: A román másolatnál eredeti kódot kell megőrizni; a leírások azonosítói nem a kategóriák azonosítói.
---

## Eredeti kód, nem újratervezés

A masterbun.ro a tényleges szerveren működő szakmester.hu román megfelelője legyen. „STOP inventing new logic”; „PURE LOCALIZATION INJECTION AND TEXT SWAPPING ONLY”. Ne váltsd ki az eredeti komponenseket egyszerűsített saját oldalakon, és ne módosítsd a szakaszok sorrendjét.

**Why:** A felhasználó kifejezetten kifogásolta az eredeti működés és elrendezés helyetti saját megoldásokat.

**How to apply:** Az éles magyar fájl és működés az összehasonlítás alapja. A nyelvi szövegek és román földrajzi adatok illeszthetők; a működési logika, hierarchia és védett országos adatok nem cserélhetők le.

## Az éles PHP-szerződés megőrzése

A közös munkaterületi PHP-sablon nem bizonyítja, hogy minden ország éles PHP-kódja azonos. Teljesítményjavításkor az éles változat már használt mezőneveit és útvonalait meg kell őrizni; csak az ellenőrzött érintett algoritmus változzon.

**Why:** A román éles vezérlő lokalizált API-mezőket és útvonalakat tartalmazott, miközben a helyi másolat még a közös sablon volt. A teljes sablon feltöltése megváltoztatta volna a működő felület adatcsere-szerződését.

**How to apply:** Feltöltés előtt hasonlítsd össze a tényleges éles PHP-t; országos eltérésnél célzott módosítást készíts, és az éles olvasás után ellenőrizd a válasz tartalmának változatlanságát. Ne normalizáld vissza az országos API-t egy teljesítményjavítás részeként.

## Leírás és kategória nem ugyanaz az entitás

A szakmaleírás rekordazonosítója és a központi kategóriaazonosító külön azonosítótér. A forrásleírást az eredeti kategóriaútvonal alapján illeszd a nyelvi katalógushoz, ne a két rekord számazonossága alapján.

**Why:** Az azonos számmal történő összerendelés más szakmához kötött fordítást, illetve az újabb leírásoknál hiányzó találatot adott.

**How to apply:** Fordítás és megjelenítés előtt ellenőrizd az összerendelést minden aktív forrásútvonalon. A kategória- és alkategóriaazonosítók, szülőkapcsolatok és eredeti sorrend maradjanak változatlanok.

## A nyelvi fájlnév nem nyelvi bizonyíték

A román kategórianév vagy „ro” fájlnév nem bizonyítja, hogy a rövid és részletes leírás is román.

**Why:** A korábbi román katalógusban román nevek mellett magyar leírások maradtak.

**How to apply:** Külön ellenőrizd a címkéket, a rövid és részletes szöveget, valamint a SEO-mezőket; ne állíts teljes lokalizációt csak a címkék alapján.

A román szótárba felvett kulcs sem bizonyít fordítást: magyar márkafelirat maradhat változatlan értékként. A nagy HTML-literálokban tárolt szövegrészeket is külön ellenőrizd.

**Why:** A tulajdonos a tippekben és a Top 6 címében magyar szöveget látott a korábbi lokalizációs ellenőrzések ellenére.

**How to apply:** A ténylegesen renderelt szöveget vizsgáld; a fordítások darabszáma nem elég. A szakmanevek indokolt nyelvi egyezését ne keverd össze a lefordítatlan magyar márkanévvel.

## A szövegcsere a működési azonosítókat is veszélyeztetheti

A csomagkódokat, műveletneveket és gépi mezőértékeket védd a fordítástól akkor is, ha emberi szónak látszanak. A változatlan vezérlési szerkezet önmagában nem bizonyít változatlan működést.

**Why:** Egy csomagazonosító fordítása szintaktikailag helyes kódot eredményezett, de megszakította a csomagadatok keresését.

**How to apply:** A megjelenő csomagnév külön fordítható; a tárolt kód maradjon eredeti. A forrásszerkezeti összehasonlítás mellett az eredeti azonosítókkal is ellenőrizd a képernyők renderelését.

## Relatív hivatkozások és eredeti mappák

Az átvett éles JavaScript és CSS maradjon az eredeti mappamélységben. A path-alapú fejlesztői előnézet igazítása csak fejlesztői kiszolgáláskor történjen, ne módosítsa a kiadott működési kódot.

**Why:** A külön mirror-mappába helyezés az eredeti relatív API-hivatkozásokat egy nem létező API-mappára irányította; a hibát nem új kiszolgáló vagy módosított reklámlogika oldja meg.

**How to apply:** Előbb a ténylegesen feloldott script-, API- és assetcímet vizsgáld meg. Tartsd meg a forrás mappaszerkezetét és a relatív hivatkozásokat a produkciós csomagban.

## Az éles forrás nem feltétlenül hibamentes

Az eredeti PHP-forrást is ellenőrizni kell másolás előtt. A hibás vagy elavult hitelesítést tartalmazó örökölt végpontot ne publikáld pusztán az azonosság kedvéért, és ne javítsd át csendben más üzleti működésre.

**Why:** Az éles magyar forrásban volt szintaktikailag hibás, régi beégetett kulcsos emlékeztető-végpont. A szó szerinti másolat önmagában nem bizonyít működő vagy biztonságos funkciót.

**How to apply:** A forrásoldali hibát különítsd el a fordítási hibától. Jelöld a kimaradt részt és a teljes másolat állapotát őszintén; a működési eltérést igénylő javítást egyeztesd.

## Az éles HTML beágyazott működése is a referencia része

Ne csak a React-komponenseket és a külső JS/CSS-hivatkozásokat másold. Az éles magyar HTML-ben beágyazott, közös országos vezérlők is hozzáadnak nyilvános oldalszakaszokat.

**Why:** Az eredeti komponenseket használó román előnézetből is hiányzott a külön térképes kereső, mert annak közös vezérlője közvetlenül az éles HTML-be volt beágyazva.

**How to apply:** A nyilvános inline vezérlőket, indító attribútumaikat és országos konfigurációjukat is vizsgáld; ne másolj követőkódot, privát adatot vagy magyar országbeállítást pusztán a teljesség kedvéért.

## A főoldali kiadás nem frissíti automatikusan az aloldalakat

A román tiszta útvonalak önálló statikus belépői is ugyanahhoz az ellenőrzött frontendhez tartozzanak. A főoldal sikeres frissítése önmagában nem jelent egységes országos kiadást.

**Why:** Az éles román főoldal és a belső útvonalak eltérő régi felületeket töltöttek be, miközben az előnézet már az eredeti forrásmásolatot használta.

**How to apply:** Kiadás előtt és után közvetlen aloldali belépéssel is ellenőrizd a verzióegyezést, valamint az új és örökölt román címek elérhetőségét. A napi cikkeket és az admin által kezelt adatokat ne írd felül.
