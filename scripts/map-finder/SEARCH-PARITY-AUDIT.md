# Országos keresők – 2026. október 5.

Referencia: a tényleges Loopia-éles magyar mesterkereső, nem csak a Replit-előnézet.

## Ellenőrzött keresési felület

| Oldal | Éles állapot | Önálló alkategória | Utcanévmező | Mért görgetési változás |
| --- | --- | --- | --- | --- |
| szakmester.hu | frissítve; 140 alkategória | igen | nincs látható mező | 0 px |
| fachmeister.eu – Németország | frissítve; 103 alkategória | igen | nincs látható mező | 0 px |
| fachmeister.eu – Ausztria | frissítve; 103 alkategória | igen | nincs látható mező | 0 px |
| werkbijons.eu/vakmensen/ | külön oldalfájlja is frissítve; 121 alkategória | igen | nincs látható mező | 0 px |
| mojmajstor.eu/#/majstori | jóváhagyott nyilvános adatokra épülő kiegészítő kereső; 103 alkategória | igen | nincs látható mező | kiválasztás és keresés után is 0 px |
| masterbun.ro | frissített indulás előtti térképes kereső; 140 alkategória | elérhető a választóban | nincs | önálló mobil/desktop interakciómérés még nincs |
| dobrymistrz.pl | éles keresőfrissítés blokkolva | még nincs éles kereső | nincs | nem alkalmazható |
| mastrolavoro.it | helyi közös kód frissítve; éles ellenőrzés blokkolva | éles állapot nem igazolt | nem igazolható | nem alkalmazható |

Az alkategória és szülőkategória együtt azonosítja a választást. A fő kategória és alkategória kombinálható; a szűrési szabályokat a közös tesztek ellenőrzik. A magyar és holland előnézetben az önálló alkategória választását, URL-megőrzését és változatlan görgetési pozícióját is böngészőben ellenőriztük.

A balkáni kiadás a si/hr/ba/me/mk/rs országkonfigurációkat és nyilvános adatforrásokat ellenőrizte. A külön mesteroldali böngészőmérés a horvát gyökéroldalra vonatkozik; a többi ország minden külön útvonala nincs ezzel igazolva.

## Valós korlátok és eltérések

- Lengyel éles oldal: a kereső konfigurációja és PHP-végpontja HTML-oldalt ad vissza, nem a szükséges JSON-adatot. A védett kiadási ellenőrzés megállt; nem telepítettünk jóváhagyatlan katalógust vagy új hátteret.
- Olasz oldal: az apex és www HTTPS-ellenőrzés is DNS `ENOTFOUND` hibával állt meg. A helyi kódfrissítés nem jelent éles megjelenést.
- A román, lengyel és olasz oldal indulás előtti korlátait megőriztük. A román keresés indulás előtti tájékoztatót ad, nem aktivál mesterprofilokat.
- A balkáni régi mesteroldal meglévő keresője és tartalma megmaradt. A kiegészítő kereső külön, jóváhagyott nyilvános adatforrást használ; nem igazolja a régi oldalon szereplő reklámszámokat.
- A magyar élő alkategória-végpont 140, aktív szülőhöz tartozó, csak nyilvános mezőket tartalmazó sort adott. A magyar nyilvános mesterlista üres, a beküldés szünetel. Nem hoztunk létre mintaprofilokat.

## Az audit határa

Ez a keresők és a közvetlenül érintett nyilvános oldalak célzott összevetése. Nem teljes körű országos funkcióazonossági igazolás: minden menüpont, regisztrációs szerepkör, admin- és moderátori folyamat, banner, cikk és munkabörze egyenkénti böngészős ellenőrzése még nincs kész. A meglévő ilyen irányú feladatokat nem tekintjük lezártnak.

## Ellenőrzés és adatvédelem

- Közös keresési/adatvédelmi tesztek, magyar és holland TypeScript-ellenőrzés, PHP- és JavaScript-szintaxis, diffellenőrzés.
- Éles, bejelentkezés nélküli böngészőmérés: `scripts/map-finder/audit-search-ui.cjs`.
- Kiadás közbeni védettfájl-összehasonlítás, éles HTTPS-verziójel és nyilvános adatforrás ellenőrzése mind az öt frissített domainen.
- Teljes főalkalmazás-csomagot, taxonómiát vagy admin által kezelt adatot nem írtunk felül.
