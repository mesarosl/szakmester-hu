# masterbun.ro — indulás előtti bemutató

Ez különálló román nyelvű tájékoztató, nem a teljes piactér.
Nincs regisztráció, beküldés, aktív hirdetés vagy vásárlás.

## Kategóriák

Az aktuális élő magyar katalógus nevei, azonosítói, csoportjai,
szülő–alkategória kapcsolatai és adminbeli sorrendje változatlan marad.
Csak a bemutatkozó szöveg és a szakmaleírások románok.
A magyar–román egyeztető dokumentum a `review` könyvtárban található.
A román szövegekhez publikálás előtt tulajdonosi jóváhagyás szükséges.

Az offline forrásgyűjtés és fordítás nem módosítja az élő magyar oldalt.
Az automatikus fordítást külön szakmai és tartalmi ellenőrzés követi.
Jóváhagyott szöveget nem szabad felülírni új gépi fordítással.

## Előnézet és önálló export

Az előnézet React-alapú, a Loopia-változat egyetlen önálló HTML-fájl.

```
pnpm --dir artifacts/masterbun export:coming-soon
node artifacts/masterbun/scripts/export-category-review.mjs
```

Az export minden kategóriát és leírást beágyaz a HTML-be.
A keresés helyben működik, nincs külső API vagy adatgyűjtés.
A forrásmodell fordítógenerátorát ne futtasd a jóváhagyott tartalomra.

## Élesítés

Kizárólag a `public/index.html` kerülhet a román domainre.
Sem más országos oldal, sem admin, sem teljes alkalmazás nem tölthető fel.
A feltöltő a rögzített eredeti belépőfájlt ellenőrzi, és csak az
egyeztetett HTML pontos lenyomatának kifejezett megadásával működik.
Az FTPS-olvasás és a domain tényleges HTTP-megjelenése külön ellenőrzés.
Ha a www-cím parkolóoldalra mutat, a tárhely/DNS-beállítás rendezése
szükséges; a feltöltés önmagában nem jelent nyilvános elérhetőséget.