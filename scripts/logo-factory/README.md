# Központi nyomdai logótár

`node scripts/logo-factory/build.cjs` másolja a különálló PHP-szolgáltatást,
az adminmodulokat, a CSS-t és a licencelt DejaVu betűtípust a magyar oldalba,
majd létrehozza/ellenőrzi a tizenkét átlátszó PNG-t.

- Szolgáltatás: `services/LogoFactory.php`; PHP-ból és CLI-ból használható.
- A közvetlen HTTP-hívás nem generálhat fájlokat.
- A PNG-k 4200 pixel szélesek, 300 dpi metaadattal.
- A szlogenes változatokon a felirat: `DOLGOZZUNK ÖSSZE!`.
- A generátor zárol, ideiglenes fájlokból cserél és SHA256-jegyzéket használ.
- Hiányzó/módosult készletet a jogosult adminoldal újragenerál; a hiba látható.
- A PNG raszter, nem vektorfájl: a nyomdai fizikai méretet a gyártóval kell egyeztetni.

Az éles főadmin és az aktív moderátor közös, meglévő hitelesítést használ.
A logótár az `admin/index.php?tab=brand-logos` fül.
A `moderator/index.php` erre irányít, új belépési rendszer nélkül.
A fejlesztői szerepkör-előnézet nem része az éles kiadásnak.

## Célzott éles frissítés

`node scripts/logo-factory/publish.cjs --live`

Csak a felsorolt logó-/panel-/betűtípusfájlok és az aktuális éles adminba
épülő öt célzott kiegészítés kerülhet ki. Nem másol régi adminforrást az
éles kezelő helyére. Eltérő élő adminhorgony vagy egy külön moderátorbelépő
esetén leáll. Ellenőrzi a távoli visszaolvasást és az időközbeni változásokat.

Kisebb javításnál `--file=css/logo-media-panel.css` vagy
`--file=admin/logo-media-panel.php` is megadható.

Jelszó, cookie és privát adminforrás nem kerülhet a kiadási nyugtába.
Az adminforrás ideiglenes mentése csak jogosultságkorlátozott `/tmp` könyvtárba
kerül. A jobseeker slider, a webshop adatai és a meglévő hitelesítési adatok
nem kiadási célpontok.
