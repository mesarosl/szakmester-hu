A hat ország helyi nyelvű e-mailes fiókregisztrációja megnyitva mind a négy szerepkörnek, hitelesített Loopia SMTP-vel; a szerb latin/cirill választás megmarad. Mind a hat országban tényleges levélkézbesítés, megerősítés, egyszeri token, belépés és kilépés ellenőrizve. Meglévő adatok és nyilvános jóváhagyási korlátok megmaradnak; a fiók privát. Részletek: `docs/email-registration-country-status.md`.

A hat közvetlen országkezdőlap HTTPS-es hash-útvonalra vezet a korábbi könyvtári 403 helyett. A szerb mesterbelépő böngészőben ellenőrzött; a munkakeresői/megrendelői menü saját szerepre mutat. A végleges közös vezérlő éles visszaolvasása sikeres.

# mojmajstor.eu — kötelező javításátvezetés

## Szlogen betűképe
Minden jelenlegi országútvonal szlogenje az élő magyar referenciával azonos Dancing Script Bold betűt használjon. A jóváhagyott szavak, írásjelek és írásmód, a MOJMAJSTOR márka és a legalsó lábléc megmaradnak. A főmenüoldalak és országváltások külön ellenőrizendők; helyi karaktereknél a tényleges helyettesítő betűt is vizsgáld. Közös ellenőrzés: `scripts/slogan-engine/audit-typography.cjs`; a képfájlok szövegét ez nem módosítja.

## Kategóriaoldalak éles ellenőrzése
- A szlovén, horvát, bosnyák, montenegrói, macedón és mindkét szerb írásmódú oldalon a központi referencia 195 aktív kategóriája megjelenik; a régi kategóriák és URL-ek megőrzöttek.
- A második menüpont helyi neve `Kategorije`, szerb cirillül `Категорије`, macedónul `Категории`. A magyarul maradt kategórianevek és kapcsolódó leírások javítása az éles Loopia-oldalon is átvezetve. Az adminadatok és regisztrációs korlátok változatlanok.

## Kategóriaoldalak közös javításának megőrzése
A kategóriamenü és az index a magyar éles mintát követi, mind a hat ország helyi nyelvén, Szerbiában latin és cirill változattal. Az aktív azonosítók központi, csak olvasható nyilvános referencia alapján egyeztethetők. A helyi hivatkozások nem feltétlenül tartalmaznak számszerű azonosítót: az eredeti fordítási kulcsokat is figyelembe kell venni. A régi hivatkozások, az alkategóriák és a keresés maradjanak működőképesek; a javítás nem érinti az adminadatokat vagy a regisztrációs szünetet.

## Teljes oldalegyezőség

A szakmester.hu éles oldala az összes országos oldal és aloldal közös mintája. A kiírásokat, térképeket, elemek elhelyezését, valamint a funkciók működését és kinézetét is ellenőrizni kell, nem csak a regisztrációt. Az adott ország nyelve, írásmódja, térképe, márkája és saját adatai maradnak. Csak a mojmajstor.eu és a fachmeister.eu központi országválasztó kezdőoldalának külön felépítése kivétel; a hat délszláv országos oldal és aloldalaik nem kivételek. Részfelmérés vagy előkészítő űrlap nem bizonyít teljes egyezőséget.

## Privát országos videóelőnézet
A közös OOP PHP-videómodul a domain márkáját, majd a mentett RS/HR/SI/BA/ME/MK országos adatlap nyelvét és tradicionális zenéjét választja. Privát tulajdonosi előnézet és jóváhagyás; automatikus közösségi publikálás kikapcsolva, meglévő indulási korlátok változatlanok. Jogtiszta zenei katalógus szükséges. Részletek: `../../scripts/master-video-php/README.md`.

## Jóváhagyott háromdiás hirdetéssáv

Közös admin-alap: a magyar admin sorrendje és mobilos kerete, országos nyelvű feliratokkal. A szerb URL-ben megadott latin/cirill írásmód elsőbbséget élvez a tárolt beállítással szemben. A moderátorok saját országuk adminjában dolgoznak; a szerveres országjogosultság és mentett adatok elkülönítése megmarad. A magyar admin további funkcióinak bekötése még szükséges.

Új általános szlogen: **Radimo zajedno!**; szlovénül **Delajmo skupaj!**, szerb cirillül **Радимо заједно!**, macedónul **Да работиме заедно!**. Az URL-hez választott nyelv/írásmód érvényes a szlogenre is; a tájékoztatók maradnak.

Időzítés: a képes diák 9 másodpercesek; a videóhirdetés hossza az adminban másodpercben megadható, üresen legfeljebb 15 másodperc. A korábbi általános 9 másodperces leírás csak a képes diákra érvényes.

A Bannerek fül mobilnézetében a teljes meglévő menü a szerkesztő fölé kerül, látható rácsban; semmilyen menüpont nem tűnik el. A többi adminfül elrendezését ez nem módosítja.

A közös, 3 diás, 9 másodperces sáv minden országos nyilvános oldalon jelenjen meg, 278/294 px kreatívval, helyi hirdetésfelirattal és kék, szerkeszthető képaláírással. SI/HR/BA/ME/RS/MK saját adminjuk Bannerek fülén szerkeszthető; szerb latin és cirill tartalom külön csatorna ugyanazon szerb jogosultság alatt. Közös forrás: `scripts/ad-slider/`. Országos adatot, korábbi menüt vagy bannert a kiadás nem írhat felül; a teljes piactéri szünet megmarad.

## Országos felületek vizuális paritása

- A mojmajstor.eu minden országos kezdő- és aloldala a szakmester.hu tényleges élő kiadásának megfelelő szerkezetet és vizuális hierarchiát kövesse; önálló egyszerűsített sablon nem elfogadható. A főoldali referenciakép: `screenshots/szakmester-live-parity-reference.png`.
- Az élő magyar fejléc tízpontos sorrendjének pontos helyi megfelelője: Főoldal, Kategóriák, Szakmesterek, Munkabörze, Munkát keresők, Tippek és trükkök, Rólunk, Kapcsolat, Mesterek hirdetései, Webshop. Országválasztó és szerb írásmódváltó csak a főmenün kívül lehet.
- Az országos útvonalak, lokalizált kategóriaadatok, aliasok, oldalak, lábléc-funkciók és meglévő hozzáférés-védelem megőrzendők. A szünetelő publikálás/regisztráció nem aktiválható; helyi partner és ellenőrzött adatok nélkül nincs biztosítási ajánlatkérő űrlap, kitalált profil, hirdetés, értékelés, ár vagy jogi/partneri állítás.
- A biztosítás helyi elérhetetlenség esetén is az élő magyar oldal struktúráját és vizuális hierarchiáját kövesse, de egyértelműen jelezze a helyi elérhetőség hiányát. Testvéroldali zászlókhoz valódi zászlóképet használj, ne emoji-helyettesítőt.
- A magyar élő oldal szerkezetének és forrásainak auditja folyamatban van; részjavítás nem jelent teljes paritást, közzétételt vagy éles ellenőrzést.

Kategórialeírások: minden ország és mindkét szerb írásmód a meglévő helyi rövid szöveget jelenítse meg a kategóriakártyán és alkategória-hivatkozáson. A részletes szöveg megmarad; hosszú cím vagy bevezető mobilon sem vágódhat le. Nincs katalógus- vagy szövegátírás.

Ha a szakmester.hu-n javítást alkalmazunk, ugyanazt a javítást automatikusan át kell vezetni a mojmajstor.eu minden megfelelő országos fő- és aloldalára is, külön kérés nélkül, ugyanabban a munkakörben.

Helyi hatókör: Szlovénia, Horvátország, Szerbia latin és cirill változata, Bosznia-Hercegovina, Montenegró és Észak-Macedónia.

Ez az összes országos testvéroldalra vonatkozó közös szabály: szakmester.hu, fachmeister.eu (AT, DE), mojmajstor.eu (SI, HR, RS latin és cirill, BA, ME, MK), werkbijons.eu (NL).

A javítás csak az összes érintett platform Loopia-éles átvezetése és ellenőrzése után tekinthető késznek. Akadály esetén külön jelezd, mely országon maradt el és miért.

A helyi nyelv és a választott szerb írásmód a teljes felületen érvényesüljön; márka, országadatok, jóváhagyott tartalom és jogosultságok maradjanak elkülönítve. A meglévő kategóriajóváhagyási, tartalommegőrzési és élesadat-védelmi szabályokat a központi `replit.md` tartalmazza; az automatikus hibajavítás nem írja felül ezeket.

## Éles állapot — országos oldalak

- A korábbi, kilenc osztrák/német és délszláv nyelvi változatot érintő kategóriamegjelenítési javítások már élesben vannak; ez nem igazolja az összes országos modul vagy taxonómia azonosságát.
- A WerkBijOns holland oldalon külön, információs célú kategóriakatalógus jelent meg: 3 csoport, 139 főszakma és 121 alkategória, a friss magyar élő leírásmezőkből származó szövegekkel és stringként tárolt azonosítókkal. Ez nem jelenti, hogy a többi ország azonos ID-ket vagy elemszámokat használ.
- A holland kiadás az összes 19 meglévő belépőoldal és a gyökéroldal JS/CSS hivatkozását, valamint a három közös státusz-meta mezőt frissítette. Az új `index-CzjIUF7x.js` és `index-BNAtOoD6.css` bájtra visszaolvasott; a katalógus SHA-256: `2afaf06523631124058a898b12dd267aba4e06077512cdb2365745b69922c041`. A PHP dispatcher, JSON és category-only `.htaccess` kiadása 25 célon sikeres volt.
- A holland natív szülő/gyermek kategória-URL-ek és deklarált forrás-/útvonalaliasok működnek; a kategóriaoldalak `noindex` állapotúak és nincs `hreflang`. A regisztráció, profil- és megbízáslistázás továbbra is szünetel.
- A tulajdonos kifejezett, minden ismert hiányjavításra kiterjedő utasítása engedélyezte ezt a korlátozott holland információs katalógus-kiadást; ez nem az 148/61 régi holland tervezet minden tételének külön felülvizsgálata, és nem szünteti meg a jövőbeni kategóriamódosítások jóváhagyási szabályát. Ne tekintsd a platform összes függő funkcióját késznek.
- A kiadó HTTP-próbái sikeresek voltak (főoldal, regisztráció/névjegy, index, szülő, gyermek, ismeretlen útvonal 404). A holland kategóriaút böngészőben is sikeres: az index 139 találatot/3 csoportot mutatott, a „meubels op maat” keresés 5 találatot adott, a szülő- és gyermekleírás/hierarchia megjelent, gyermekfrissítés HTTP 200-at adott, a „Wissen” visszaállított 139 találatot, és a 390px mobilnézet nem túlcsordult; nem volt böngészőhiba, az app-preview gyermekoldala is tiszta. Külön vakmensen-böngészőellenőrzés nem történt; API-írás és regisztráció sem. A www nélküli kategória-/regisztrációs útvonal útvonalvesztő 301-je publikáció után is megerősítést kapott; a www-s mélylinkek 200-at adnak.