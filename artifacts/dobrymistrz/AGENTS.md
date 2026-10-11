Lengyel e-mailes fiókregisztráció megnyitva mind a négy szerepkörnek, hitelesített Loopia SMTP-vel. Tényleges levélkézbesítés, megerősítés, egyszeri token, belépés és kilépés ellenőrizve. Ellenőrzésnél a www címet használd; meglévő menük, fiókok és nyilvános jóváhagyási korlátok megmaradnak. Részletek: `docs/email-registration-country-status.md`.

A főoldali e-mailes regisztrációs belépő ellenőrzött; a közös országos vezérlő végleges éles visszaolvasása sikeres. Az előnézeti regisztráció az éles fiókoldalt nyitja meg külön lapon.

# dobrymistrz.pl — jóváhagyott hirdetéssáv

## Szlogen betűképe
A lengyel szlogen az élő magyar referenciával azonos Dancing Script Bold betűt használjon, ne Playfair Display Italic betűt. A lengyel ékezetek nem kerülhetnek más helyettesítő betűvel a feliratra. A főoldal mellett a külön HTML-belépős nyilvános menüoldalak is ellenőrizendők. A jóváhagyott lengyel megfogalmazás, írásjelek, márka és a legalsó lábléc megmaradnak. Közös ellenőrzés: `scripts/slogan-engine/audit-typography.cjs`; ez a képfájlok szövegét nem módosítja.

## Kategóriaoldal éles ellenőrzése
- A központi magyar referencia 195 aktív kategóriája megjelenik. A lengyel nevek, a kiegészítő leírások és a közvetlen PHP-leírásoldalak fordításai az éles Loopia-oldalon is átvezetve; az eredeti azonosítók, alkategóriák és URL-ek megmaradtak.
- A kategóriamenü a második helyen, `Kategorie` néven szerepel. Az adminadatok és a regisztrációs szünet változatlanok.

## Kategóriaoldalak közös javításának megőrzése
Az országos kategóriamenü és az index megjelenése a magyar éles mintát követi, lengyel feliratokkal. A közös kiegészítés a meglévő React-elemek szülőjét, keresőmezőit, leírásait és alkategória-hivatkozásait őrizze meg. A nyilvános kiegészítést a Loopia-éles oldalon is ellenőrizni kell; az adminadatok és a regisztrációs szünet nem része ennek a módosításnak.

## Teljes oldalegyezőség

A szakmester.hu éles oldala az összes országos oldal és aloldal közös mintája. A kiírásokat, térképeket, elemek elhelyezését, valamint a funkciók működését és kinézetét is ellenőrizni kell, nem csak a regisztrációt. Az adott ország nyelve, térképe, márkája és saját adatai maradnak. Csak a mojmajstor.eu és a fachmeister.eu központi országválasztó kezdőoldalának külön felépítése kivétel; a lengyel kezdőoldal és aloldalak nem kivételek. Részfelmérés vagy előkészítő űrlap nem bizonyít teljes egyezőséget.

## Privát országos videóelőnézet
A közös OOP PHP-videómodul HTTP_HOST alapján lengyel márkát, feliratokat és tradicionális zenekulcsot választ. Az ország indulás előtti állapota és szünetelő regisztrációja változatlan. Privát tulajdonosi előnézetre előkészítve; automatikus közösségi publikálás kikapcsolva. Jogtiszta zenei katalógus szükséges. Részletek: `../../scripts/master-video-php/README.md`.

Közös admin-alap: a szakmester.hu adminja, lengyel feliratokkal. A keret és nyelvi fájlok elő vannak készítve, de az éles lengyel teljes adminbelépő és funkciókezelők még nincsenek kiépítve. Moderátorok: saját országos admin; az indulás előtti korlátok változatlanok.

Általános szlogen: **Pracujmy razem!** A közelgő indulás státusza és a meglévő tájékoztató szövegek változatlanok.

Időzítés: a képes diák 9 másodpercesek; a videóhirdetés hossza az adminban másodpercben megadható, üresen legfeljebb 15 másodperc. A korábbi általános 9 másodperces leírás csak a képes diákra érvényes.

A központi Bannerek fül mobilnézetében a teljes menü a szerkesztő fölé kerül, látható rácsban; a többi adminfül változatlan marad. Éles ellenőrzéskor az apex és a www HTTPS-tanúsítványát külön kell vizsgálni; egyik sikere nem bizonyítja a másikét.

A tulajdonos a Szakmester.hu jóváhagyott, háromdiás hirdetéssávját minden országos oldalra és adminra kérte. 9 másodperces váltás, 278/294 px kreatív, lengyel „Reklama” felirat és szerkeszthető kék képaláírás. A PL csatorna a magyar főadmin Bannerek fülén külön választható; csak főadmin kezelheti. Közös forrás és célzott kiadás: `scripts/ad-slider/`.

A jóváhagyott tájékoztató oldal tartalma, menüi és kategóriái megmaradnak. A sáv bevezetése nem engedély a teljes piactér, regisztráció, profilok vagy munkahirdetések indítására. A videó és a mintahirdetések bemutatóként jelenjenek meg.