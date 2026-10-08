---
name: Jóváhagyásbiztos profilcache
description: A profilok és önkéntesen megosztott eredmények gyorsítótárának adatvédelmi korlátai.
---

A gyorsítótár csak a már jogosultan nyilvános, szűrt vetületet tartalmazza. Kérdésbankot, válaszokat és teljes privát fiókállapotot ne tárolj benne.

**Why:** A nagy privát eredménytár ismételt feldolgozása drága, a nyilvános pontszámhoz azonban nincs szükség a teljes tesztállapotra.

**How to apply:** A jóváhagyás és a közzétételi hozzájárulás ellenőrzése maradjon a cache használata előtt. Az eredményeket csak a ténylegesen visszaadott profilokhoz kérd le.

Cache-találatot csak az eredeti íróval közös zárolás alatt ellenőrzött, aktuális adatverzióhoz szabad kiszolgálni. Írózár, olvasási hiba vagy bizonytalan frissesség esetén ne legyen régi személyes adatokat visszaadó tartalék válasz.

**Why:** A visszavont jóváhagyás vagy elrejtett eredmény nem maradhat nyilvános túlterhelés miatt. Az időbélyeg és méret önmagában nem különböztet meg minden azonos másodpercen belüli módosítást.

**How to apply:** A fájlverziós cache csak ellenőrzött, atomikus fájlcserét használó íróval biztonságos. Ha egy másik író helyben írja felül a fájlt, előbb adj hozzá megbízható generációazonosítót vagy más erős érvénytelenítést. Ne tedd rá automatikusan a cache-t egy eltérő, régi éles adattárra.
