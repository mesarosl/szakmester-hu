# Savjeti / Saveti / Nasveti – közös országos megjelenés

## 2026-10-05 – A főoldali cetlik éles átvezetése

Mind a hat országos főoldal megkapta a magyar referencia hat rövid tájékoztató cetlijét, a helyi nyelven és írásmóddal. A sima fehér lapokat szürke, felül/alul halványuló négyzetháló veszi körül. A meglévő címek, tájékoztatók, cikkek és navigációs linkek megmaradtak; a regisztrációs és publikálási szünet változatlan. A közös admin-előnézeti stílus célzottan frissült. Mind a hat országos főoldal renderelt cetlijei és háttere éles böngészőben ellenőrizve.

## Korábbi ellenőrzés (történeti)

Az engedély kizárólag a tippek és cikk-előnézetek megjelenésére szól. Az országok saját nyelvű cikkei és írásmódja, képei, linkjei és adminműveletei megmaradnak.

- Fehér, egyenes szélű lapok; körülöttük 16 pixeles szürke négyzetháló, felül/alul átlátszóra halványítva. Nincs rács a tartalmi szöveg mögött.
- Az országok közös tippsablonja kapja a megjelenést, nem magyar mintacikkek.
- Élő root és közös admin-belépő célzottan frissült; a SI/HR/RS/ME/BA/MK adminhéjak a közös belépőt használják.
- A horvát `/#/hrvatska/savjeti` három létező cikkét asztali és 390 pixeles nézetben ellenőriztük: asztalon három, telefonon két oszlop, olvasható szöveg.
- A közös Szakmester cikktervező-előnézet bejelentkezés után, mentés nélkül külön ellenőrizve.
- Közös forrás: `scripts/templates/tips-paper-theme.{css,js}`; újraépítés: `scripts/src/build-country-tips-theme.cjs`; élesítés: `scripts/src/publish-country-tips-theme.cjs mojmajstor`.
- A kiadó a friss élő belépőkben csak saját CSS/JS-hivatkozásokat módosít. Régi PHP-val, adatállománnyal vagy teljes alkalmazáscsomaggal nem írja felül a szervert.