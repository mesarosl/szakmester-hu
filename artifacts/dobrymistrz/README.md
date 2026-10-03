# dobrymistrz.pl — Wkrótce

A tulajdonos által kért lengyel megfelelője a masterbun.ro indulás előtti
bemutatójának. Saját domain, lengyel szöveg, Lengyelország és Európa.
Nem teljes piactér, nincs regisztráció, beküldés, aktív hirdetés vagy vásárlás.

A Szakmester.hu katalógusának csoportjai, azonosítói, sorrendje és
szülő–alkategória kapcsolatai változatlanok. A román bemutató semleges,
ellenőrzött szakmaleírásainak lengyel változata készül, a magyar
foglalkozásneveket és szülői összefüggéseket is felhasználva.
A magyar–lengyel összehasonlítás külön egyeztető dokumentum.
A fordítás és export nem ír az éles oldalakra.

```
pnpm --dir artifacts/dobrymistrz typecheck
pnpm --dir artifacts/dobrymistrz export:prelaunch
pnpm --dir artifacts/dobrymistrz export:category-review
```

A Loopia-változat a `public/index.html` önálló export, minden szakmaleírás
beágyazva. A `public/prelaunch-check.html` ugyanennek előnézeti másolata.
Minden nyelvi kezelőfelület, találatszám, üres állapot és metaadat lengyel.
A kereső lengyel ékezetek nélküli lekérdezést is támogat.

Éles feltöltés előtt a tulajdonosnak jóvá kell hagynia a lengyel szöveget.
Csak a bemutató exportja kerülhet a domainre, nem a teljes alkalmazás.
Az aktuális tárhelyfájlokat feltöltés előtt össze kell hasonlítani;
más országos domain és kezelt élő adat nem írható felül.