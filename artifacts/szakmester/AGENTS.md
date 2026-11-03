E-mailes fiókregisztráció megnyitva a négy szerepkörnek, hitelesített Loopia SMTP-vel. Tényleges tesztlevélből a négy magyar szerep böngészős regisztrációja, újratöltése, belépése és kilépése ellenőrizve. A fiók privát; nyilvános profil/hirdetés külön jóváhagyást igényel. Részletek: `docs/email-registration-country-status.md`. A részletes mesteradatlap/csomagfolyamat és a meglévő fiókok jogosultságai nem változnak.

A főoldali e-mailes regisztrációs belépő ellenőrzött; a közös országos vezérlő végleges éles visszaolvasása sikeres. Az előnézeti regisztráció az éles fiókoldalt nyitja meg külön lapon.

# szakmester.hu — kötelező javításátvezetés

## Szlogen betűképe
A nyilvános országos oldalak szlogenje az élő magyar referenciával azonos, tényleges Dancing Script Bold betűt használjon. A betűcsaládnév egyezése nem elég. Minden főmenüoldal külön ellenőrizendő, a fizikai HTML-belépők is; az országos szavak és írásjelek, a logószlogen mondatkezdő írásmódja, a márkanév, a ® és a legalsó lábléc megmaradnak. Közös ellenőrzés: `scripts/slogan-engine/audit-typography.cjs`. A webes javítás nem módosítja a képfájlba rajzolt feliratot.

## Teljes oldalegyezőség

A szakmester.hu éles oldala az összes országos oldal és aloldal közös mintája. A kiírásokat, térképeket, elemek elhelyezését, valamint a funkciók működését és kinézetét is ellenőrizni kell, nem csak a regisztrációt. Az adott ország nyelve, térképe, márkája és saját adatai maradnak. Csak a mojmajstor.eu és a fachmeister.eu központi országválasztó kezdőoldalának külön felépítése kivétel; az országos oldalaik és aloldalaik nem kivételek. Részfelmérés vagy előkészítő űrlap nem bizonyít teljes egyezőséget.

## Privát országos videóelőnézet
HTTP_HOST alapján választott márka és nyelv; a mentett országos adatlap adja a célországot. A meglévő regisztrációs piszkozathoz kapcsolódó OOP PHP-modul csak privát videót készíthet, tulajdonosi megtekintéssel és jóváhagyással. Automatikus közösségi publikálás kikapcsolva; csomagot és nyilvános profilt nem aktivál. Jogtiszta zenei katalógus kell; hiányát láthatóan jelzi. Részletek: `../../scripts/master-video-php/README.md`.

## Jóváhagyott háromdiás hirdetéssáv

Közös országos admin-alap: a meglévő magyar admin felépítése, helyi nyelvű feliratokkal. A `scripts/admin-parity` közös keretet és nyelvi szótárakat ad; nem helyettesíti a PHP-funkciókat és nem vonja össze az országok adatait. A moderátorok saját országuk adminjában lépnek be. A teljes funkcióegyezés és a hiányzó országadminok még külön bekötést igényelnek.

Általános szlogen: **Dolgozzunk együtt!** A régi **Ide egy szakmester kell!** csak a Szakmester Keresőben és a főoldali keresőszakaszban jelenjen meg, ne az általános fejlécben vagy mobilmenüben.

Időzítés: a képes diák 9 másodpercesek; a videóhirdetés hossza az adminban másodpercben megadható, üresen legfeljebb 15 másodperc. A korábbi általános 9 másodperces leírás csak a képes diákra érvényes.

A Bannerek fül mobilnézetében a teljes meglévő menü a szerkesztő fölé kerül, látható rácsban; semmilyen menüpont nem tűnik el. A többi adminfül elrendezését ez nem módosítja.

A tulajdonos minden országos oldalra és adminra kérte az átvezetést. Pontosan 3 dia, 9 másodperces váltás, 278/294 px kreatív, narancssárga hirdetésjelölés és szerkeszthető kék képaláírás. Az új szerkesztő a Bannerek fülön van; a magyar főadmin külön HU/NL/RO/PL/IT csatornát választhat, más moderátor nem. A német és délszláv adatok saját országos adminjaikban maradnak. Közös forrás: `scripts/ad-slider/`; célzott kiadás, nem teljes élő PHP vagy React-bundle cseréje. Minden korábbi menü, banneradat és a piactéri szünet megmarad.

Kategórialeírások: a kategórialista, részletes szöveg és alkategóriák előzzék meg a kiegészítő útmutatót; a hosszú cím és bevezető mobilon se vágódjon le. A védett élő szövegek megjelenési hiba miatt nem írhatók felül helyi exporttal. Ha kifejezett tulajdonosi javítás érint hiányzó leírást, előbb készíts privát, hash-ellenőrzött élő mentést; kizárólag a jóváhagyott üres mezőt módosítsd, majd igazold vissza az összes többi rekord és a nyilvános végpont változatlanságát.
- A Gázkészülék javítás, karbantartás és gázszerviz (ID 92) hiányzó részletes leírása a védett élő `admin-data/subcategories.json` fájlban, privát mentés után, kizárólag ezen az egy mezőn lett javítva; a rövid leírás és az összes többi adat változatlan maradt.
- Az élő magyar katalógus jelenleg mind a 139 főszakma és 121 alkategória rövid és részletes mezőjét tartalmazza; a 92-es alkategória a 1050-es főszakmához tartozik. A korábbi javítás nem adott engedélyt más védett rekord módosítására.

## Éles állapot — országos oldalak

- A korábbi, kilenc osztrák/német és délszláv nyelvi változatot érintő kategóriamegjelenítési javítások már élesben vannak; ez nem igazolja az összes országos modul vagy taxonómia azonosságát.
- A WerkBijOns holland oldalon külön, információs célú kategóriakatalógus jelent meg: 3 csoport, 139 főszakma és 121 alkategória, a friss magyar élő leírásmezőkből származó szövegekkel és stringként tárolt azonosítókkal. Ez nem jelenti, hogy a többi ország azonos ID-ket vagy elemszámokat használ.
- A holland kiadás az összes 19 meglévő belépőoldal és a gyökéroldal JS/CSS hivatkozását, valamint a három közös státusz-meta mezőt frissítette. Az új `index-CzjIUF7x.js` és `index-BNAtOoD6.css` bájtra visszaolvasott; a katalógus SHA-256: `2afaf06523631124058a898b12dd267aba4e06077512cdb2365745b69922c041`. A PHP dispatcher, JSON és category-only `.htaccess` kiadása 25 célon sikeres volt.
- A holland útvonalak natív `urlSlug` szülő/gyermek URL-t és a `sourceSlug`, `sourceAliases`, `routeAliases` aliasokat támogatják; a PHP aliasfeloldás szülőre szűkít. A kategóriaoldalak `noindex` állapotúak és nincs `hreflang`. Regisztráció, profil- és megbízáslistázás továbbra is szünetel.
- A tulajdonos kifejezett, minden ismert hiányjavításra kiterjedő utasítása engedélyezte ezt a korlátozott holland információs katalógus-kiadást; ez nem az 148/61 régi holland tervezet minden egyes tételének külön felülvizsgálata, és nem szünteti meg a jövőbeni kategóriamódosítások jóváhagyási szabályát. Ne tekintsd a platform összes függő funkcióját késznek.
- A publisher HTTP-próbái mellett a holland kategóriaút tényleges böngészős ellenőrzése is sikeres: friss www-s index 139 eredménnyel/3 csoporttal, „meubels op maat” keresés 5 találattal, teljes szülőleírás, gyermekleírás és hierarchia, gyermekoldal-frissítés HTTP 200, kereső-visszaállítás 139-re, 390px mobilnézet túlcsordulás és böngészőhiba nélkül; az app-preview mobil gyermekoldal is tiszta. A külön vakmensen-böngészőfolyamat nem történt meg. Nem történt API-írás vagy regisztráció. A www nélküli `werkbijons.eu` útvonalvesztő 301-et publikáció után is újra megerősítették; ez upstream, nem a kiadás javítása. A www-s mély kategóriaútvonalak HTTP 200-at adnak.

Ha a szakmester.hu-n javítást alkalmazunk, ugyanazt a javítást automatikusan át kell vezetni az összes országos testvéroldal megfelelő fő- és aloldalaira is, külön országonkénti kérés nélkül, ugyanabban a munkakörben.

Érintett platformok:
- fachmeister.eu: Ausztria és Németország.
- mojmajstor.eu: Szlovénia, Horvátország, Szerbia latin és cirill változata, Bosznia-Hercegovina, Montenegró és Észak-Macedónia.
- werkbijons.eu: Hollandia.

A javítás csak az összes érintett platform Loopia-éles átvezetése és ellenőrzése után tekinthető késznek. Akadály esetén külön jelezd, mely országon maradt el és miért.

A helyi nyelv, márka, országadatok, jóváhagyott tartalom és jogosultságok maradjanak elkülönítve. A meglévő kategóriajóváhagyási, tartalommegőrzési és élesadat-védelmi szabályokat a központi `replit.md` tartalmazza; az automatikus hibajavítás nem írja felül ezeket.

## Központi rendszervédelem és tulajdonosi kiadás

A tulajdonos a magyar oldal megjelenésének/szerkezetének módosítását saját
jóváhagyásához kötötte. A központi vezérlő: `../../scripts/platform-heart/README.md`.
Az első élő referencia jóváhagyása után a védett PHP/JS/CSS/HTML fájlok változását
`heart.py propose` készíti elő privát módon; kiadás csak a Rendszervédelem
főadminnézetben történő tulajdonosi elfogadással történhet. Közvetlen régi FTPS-kiadás
nem kerülheti meg ezt. A szerkeszthető tartalmak és fiókadatok külön maradnak.