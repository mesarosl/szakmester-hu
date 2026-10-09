# Központi nyomdai logótár

`node scripts/logo-factory/build.cjs` másolja a különálló PHP-szolgáltatást,
az adminmodulokat, a CSS-t és a licencelt Inter/Caveat betűtípusokat a magyar oldalba,
majd létrehozza/ellenőrzi a 36 átlátszó PNG-t.

- Szolgáltatás: `services/LogoFactory.php`; PHP-ból és CLI-ból használható.
- A közvetlen HTTP-hívás nem generálhat fájlokat.
- A PNG-k 4200 pixel szélesek, 300 dpi metaadattal.
- Minden márkanév nagybetűs Inter Black (900), mindkét szófél azonos vastagságával, kis ® jellel.
- Minden márkához szlogen nélküli és aranysárga, kézírásos szlogennel ellátott változat készül, világos és sötét textilhez.
- A szlogen a márka saját nyelvén jelenik meg; nem magyarul az idegen országokban.
- A kézírás csak a márkabetűk alsó szélét érinti, hogy a márkanév olvasható maradjon.
- A szlogen a közös `scripts/slogan-engine/config.json` domain-tokenjeiből jön, nem külön kézzel szerkesztett országos táblából.
- SZAKMESTER: `Dolgozzunk össze!`; MOJMAJSTOR: `Da, radimo zajedno!`; FACHMEISTER: `Arbeiten wir zusammen!`.
- WERKBIJONS: `Laten we samenwerken!`; MASTERBUN: `Hai să lucrăm împreună!`; DOBRYMISTRZ: `Pracujme razem!`.
- MASTROLAVORO: `Lavoriamo insieme!`; BERABER: `Beraber çalışalım!`; MANITASPRO: `¡Trabajemos juntos!`.
- A generátor zárol, ideiglenes fájlokból cserél és SHA256-jegyzéket használ.
- Hiányzó/módosult készletet a jogosult adminoldal újragenerál; a hiba látható.
- A PNG raszter, nem vektorfájl: a nyomdai fizikai méretet a gyártóval kell egyeztetni.

Az éles főadmin és az aktív moderátor közös, meglévő hitelesítést használ.
A logótár az `admin/index.php?tab=brand-logos` fül.
A `moderator/index.php` erre irányít, új belépési rendszer nélkül.
A fejlesztői szerepkör-előnézet nem része az éles kiadásnak.

## Egységes oldal-logó és kért ® jelölés

A panel első kártyája a `szakmester_footer_approved.png` letöltése.
Az elutasított lábléc-kimentést a tulajdonos pontosítása alapján az oldalakon
használt fehér–narancs logó váltotta fel; a későbbi tulajdonosi kérés szerint most nagybetűs Inter 900/900 és kis ® jel szerepel rajta.
A belső fájlnév kompatibilitásból megmaradt; a letöltési név
`szakmester-original-registered.png`. Ez ugyanannak a nagybetűs Inter 900/900,
fehér–narancs, ®-es SZAKMESTER változatnak az aliasa, mint a katalógusban.
Az automatikus generálás ezt és a hozzá tartozó hash-jegyzéket is frissíti.
A nyilvános weboldalak fejlécét, szolgáltatásait és az országindítási korlátokat
ez a központi adminlogótári módosítás nem változtatja meg.

Kifejezetten kért friss kimentéshez, helyi CDP-böngészővel:
`node scripts/logo-factory/capture-approved-footer.cjs`.
A ® a tulajdonos kért grafikai jelölése; önmagában nem igazolja a jogi bejegyzést.
Csak központi főadmin/moderátor logótári kiegészítés; a testvéroldalak
nyilvános logói változatlanok, az eredeti csomagkártyákat sem törli.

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
