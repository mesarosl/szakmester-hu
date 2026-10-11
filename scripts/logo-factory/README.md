# Központi nyomdai logótár

`node scripts/logo-factory/build.cjs` másolja a különálló PHP-szolgáltatást,
az adminmodulokat, a CSS-t és a licencelt Inter/Caveat betűtípusokat a magyar oldalba,
majd létrehozza/ellenőrzi a 60 átlátszó PNG-t: 12 külön kontextus, öt változattal, köztük külön szerb .RS/.EU, horvát és osztrák csomag.

- Szolgáltatás: `services/LogoFactory.php`; PHP-ból és CLI-ból használható.
- A közvetlen HTTP-hívás nem generálhat fájlokat.
- A PNG-k 4200 pixel szélesek, 300 dpi metaadattal.
- Minden márkanév nagybetűs Inter Black (900), mindkét szófél azonos vastagságával, kis ® jellel.
- Minden márkához szlogen nélküli és aranysárga, kézírásos szlogennel ellátott változat készül, világos és sötét textilhez.
- A szlogen a márka saját nyelvén jelenik meg; nem magyarul az idegen országokban.
- A kézírás csak a márkabetűk alsó szélét érinti, hogy a márkanév olvasható maradjon.
- A szlogen a közös `scripts/slogan-engine/config.json` domain-tokenjeiből jön, nem külön kézzel szerkesztett országos táblából.
- SZAKMESTER: `DOLGOZZUNK EGYÜTT!`; szerb MOJMAJSTOR: `DA, RADIMO ZAJEDNO!`; horvát: `DA, RADIMO SKUPA!`.
- FACHMEISTER: `ARBEITEN WIR ZUSAMMEN!`; osztrák: `PACKEN WIR'S GEMEINSAM AN!`.
- WERKBIJONS: `LATEN WE SAMENWERKEN!`; MASTERBUN: `HAI SĂ LUCRĂM ÎMPREUNĂ!`; DOBRYMISTRZ: `PRACUJMĘ RAZEM!`.
- MASTROLAVORO: `LAVORIAMO INSIEME!`; BERABER: `BERABER ÇALIŞALIM!`; MANITASPRO: `¡TRABAJEMOS JUNTOS!`.
- A tulajdonos pontos szövegei az irányadók, a lengyel Ę-t ne cseréljük ki; a holland látható szójel WERKBIJONS, a domain werkbijons.eu, a meglévő fájlnév megmarad.
- A generátor zárol, ideiglenes fájlokból cserél és SHA256-jegyzéket használ.
- Hiányzó/módosult készletet a jogosult adminoldal újragenerál; a hiba látható. Csak az aktuális katalógussal és fájlhash-sel egyező PNG tölthető le; azonos méretű régi kép nem tartalékmegoldás.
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
A nyilvános márka- és szlogenfeliratok ugyanazt az új nagybetűs konfigurációt használják. Szolgáltatást, domainútvonalat és országindítási korlátot ez nem változtat.

Kifejezetten kért friss kimentéshez, helyi CDP-böngészővel:
`node scripts/logo-factory/capture-approved-footer.cjs`.
A ® a tulajdonos kért grafikai jelölése; önmagában nem igazolja a jogi bejegyzést.
A magyar központi admin/moderátor teljes, meglévő logótára megmarad. A már létező országos adminok saját HTTP_HOST-kontextusuk négy változatát kapják; hiányzó adminalkalmazás nem jön létre.

Az összes kért gyökér ellenőrzéséhez és célzott kiadáshoz: `node scripts/logo-factory/publish-network.cjs --live`.
Ruhaszín-bővítés célzott, adatot és belépést nem módosító kiadása: `node scripts/logo-factory/publish-fabric.cjs --live`.
Pontosan hét ruhaszín: WHITE, GREEN, BLUE, GREY, BLACK, YELLOW, ORANGE.
Fekete/kék/zöld/szürke: fehér–narancs szlogenes kép; fehér/sárga: narancs–kék szlogenes kép.
Narancssárga: fekete első szófél, fehér második szófél, alatta fekete nagybetűs szlogen.
A magyar kép pontos fájlneve `szakmester_on_orange_fabric.png`; minden külföldi változat saját natív márkáját és szlogenjét használja.
Az admin és a meglévő moderátori belépő ugyanazt a hét ruhaszínkártyás táblát használja; az eredeti képkatalógus megmarad.
Ellenőrzések: `php scripts/slogan-engine/tests.php`, `node scripts/slogan-engine/test-uppercase-dom.cjs`,
`python3 scripts/logo-factory/check-font-coverage.py`, `php scripts/logo-factory/test-integrity.php`,
`php scripts/logo-factory/test-fabrics.php`.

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
