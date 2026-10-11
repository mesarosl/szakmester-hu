Holland e-mailes fiókregisztráció megnyitva mind a négy szerepkörnek, hitelesített Loopia SMTP-vel. Tényleges levélkézbesítés, megerősítés, egyszeri token, belépés és kilépés ellenőrizve. Ellenőrzésnél a www címet használd; meglévő menük, fiókok és nyilvános jóváhagyási korlátok megmaradnak. Részletek: `docs/email-registration-country-status.md`.

A főoldali e-mailes regisztrációs belépő ellenőrzött; a közös országos vezérlő végleges éles visszaolvasása sikeres. Az előnézeti regisztráció az éles fiókoldalt nyitja meg külön lapon.

# werkbijons.eu — kötelező javításátvezetés

## Szlogen betűképe
A holland szlogen az élő magyar referenciával azonos, tényleges Dancing Script Bold betűt használjon, ne a Regular változatot. Minden nyilvános főmenüoldal és külön HTML-belépő ellenőrizendő. A jóváhagyott holland szavak, írásjelek, a WERKBIJONS márka és a legalsó lábléc megmaradnak. Közös ellenőrzés: `scripts/slogan-engine/audit-typography.cjs`; a képfájlba rajzolt szlogent ez nem javítja.

## Kategóriaoldal éles ellenőrzése
- A központi magyar referencia 195 aktív kategóriája megjelenik. A holland nevek, a kiegészítő leírások és a közvetlen PHP-leírásoldalak fordításai az éles Loopia-oldalon is átvezetve; az eredeti azonosítók, alkategóriák és URL-ek megmaradtak.
- A kategóriamenü a második helyen, `Categorieën` néven szerepel. Az adminadatok és a regisztrációs szünet változatlanok.

## Kategóriaoldalak közös javításának megőrzése
Az országos kategóriamenü és az index megjelenése a magyar éles mintát követi, helyi feliratokkal. A közös kiegészítés a meglévő React-elemek szülőjét, keresőmezőit és hivatkozásait őrizze meg. A holland bádogos-jelenet felirata Zinkwerker, nem Loodgieter. A nyilvános kiegészítést a Loopia-éles oldalon is ellenőrizni kell; az adminadatok és a regisztrációs szünet nem része ennek a módosításnak.

## Teljes oldalegyezőség

A szakmester.hu éles oldala az összes országos oldal és aloldal közös mintája. A kiírásokat, térképeket, elemek elhelyezését, valamint a funkciók működését és kinézetét is ellenőrizni kell, nem csak a regisztrációt. Az adott ország nyelve, térképe, márkája és saját adatai maradnak. Csak a mojmajstor.eu és a fachmeister.eu központi országválasztó kezdőoldalának külön felépítése kivétel; a holland kezdőoldal és aloldalak nem kivételek. Részfelmérés vagy előkészítő űrlap nem bizonyít teljes egyezőséget.

## Privát országos videóelőnézet
A közös OOP PHP-videómodul HTTP_HOST alapján holland márkát, feliratokat és tradicionális zenekulcsot választ. Privát tulajdonosi előnézet és jóváhagyás; automatikus közösségi publikálás kikapcsolva, meglévő indulási korlátok változatlanok. Jogtiszta zenei katalógus szükséges. Részletek: `../../scripts/master-video-php/README.md`.

## Jóváhagyott háromdiás hirdetéssáv

Közös admin-alap: a szakmester.hu adminja, holland feliratokkal. A közös keret és nyelvi fájlok elő vannak készítve, de az éles holland teljes adminbelépő és funkciókezelők még nincsenek kiépítve. A moderátorok saját országuk adminjában lépjenek be; a piactéri szünet marad.

Általános szlogen: **Laten we samenwerken!**, a magyar „Dolgozzunk együtt!” helyi megfelelője, asztali és mobilos fejlécben is.

Időzítés: a képes diák 9 másodpercesek; a videóhirdetés hossza az adminban másodpercben megadható, üresen legfeljebb 15 másodperc. A korábbi általános 9 másodperces leírás csak a képes diákra érvényes.

A központi Bannerek fül mobilnézetében a teljes menü a szerkesztő fölé kerül, látható rácsban; a többi adminfül változatlan marad.

A közös, 3 diás, 9 másodperces sáv minden meglévő holland belépőre és kategóriaoldalra kerüljön át, 278/294 px kreatívval, „Advertentie” felirattal és szerkeszthető kék képaláírással. Az NL csatorna a magyar főadmin Bannerek fülén választható; kizárólag főadmin kezelheti, a magyar csatorna adataitól elkülönül. Közös forrás: `scripts/ad-slider/`. A hirdetéssáv nem teljes piactéri indulás; minden meglévő információs oldal és navigáció marad.

Kategórialeírások: a holland információs célú kategóriakatalógus kiadása már engedélyezett és élesben elérhető. Ez kizárólag a friss magyar élő leírásmezőkből felépített, 3 csoportos, 139 főkategóriás és 121 alkategóriás NL-katalógusra vonatkozik; azonosítóit stringként tárolja. A nyilvános kategóriaoldalak tájékoztató jellegűek, `noindex` állapotúak, `hreflang` nélküliek; regisztráció, profil- és megbízáslistázás továbbra is szünetel.

## Éles holland kategóriakiadás

- A tulajdonos kifejezett, minden ismert hiányjavításra kiterjedő utasítása engedélyezte ezt a korlátozott, információs kategóriakiadást. Ez nem az összes régi, 148 főkategóriás/61 alkategóriás holland tervezet minden tételének külön felülvizsgálata: ezek a régi tervezetek nem kerültek kiadásra. Jövőbeli kategóriamódosítás, új tartalom vagy funkció továbbra is külön jóváhagyást igényel.
- A magyar élő katalógus most 139/139 fő- és 121/121 alkategória-rövid/részletes leírásmezőt tartalmaz; a korábbi, védett, egymezős javítás a 92-es gyermeket a 1050-es főszakmához tartozóként egészítette ki. Ez az NL-katalógusra adott engedély nem állítja, hogy minden ország ID-je vagy kategóriaszáma azonos.
- A kiadás mind a 19 meglévő statikus belépőt és a gyökéroldalt új JS/CSS hivatkozásra, továbbá a három közös státusz-meta értékre frissítette. Végleges bundle: `index-CzjIUF7x.js` és `index-BNAtOoD6.css`; katalógus SHA-256: `2afaf06523631124058a898b12dd267aba4e06077512cdb2365745b69922c041`. A kiadó 25 célt publikált és visszaolvasott, köztük a PHP dispatchert, a kategória-JSON-t és a category-only `.htaccess`-t. Privát terv és eredeti mentések: `/tmp/werkbijons-category-routes-Biq2fZ/manifest.json`.
- A natív szülő- és gyermek-URL-ek a kanonikus holland slugokat használják; a PHP dispatcher a `sourceSlug`, `sourceAliases` és `routeAliases` értékeket szülőn belül oldja fel. A publisher HTTP-próbái a főoldalt, regisztrációt, bemutatkozó oldalt, kategóriaindexet, szülő- és gyermekútvonalat (200), valamint az ismeretlen útvonalat (404) ellenőrizték. A tényleges holland böngészős journey is sikeres: friss www-s index 139 eredménnyel és 3 csoporttal; „meubels op maat” 5 találattal; teljes szülőleírás; teljes gyermekleírás és hierarchia; gyermekoldal-frissítés HTTP 200; „Wissen”/reset után 139 találat; 390px mobilnézet vízszintes túlcsordulás és böngészőhiba nélkül. Az app-preview mobil gyermekoldala tiszta. A külön Vakmensen böngészőfolyamatot nem ellenőrizték; API-írás és regisztráció nem történt.
- Ismert, nem javított upstream viselkedés: a www nélküli `werkbijons.eu` kategória- és regisztrációs útvonalak 301-gyel a `https://www.werkbijons.eu/` gyökérre irányulnak, elveszítve az útvonalat; ezt publikáció után is újra ellenőrizték. Ez a FTP-kiadás előtti szolgáltatói viselkedés, nem a kategóriapublisher kódja. A www-s mély kategóriaútvonalak 200-at adnak.
- A korábbi, kilenc osztrák/német és délszláv nyelvi változatot érintő kategóriamegjelenítési javítások már élesben vannak; ettől sem tekinthető minden függő országos funkció vagy taxonómia elkészültnek.

Ha a szakmester.hu-n javítást alkalmazunk, ugyanazt a javítást automatikusan át kell vezetni a werkbijons.eu holland változatának minden megfelelő fő- és aloldalára is, külön kérés nélkül, ugyanabban a munkakörben.

Ez az összes országos testvéroldalra vonatkozó közös szabály: szakmester.hu, fachmeister.eu (AT, DE), mojmajstor.eu (SI, HR, RS latin és cirill, BA, ME, MK), werkbijons.eu (NL).

A javítás csak az összes érintett platform Loopia-éles átvezetése és ellenőrzése után tekinthető késznek. Akadály esetén külön jelezd, mely országon maradt el és miért.

A helyi nyelv, márka, országadatok, jóváhagyott tartalom és jogosultságok maradjanak elkülönítve. A meglévő kategóriajóváhagyási, tartalommegőrzési és élesadat-védelmi szabályokat a központi `replit.md` tartalmazza; az automatikus hibajavítás nem írja felül ezeket.

## Kötelező élő HU-paritás a WerkBijOns felületén

- A tulajdonos teljes, determinisztikus vizuális és szerkezeti egyezést kér a ténylegesen élő szakmester.hu megfelelő oldal-archetípusaival, nem önálló újratervezést. A legfrissebb, tulajdonos által megadott referencia: `screenshots/szakmester-live-parity-reference.png`; az élő oldal megelőzi a korábbi, forrásból feltételezett menüszámot és sorrendet.
- A főmenü pontosan tíz elemének sorrendje: Főoldal, Kategóriák, Szakmesterek, Munkabörze, Munkát keresők, Tippek és trükkök, Rólunk, Kapcsolat, Mesterek hirdetései, Webshop. Ezek helyi holland megfelelői maradnak a főmenüben; állapot-, fiók-, ország- és egyéb link nem kerülhet oda duplikált menüpontként. A régi útvonalak és aliasok megmaradnak, nem főmenüs linkjeik a láblécben érhetők el.
- A főoldal forrás szerinti sorrendje: hero slider → szüneteltetési tájékoztató → kereső/masthead → holland térkép és kategóriák → felső banner és hírek/ajánlatok → bemutatkozás → működés bemutatása → középső bannerhely → munkabörze → további szerkesztőségi blokkok, hirdetések, munkakeresők, árjegyzék és kategóriák → információs sáv → biztosítási szakasz közvetlenül az oldal lábléce előtt. A bannerhely maradhat üres, de nem jelenhet meg kitalált hirdetés.
- Minden aktív aloldal-archetípusnak — kategóriaindex/szülő/gyermek, kereső, munkabörze, munkakeresők, tippek/cikkek, hirdetések/webshop/árak, kapcsolat/rólunk/jogi és mindhárom szerepkör — az élő magyar megfelelő teljes szerkezete legyen holland nyelven; a meglévő kategóriaadatok, route-ok, aliasok, SEO/noindex és működő vezérlők megőrzendők.
- Az oldal Hollandia adatait és a már jóváhagyott helyi holland leírásokat használja. Nem jelenhet meg kitalált hirdetés, értékelés, kapcsolat, jogi állítás vagy biztosítási partner/fedezet; a regisztráció és a publikálás továbbra is szünetel. A biztosítási szakasz vizuális szerkezete maradjon meg, a helyi partner hiányát és a kikapcsolt jelentkezést egyértelműen közölje.
- A testvéroldalak zászlói tényleges SVG eszközök legyenek, ne emoji vagy szöveges helyettesítő. Az ismert testvérországok és szavazási szolgáltatás maradjanak meg; a bővítési szavazat meglévő központi végpontja továbbra is a `https://www.szakmester.hu/php/country-vote.php`.
- Csak ezt az artefaktumot szabad módosítani. Ne módosíts backend-et, shared libet, adminisztrációt, más artefaktumot, függőséget vagy közzétételi beállítást. Forráskód-paritás vagy helyi ellenőrzés nem jelenti az élő holland kiadást; ne állítsd, hogy a Loopia éles ellenőrzés megtörtént, amíg külön nem igazolt.

Módosítás előtti biztonságos forrás-alapállapot (SHA-256):

- `src/App.tsx` — `755f201fd886a1ce63d4eed60573e273c1574b43e9bf9b37e7229ad4e95edf55`
- `src/pages/CategoryJourneys.tsx` — `c9ed758b5716cec7b21ebb9a902fc766848dc244351d5bce50d7896375b99289`
- `src/pages/CategoryJourneys.css` — `69794c3628a3d45a7ab48d3b9e40bdac95375d7a5c84c1ddab8a0891234f2f61`
- `src/index.css` — `58f63b711fb61e2f2d8cd257f0b9ec11d2f6bec21774d8ca2a67b86805e780e3`
- `src/components/SiteFooter.tsx` — `9f261bcacb897fe6bcc556fc8ae89c14fe10c403859d28cdcd0ec9e2c12d1886`
- `src/components/SiteFooter.css` — `b76941b9e95f407d500451a1a36624108a2df6e599fbd0cab4878e7bc0bf0f1d`
- `src/pages/PausedPages.tsx` — `9aee262f13be51fab09139246a3f9b9d8d9b3d13e5c961e8cb312e5f13a9bb87`
- `src/pages/PausedPages.css` — `8a2eacc0f6eb7864d486968bcd076e92b8a4104b681618f7161a90182c28ffb1`