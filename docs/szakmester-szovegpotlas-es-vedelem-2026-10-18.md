# Szakmester.hu – szövegpótlás és célzott hibajavítás

Hatókör: kizárólag a magyar oldal, a meglévő megjelenés, menük és jóváhagyott adatok megtartásával.

## Élesbe került

- Hat meglévő oldaltípushoz összesen húsz kérdés–válasz: csomagválasztás, munkakeresői adatlap, hirdetési érdeklődés, kapcsolat, saját mesterhirdetés és munkafeladás.
- A magyar csomagablakokban a tényleges regisztráció, privát mentés, külön közzétételi jóváhagyás és számlázás közötti különbség. Új csomagjogosultság vagy ár nem került a nyilvános ajánlatba.
- A nem hitelesített mintacím egyértelmű megjelölése. Az impresszumban a fejlesztői szolgáltató helyett az éles Loopia-tárhely megnevezése; a szerződés szerinti pontos szolgáltatói cégnév és cím nem lett kitalálva.
- Az adatkönyvtár Loopia-kompatibilis védelme: a közvetlenül ellenőrzött három privát útvonal szabályos 403-at ad a korábbi 500 helyett.
- Az előnézeti szkriptútvonal javítása, a kizárólag div-elemekből álló régi oldalelrendezés támogatása és a lábléc utáni tartalombeillesztés kizárása.
- A kapcsolati űrlap mezőfeliratainak és beviteli szövegeinek kontrasztjavítása; a mezők letiltási és küldési szabályai változatlanok.

## Ellenőrzés

- Elkülönített DOM-próbák mind a hat tájékoztatóhoz: meglévő űrlap, mezőérték, kapcsolat és lábléc megtartása; ismételt betöltés elleni védelem.
- A korábbi csomagablak-próbák sikeresek: négy ajánlat, felugró ablak, bezárás, kijelölt kártya tartalma és eredeti hivatkozások.
- Éles feltöltés előtt szintaktikai ellenőrzés; ideiglenes feltöltés, hash-ellenőrzés és átnevezés. A kiadás közben ellenőrzött admin-, díj- és profiladatfájlok nem változtak.
- A könyvtártiltás után a főadmin hitelesítése és a magyar számlalista lekérése is működött.
- A meglévő 194 szakmaleírás teljes szövege és rövid leírása rendelkezésre állt; ezeket nem írtuk felül.

Az ellenőrzés nem küldött új regisztrációs vagy tömeges értesítő levelet, nem aktivált csomagot, és nem hagyott jóvá nyilvános tesztprofilt.

## Miért nem tekinthető az egész oldal még 100%-ban késznek?

A teljes készültséget nem igazolja a tájékoztatók pótlása és az oldalak megnyílása. Továbbra is lezárandó a munkafeladás képeinek és engedélyezett kapcsolati átadásának teljes útja, a körzeti értesítés kézbesítési bizonyítéka, a csomagaktiválás és közzététel teljes ellenőrzése, valamint a rendelési és bérlési folyamat végigfuttatása.

Az üzemeltető hiteles cégadatai és a végleges jogi szövegek sem pótolhatók feltételezéssel. A magyar havi összegek korábbról ismertek: 1 100 / 1 700 / 3 200 Ft. Ebből nem következik automatikusan nyilvános árközlési engedély, áfatartalom vagy új számlázási feltétel.

Részletes korábbi működési határok: `docs/szakmester-eles-inditas-2026-10-18.md`. Kiadási és HTTP-bizonyítékok: `generated-artifacts/hu-content-completion/`.
