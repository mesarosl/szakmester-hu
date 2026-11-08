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

## Logóhoz adott hozzájárulás

A nyilvános logóhoz a jóváhagyott állapot és az aktuálisan mentett hozzájárulás egyaránt szükséges. A mentett visszavonás azonnal tiltsa a képet; új engedély ne kerülhesse meg a jóváhagyási határt.

**Why:** A jóváhagyott profil pillanatképe nem tarthat nyilvánosan egy visszavont képet, de egy még el nem bírált új engedély sem hozhat létre nyilvános megjelenést.

**How to apply:** Ugyanez a szabály vonatkozzon a nyilvános adatválaszra, a galériára és a régi közvetlen képlinkre. Hiányzó vagy olvashatatlan engedélynél maradjon privát a logó; az eredeti feltöltés és a fiók adatai ne törlődjenek.
