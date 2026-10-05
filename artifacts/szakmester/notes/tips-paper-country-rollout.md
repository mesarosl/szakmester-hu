# Tippek és trükkök – közös országos megjelenés

## 2026-10-05 – Főoldali országos egyezés javítása

A magyar főoldal jóváhagyott hat cetlije maradt a referencia; nem dupláztuk meg. A közös tipplista- és admin-előnézet-stílus frissítése élő, aktuális belépőkön történt. A magyar forrásból átvett hat tájékoztató kivonat helyi nyelven megjelent a testvéroldalak főoldalain is: fehér lapok, szürke négyzetháló, átlátszó felső/alsó átmenet. A kivonatok nem új, adminból közzétett cikkek; a meglévő cikkek és linkek megmaradtak.

## Korábbi ellenőrzés (történeti)

- Jóváhagyott hatókör: csak a tippek és a cikkek admin-előnézete; nem teljes honlap- vagy admin-áttervezés.
- A meglévő cikkek, képek, cikklinkek, tervezősablon-választások és szerkesztési műveletek megmaradnak.
- Sima fehér, egyenes szélű tartalmi lapok; 16 pixeles szürke négyzetháló csak a lapok körül, felül és alul 48 pixeles átlátszó átmenettel.
- Az oszlopok száma a meglévő cikkekhez igazodik, legfeljebb hat asztali, három táblagépes és két telefonos oszloppal. Nincsenek hozzáadott mintacikkek.
- Közös források: `scripts/templates/tips-paper-theme.css`, `scripts/templates/tips-paper-theme.js`.
- Újraépítés: `node scripts/src/build-country-tips-theme.cjs`.
- Célzott élesítés: `node scripts/src/publish-country-tips-theme.cjs szakmester`. A kiadás frissen letöltött élő HTML/PHP-belépőkbe kizárólag saját, verziózott CSS/JS-hivatkozásokat illeszt; a többi bájt megmarad. Régi admin PHP-t és adatállományokat nem tölt vissza.
- A Szakmester élő főoldali belépői és admin-belépői frissültek. A hatos főoldali próba jelölése és külön tartalma megmaradt.
- A német és horvát tipplista, a holland tippek külön belépői és a Szakmester bejelentkezés mögötti cikktervező-előnézete böngészővel ellenőrizve, mentés és adatmódosítás nélkül.
- A lengyel éles belépő frissítése a meglévő www-tanúsítványhiba miatt leállt; az olasz tárhely nem elérhető a jelenlegi FTP-hozzáféréssel.