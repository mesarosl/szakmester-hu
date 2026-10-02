# Lábléc és tájékoztatók megőrzése

## Feltárt és javított kimaradások

- Az éles lábléc jogi hivatkozásai megnyíltak, ezért a működő linkek ellenőrzése önmagában nem bizonyította a tartalom teljességét.
- A „Rólunk” oldal szüneteltetési feltétele elrejtette a működés leírását és a hirdetési/kapcsolatfelvételi tájékoztatót. Ezek ismét megjelennek.
- A „Hirdetés feladása” hivatkozáshoz nem tartozott külön oldal a szüneteltetett routerben. Most megnyitja a hirdetési tájékoztatót és a megtekinthető űrlapot.
- A láblécből kimaradt a meglévő „Munkát keresők” oldal hivatkozása; ismét elérhető.
- A kapcsolati űrlap és a közösségi elérhetőségek teljes blokkját elrejtette a szünet. A részek megmaradnak; a nem beállított közösségi hivatkozás látható, inaktív ikon, nem üres kattintható link.

## Megőrzött határok

- A nyilvános regisztráció és adatküldés szüneteltetése megmarad. A látható űrlapok mezői és küldőgombjai letiltottak, a beküldési kezelők is ellenőrzik a szünetet.
- A hirdetési tájékoztató a jelenlegi, admin által rögzített nyilvános csomagleírásokat használja. Nem hozza vissza a régi Alap/Prémium/Business mintadíjakat.
- Nem kerülnek ki az adminnak fenntartott díjadatok; a nyilvános PHP-válasz nem változik.
- Nem kerülnek ki kitalált üzemeltetői adatok. A mintacím helyén egyértelmű hiányjelzés szerepel; valódi beállított cím megjelenhet.
- A kiadás nem módosíthatja az élő adminadatokat, kategóriákat, hirdetéseket, PHP-kódot és jogosultságokat.

## Ellenőrzés

A footer-content-preservation.test.mjs külön ellenőrzi az útvonalakat, az oldaltartalmak szünet alatti megtartását és az űrlapok tiltását. Ez nem helyettesíti a teljes jogi tartalom tulajdonosi jóváhagyását.

### Éles ellenőrzés – 2026-10-02

Az éles Loopia-környezetbe a friss JS/CSS és a meglévő belépő HTML pontos hivatkozáscseréje került. A PHP-kód és az adminadatok nem voltak feltöltési célok. A nyilvánosan letöltött csomagok és belépő HTML-ek hash-e megegyezik a kiadott fájlokéval.

A tényleges böngészős footer-kattintás igazolta a „Rólunk” visszaállított szakaszait, a külön hirdetési oldalt négy jelenlegi csomagleírással, a kapcsolati mezők láthatóságát és a szüneteltetett küldés tiltását. Nem történt regisztráció, adatküldés vagy tesztüzenet.