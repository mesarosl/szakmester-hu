# Román főoldal – ellenőrzött megfelelési állapot

## Kiadási állapot

Az új változat előnézetben van, nem került ki Loopia-élesre.
A teljes főoldali egyezés nincs bizonyítva, ezért nem tekinthető kész másolatnak.
Az éles főoldal és a tiszta belső címek eltérő régi frontendeket használnak.

## Igazolt javítások

- Az eredeti komponensekre épülő fejléc, menü és mobilos elrendezés.
- A meglévő román többletmenük megtartása.
- Natív román navigáció és szakmaútvonalak, az eredeti azonosítók megtartásával.
- Mind a 13 megjelenített országzászló ténylegesen dekódolódott a böngészőben.
- Az eredeti közös térképes vezérlő és a román országkonfiguráció bekötése.
- A napi román cikkvégpont hat valódi cikket szolgál ki az előnézetben is.
- A mesterhirdetéses felület eredeti komponense megmaradt, nem általános pótlóoldal.
- A hiányzó román mesterhirdetéses tiszta cím bekerült a statikus belépők közé.

## Nem teljesített megfelelési feltételek

- A felső reklámhely már megjelenik, de az eredeti háromrészes,
  videót is tartalmazó reklámváltó még nem igazoltan működik.
  A valódi reklámadat és a megjelenítő függvény elérhető;
  a helyes betöltés nem bizonyítja a látható váltó meglétét.
- A külön térképes kereső betöltött vezérlőjének teljes látható
  működését még nem igazolja a böngészős bizonyíték.
- A napi feed hat cikke és a főoldali hírek egységes látható megjelenése
  még ellenőrzendő. A külön hírvégpont élőben üres listát ad;
  annak előnézeti GET-kiszolgálása javítva lett.
- A csomagablakban előkészületi szöveg maradt a teljes eredeti részletek helyett.
- A belső oldalak teljes böngészős auditja a főoldali egyezés hiánya miatt
  nem történt meg. A fordítás teljes készültsége nincs igazolva.

## Védelem

Nem módosult éles PHP, adminadat, kategóriakapcsolat vagy napi cikk.
A regisztrációs, beküldési és vásárlási szünet megmaradt.
Az élesítés előtt a főoldal és valamennyi statikus belépő ugyanahhoz az
ellenőrzött kiadáshoz tartozzon; a belső címek ne maradjanak régi verzión.
