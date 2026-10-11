Osztrák és német e-mailes fiókregisztráció megnyitva a négy szerepkörnek, hitelesített Loopia SMTP-vel. Mindkét országban tényleges levélkézbesítés, megerősítés, egyszeri token, belépés és kilépés ellenőrizve. Az országok és a nyilvános jóváhagyási szabályok maradjanak elkülönítve; a fiók önmagában privát. Részletek: `docs/email-registration-country-status.md`.

A német főoldali munkakeresői regisztrációs belépő javítás után böngészőben is ellenőrzött; a regisztrációs menün kívüli szereptájékoztatók megmaradnak. A végleges közös vezérlő éles visszaolvasása sikeres.

# fachmeister.eu — kötelező javításátvezetés

## Szlogen betűképe
A német és osztrák útvonalakon az élő magyar referenciával azonos Dancing Script Bold betű jelenjen meg. A két ország jóváhagyott, eltérő szlogenje, írásjelei és a márka megmaradnak; a logószlogen mondatkezdő írásmódú. A főmenüoldalak, országváltás és külön belépők ellenőrizendők; a lábléc maradjon legalul. Közös ellenőrzés: `scripts/slogan-engine/audit-typography.cjs`; képfájlba rajzolt feliratot ez nem javít.

## Kategóriaoldalak éles ellenőrzése
- Az osztrák és a német oldalon is megjelenik a központi magyar referencia 195 aktív kategóriája; a három régi kategória és URL megőrzött, külön jelölt.
- A kategóriamenü a második helyen, `Kategorien` néven szerepel. A magyarul maradt nevek és kapcsolódó leírások javítása az éles Loopia-oldalon is megtörtént. Az adminadatok, alkategóriák és regisztrációs korlátok változatlanok.

## Kategóriaoldalak közös javításának megőrzése
A kategóriamenü és az index a magyar éles mintát követi. Ausztria és Németország külön jóváhagyott helyi fordításait kell használni. Az aktív azonosítók központi, csak olvasható nyilvános referencia alapján egyeztethetők; a helyi fordítási kulcsok nem külön kategória-adatbázis. A régi hivatkozások és az alkategóriák maradjanak elérhetők. Az új tételek keresését valódi React-újrarenderelés után is ellenőrizni kell. A javítás nem érinti az adminadatokat vagy a regisztrációs szünetet.

## Teljes oldalegyezőség

A szakmester.hu éles oldala az összes országos oldal és aloldal közös mintája. A kiírásokat, térképeket, elemek elhelyezését, valamint a funkciók működését és kinézetét is ellenőrizni kell, nem csak a regisztrációt. Az adott ország nyelve, térképe, márkája és saját adatai maradnak. Csak a mojmajstor.eu és a fachmeister.eu központi országválasztó kezdőoldalának külön felépítése kivétel; az osztrák és német országos oldalak és aloldalak nem kivételek. Részfelmérés vagy előkészítő űrlap nem bizonyít teljes egyezőséget.

## Privát országos videóelőnézet
A közös OOP PHP-videómodul HTTP_HOST alapján német márkát és feliratokat választ. DE és AT külön tradicionális zenekulcsot kap a mentett országos adatlap alapján. Privát tulajdonosi előnézet és jóváhagyás; automatikus közösségi publikálás kikapcsolva, meglévő indulási korlátok változatlanok. Jogtiszta zenei katalógus szükséges. Részletek: `../../scripts/master-video-php/README.md`.

## Jóváhagyott háromdiás hirdetéssáv

Közös admin-alap: a magyar admin sorrendje és mobilos kerete, német feliratokkal. Az országos PHP-kezelők, DE/AT-adatok és hozzáférések megmaradnak; a nyelvi réteg mentett mezőértéket nem fordíthat át. A moderátorok saját országuk adminjában dolgoznak. A magyar admin további funkcióinak bekötése még szükséges.

Az általános szlogen a magyar hálózati módosítás helyi megfelelője: **Arbeiten wir zusammen!** (DE/AT). Menüt, tájékoztatót vagy keresési funkciót ez nem vált ki.

Időzítés: a képes diák 9 másodpercesek; a videóhirdetés hossza az adminban másodpercben megadható, üresen legfeljebb 15 másodperc. A korábbi általános 9 másodperces leírás csak a képes diákra érvényes.

A Bannerek fül mobilnézetében a teljes meglévő menü a szerkesztő fölé kerül, látható rácsban; semmilyen menüpont nem tűnik el. A többi adminfül elrendezését ez nem módosítja.

A közös, 3 diás, 9 másodperces sáv minden nyilvános oldalon jelenjen meg, 278/294 px kreatívval, német „Werbung” felirattal és kék, szerkeszthető képaláírással. A DE és AT csatornák a saját meglévő adminjuk Bannerek fülén szerkeszthetők; jogosultság és tárolás országonként marad. A közös forrás `scripts/ad-slider/`, a kiadás célzott és élő fájlhashhez kötött. Nem engedély új regisztráció vagy teljes piactér indítására, illetve korábbi menük vagy banneradatok törlésére.

## Kötelező vizuális paritás — országos AT/DE oldalak

- A tulajdonos kifejezetten a szakmester.hu tényleges, élő felületével való teljes és determinisztikus vizuális/funkcionális paritást kérte, nem újratervezést. A már megadott élő referenciafelvétel: `screenshots/szakmester-live-parity-reference.png`; a főoldal további hajtás alatti szerkezetéhez az audit folytatódik.
- A tényleges élő magyar főmenü tíz elemét ebben a sorrendben kell helyi német nyelvre átültetni: Főoldal, Kategóriák, Szakmesterek, Munkabörze, Munkát keresők, Tippek és trükkök, Rólunk, Kapcsolat, Mesterek hirdetései, Webshop. Az AT/DE országválasztás különálló legyen, ne kerülhessen be ismételt ország-, státusz- vagy portál-áttekintési menüpontként a főmenübe.
- A főoldal és minden országos aloldal a magyar élő oldalak szerkezetét és vizuális hierarchiáját követi. Teljes route-archetípusok maradjanak elérhetők; a meglévő aliasok és nem főmenü linkek ne törlődjenek, a másodlagos célok a láblécből továbbra is elérhetők.
- A magyar forrásban meglévő modulokat, zászló- és partnerplatform-elemeket a helyi oldalakhoz kell igazítani. Ne legyen kitalált AT/DE hirdetés, profil, értékelés, partner, kapcsolat, jogi adat, biztosítási fedezet vagy helyi ár. A biztosítási rész maradjon látható és szerkezetében megfelelő, de csak ellenőrzött helyi partnerrel legyen ajánlatkérő; enélkül a státusz legyen őszinte, személyes adatot ne kérjen.
- Az országos publikálás/regisztráció szüneteltetése, noindex, nyelvi és országos adatok, jóváhagyott kategóriák, központi országválasztó, backend/admin védelem és szavazófunkció változatlanul megőrzendő. A főoldali auditfelvétel alapján most végzett részjavítás nem bizonyít teljes paritást, éles kiadást vagy Loopia-ellenőrzést.

Kategórialeírások: mindkét országban a meglévő rövid szöveg két sorban is olvasható a kártyán; a részletes leírás az adatlapon marad. A hosszú kategóriacím és bevezető mobilon törjön sorba, levágás nélkül; a javítás nem változtatja a katalógust.

Ha a szakmester.hu-n javítást alkalmazunk, ugyanazt a javítást automatikusan át kell vezetni a fachmeister.eu osztrák és német országos változatának minden megfelelő fő- és aloldalára is, külön kérés nélkül, ugyanabban a munkakörben.

Ez az összes országos testvéroldalra vonatkozó közös szabály: szakmester.hu, fachmeister.eu (AT, DE), mojmajstor.eu (SI, HR, RS latin és cirill, BA, ME, MK), werkbijons.eu (NL).

A javítás csak az összes érintett platform Loopia-éles átvezetése és ellenőrzése után tekinthető késznek. Akadály esetén külön jelezd, mely országon maradt el és miért.

A helyi nyelv, márka, országadatok, jóváhagyott tartalom és jogosultságok maradjanak elkülönítve. A meglévő kategóriajóváhagyási, tartalommegőrzési és élesadat-védelmi szabályokat a központi `replit.md` tartalmazza; az automatikus hibajavítás nem írja felül ezeket.

## Éles állapot — országos oldalak

- A korábbi, kilenc osztrák/német és délszláv nyelvi változatot érintő kategóriamegjelenítési javítások már élesben vannak; ez nem igazolja az összes országos modul vagy taxonómia azonosságát.
- A WerkBijOns holland oldalon külön, információs célú kategóriakatalógus jelent meg: 3 csoport, 139 főszakma és 121 alkategória, a friss magyar élő leírásmezőkből származó szövegekkel és stringként tárolt azonosítókkal. Ez nem jelenti, hogy a többi ország azonos ID-ket vagy elemszámokat használ.
- A holland kiadás az összes 19 meglévő belépőoldal és a gyökéroldal JS/CSS hivatkozását, valamint a három közös státusz-meta mezőt frissítette. Az új `index-CzjIUF7x.js` és `index-BNAtOoD6.css` bájtra visszaolvasott; a katalógus SHA-256: `2afaf06523631124058a898b12dd267aba4e06077512cdb2365745b69922c041`. A PHP dispatcher, JSON és category-only `.htaccess` kiadása 25 célon sikeres volt.
- A holland natív szülő/gyermek kategória-URL-ek és deklarált forrás-/útvonalaliasok működnek; a kategóriaoldalak `noindex` állapotúak és nincs `hreflang`. A regisztráció, profil- és megbízáslistázás továbbra is szünetel.
- A tulajdonos kifejezett, minden ismert hiányjavításra kiterjedő utasítása engedélyezte ezt a korlátozott holland információs katalógus-kiadást; ez nem az 148/61 régi holland tervezet minden tételének külön felülvizsgálata, és nem szünteti meg a jövőbeni kategóriamódosítások jóváhagyási szabályát. Ne tekintsd a platform összes függő funkcióját késznek.
- A kiadó HTTP-próbái sikeresek voltak (főoldal, regisztráció/névjegy, index, szülő, gyermek, ismeretlen útvonal 404). A holland kategóriaút böngészőben is sikeres: az index 139 találatot/3 csoportot mutatott, a „meubels op maat” keresés 5 találatot adott, a szülő- és gyermekleírás/hierarchia megjelent, gyermekfrissítés HTTP 200-at adott, a „Wissen” visszaállított 139 találatot, és a 390px mobilnézet nem túlcsordult; nem volt böngészőhiba, az app-preview gyermekoldala is tiszta. Külön vakmensen-böngészőellenőrzés nem történt; API-írás és regisztráció sem. A www nélküli kategória-/regisztrációs útvonal útvonalvesztő 301-je publikáció után is megerősítést kapott; a www-s mélylinkek 200-at adnak.