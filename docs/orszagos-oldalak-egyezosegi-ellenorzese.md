# Országos oldalak egyezőségi ellenőrzése

Alapellenőrzés dátuma: 2026-10-01. A holland kategóriakiadás alábbi állapotkiegészítése az újabb publikációs jelentésen alapul.

## Kötelező minta és hatókör

A minta a tényleges éles **szakmester.hu**, nem egy korábbi leírás vagy egy eltérő, még nem publikált projektverzió.

Céloldalak: Fachmeister Ausztria és Németország; MojMajstor Szlovénia, Horvátország, Szerbia (latin és cirill), Bosznia-Hercegovina, Montenegró, Észak-Macedónia; WerkBijOns Hollandia.

A nyelv, az ország, a márkanév, a térkép és az ellenőrzött helyi adatok természetesen helyiek. A közös oldalstruktúra és a megfelelő funkciók nem lehetnek önálló, egyszerűsített helyettesítések. Az országok tartalmai és jogosultságai nem keverhetők össze. A különleges központi országválasztó kezdőoldalak nem törölhetők.

## Mit bizonyítanak az ellenőrzések?

- **Forrásellenőrzés:** melyik útvonal melyik ténylegesen aktív komponenst használja; a szunnyadó teljes piactér nem tekinthető az éles működés bizonyítékának.
- **Fordítás és renderelés:** típusellenőrzés, statikus build, megjelenített felületelemek és helyes útvonalak.
- **Éles kiadás:** védett élesfájl-összevetés, célzott FTPS-feltöltés, visszaolvasás és HTTPS-en az új fájlok ellenőrzése.
- **Böngészős ellenőrzés:** valóban látható és használható-e az adott oldal, a szűrő állapota, a mobilmenü és a visszanavigálás.

Egy HTTP 200 válasz nem bizonyítja a megfelelő aloldal megjelenését. Egy sikeres build nem bizonyítja az éles működést. A nem elvégzett böngészős vagy adatmentési ellenőrzés nem jelölhető sikeresnek.

## Tételes funkciómátrix

| Terület | Követelmény | Feltárt eltérés / ellenőrzési feltétel |
|---|---|---|
| Fejléc és főmenü | Azonos hierarchia, márka/szlogen, bejelentkezési és háromszerepes regisztrációs belépők, mobilmenü | Több ország külön fejlécet használ; a holland és délszláv szerepválasztás hiányos volt. Helyi telefon vagy közösségi profil nem található ki. |
| Lábléc | Azonos navigációs/jogi/kapcsolati oszlopstruktúra és minden megfelelő aloldali hivatkozás | A német és délszláv változatok eltérő láblécet használtak; a délszláv országos aloldalakon hiányoztak a közös nemzetközi blokkok. |
| Testvéroldalak és szavazás | Elérhető, helyileg feliratozott hivatkozások; ugyanaz a tartós közös számláló | Külön böngészőszámláló nem elfogadható. A közös PHP-eredmény és szavazott állapot a forrás. |
| Főoldal | Egyező szakaszok, sorrend, kártyák, bannerek, térkép és üres állapotok | A külön országos sablonok nem minden pontban azonosak a magyar főoldallal. Nem igazolható teljes egyezés pusztán a szakaszok neve alapján. |
| Mesterkereső | Kategória/alkategória, helyi terület, irányítószám/utca, keresés, URL-állapot, visszaállítás, eredményállapot | A testvéroldalakon korábban csak általános szöveg/terület szűrés volt. A holland info-only kategóriakatalógus engedélyezett; ez nem aktiválja a profilokat vagy a listázást. |
| Munkabörze | Kategória/alkategória, helyi terület/település, rendezés, szűrőösszegzés, URL és visszanavigálás | A testvéroldalak keresőfelülete egyszerűsített volt; élesben külön országos, jóváhagyott adatok szükségesek. |
| Munkakeresők | Kategória/alkategória, helyi terület/ország, munkavégzés típusa, státusz, szöveg és valós állapotkezelés | A külföldi szűrők nem feleltek meg a magyar felületnek. Az üres feedből nem szabad a választható területeket levezetni. |
| Nyilvános adatlapok | Megfelelő részletező, visszalépés, nem található és jogosultsági állapot | Egyik ország sem jeleníthet meg más országhoz tartozó profilt/feladatot. A holland kategóriák info-only részletezője elérhető; nyilvános profil- és megbízásszolgáltatás továbbra sincs. |
| Kategóriák és alkategóriák | Kereshető áttekintő, részletes leírások, szolgáltatások és kapcsolódó keresési útvonalak | A holland, info-only katalógus 139 fő- és 121 alkategóriát tartalmaz. Ez nem bizonyítja a többi ország taxonómiájának azonos elemszámát vagy ID-it; más országos adatot jóváhagyás nélkül nem szabad átírni. |
| Cikkek és cikkadatlapok | Valós helyi lista/részletező, kép/kivonat/tartalom, üres/hiba állapot | A külföldi országos cikkoldalak sok helyen általános tájékoztató helyettesítések, nem a magyar cikkmodul megfelelői. |
| Mesterhirdetések | Egyező oldalszerkezet, helyi hirdetések, jogosultság és állapotok | Több országban egyszerű státuszoldal helyettesíti a részletes hirdetési modult. Nem adhatók hozzá fiktív hirdetések. |
| Webshop | Egyező előnézeti/navigációs szerkezet és korrekt elérhetőség | Több országban egyetlen előkészítési szöveg helyettesíti a magyar struktúrát. Nem aktiválható helyi termék/fizetés nélkül. |
| Árjegyzék | Azonos tájékoztatási szerkezet, országonként jóváhagyott feltételek | Magyar összegek és feltételek nem másolhatók külföldi ajánlatként. A puszta „nincs ár” bekezdés nem teljes szerkezeti egyezés. |
| Rólunk, kapcsolat | Külön helyi oldalak, megfelelő oldalstruktúra és igazolt kapcsolati csatorna | A helyi elérhetőségek és üzemeltetői adatok hiányosak. Nem állítható működő üzenetküldés sikeres szerveroldali kézbesítés nélkül. |
| Jogi oldalak | Megfelelő helyi feltételek, adatvédelem, cookie, impresszum és szabályzat | A magyar üzemeltető vagy jogi szöveg nem másolható országos helyi tényként. A holland hivatalos adatok hiánya külön akadály. |
| Bejelentkezés és szerepkörök | A megfelelő három szerepkör, hiteles helyi fiókkezelés és jogosultság | A szüneteltetett szerepválasztó nem azonos a működő regisztrációval. Az országos fiók/adatmentési/hitelesítési szolgáltatások külön igazolást igényelnek. |
| Mobil/tablet/asztali | Ugyanazon megfelelő oldal felismerhető azonos struktúrával, használható menüvel/szűrőkkel | A forrásban lévő media query nem bizonyítja a renderelt képernyő egyezését. Különböző országnyelvek és a szerb írásmódok is ellenőrzendők. |
| Mélylinkek és aliasok | Direkt útvonal, lekérdezési paraméter, hash/clean URL, visszalépés és frissítés | A nem-www MojMajstor, valamint a `werkbijons.eu` kategória-/regisztrációs útvonalának upstream átirányítása útvonalvesztést okoz; a www-s mélylinkeket külön kell ellenőrizni. |
| Admin és publikáció | A helyi admin által jóváhagyott tartalom valóban a megfelelő ország nyilvános oldalán jelenjen meg | A szerveres mentés vagy egy külön adminoldal önmagában nem biztosít nyilvános funkcióparitást. Élő adminadat nem írható felül frontend kiadással. |

## A teljes azonosság lezárásának feltételei

1. Minden fenti területnek külön, ellenőrzött eredménye legyen minden célországban és mindkét szerb írásmódban.
2. A hiányzó modul ne legyen általános szöveges státuszoldallal sikeresnek minősítve.
3. A függő helyi tartalmak, kategóriajóváhagyások és működő országos szolgáltatások legyenek rendezve.
4. Az éles oldalak böngészős működése és az érintett adatmentési folyamatok legyenek bizonyítottak.
5. Meglévő menü/oldal/tartalom eltávolításához, a kategóriák módosításához és nem visszafordítható változtatáshoz külön jóváhagyás szükséges.

**Jelen ellenőrzés nem teljes azonossági tanúsítás.** A korábbi láblécjavítások és a jelenlegi első szerkezeti/keresőfelületi javítások nem teszik az összes modult automatikusan azonosnak.

## Kategóriaeltérések, amelyeket külön egyeztetni kell

Az élő magyar JSON és a főszakmánként lekért alkategória-végpont 2026-10-01-i összevetése:

- Élő magyar lista: **139 főszakma, 121 alkategória**.
- A német/osztrák és délszláv fordítási alap: **142 főszakma, 103 alkategória**.
- Három főszakma nincs már az élő magyar listában; mindhárom az otthon/ház csoporthoz tartozott. Nem pusztán inaktív rekordok: a válaszban hiányoznak.

| Főszakma-azonosító | A külföldi alapban még szereplő magyar megnevezés |
|---|---|
| 920 | Garázskapu- és kerítésszerelés |
| 932 | Kéménybélelés |
| 958 | Tetőtér-beépítő |

A 895, 908 és 960 főszakma neve/kanonikus slugja módosult: **Nyílászáró és Árnyékolástechnika**, **Kályhás, cserépkályha- és kandallóépítés**, illetve **Üveges és Üvegtechnika**. A régi magyar slugok aliasokként szerepelnek; külföldi átvezetésnél is meg kell őrizni a régi elérhetőségeket.

A 895 főszakma két korábbi alkategóriája nincs az élő listában: alkategória-ID **1**, „Aluminium ablakok és ajtók cseréje és beépitése”, valamint ID **2**, „Ablak csere és beépítés”. A főszakma- és alkategória-ID-k külön névterek; az alkategória-ID 1 nem a Villanyszerelő főszakma.

### Az élő magyar listában megjelent 20 új alkategória

| Főszakma-ID | Alkategória-ID | Magyar megnevezés |
|---|---|---|
| 895 | 111 | Műanyag ablak és ajtó beépítés, csere |
| 895 | 112 | Fa és prémium alumínium nyílászárók gyártása, szerelése |
| 895 | 113 | Redőny szerelés, javítás és motorizálás (Alu és PVC) |
| 895 | 114 | Zsaluzia, zsalugáter és modern külső árnyékolók |
| 895 | 115 | Szúnyoghálók beépítése és javítása (Fix, rolós, pliszé) |
| 895 | 116 | Beltéri árnyékolás (Szalagfüggöny, roletta, reluxa) |
| 895 | 117 | Napellenzők, pergolák és teraszárnyékolás |
| 895 | 118 | Nyílászáró javítás, szigetelés, zárcsere és ablakbeállítás |
| 895 | 119 | Garázskapu szerelés, automatizálás és szerviz |
| 908 | 106 | Új cserépkályha tervezése és építése |
| 908 | 107 | Cserépkályha átrakás, javítás és időszakos tisztítás |
| 908 | 108 | Kandalló beépítés és egyedi látványkandallók készítése |
| 908 | 109 | Kerti konyhák, kemencék és grillezők építése |
| 960 | 120 | SOS ablaküvegezés és hőszigetelő (Thermo) üvegcsere |
| 960 | 121 | Kirakatüvegezés és nagyméretű portálüvegek cseréje (B2B) |
| 960 | 122 | Egyedi tükör készítés, méretre vágás és fali tükör szerelés |
| 960 | 123 | Egyedi üveg zuhanykabinok, üvegajtók és üvegfalak |
| 960 | 124 | Üvegkorlátok, üveg előtetők és járható üvegek kivitelezése |
| 960 | 125 | Egyedi üvegmegmunkálás (Konyhai üveghátfalak, bútorüvegek) |
| 1050 | 110 | Pellet kályhák, hordozható kandallók és légfűtéses kályhák beüzemelése |

A régi holland fordítási tervezet 148 főszakma-javaslatot és 61 alkategória-javaslatot tartalmazott; ebből 62, a jelenlegi magyar élő listán szereplő alkategóriához nem volt holland javaslat. Ez a régi tervezet nem került kiadásra, és tételei nem kaptak egyenkénti tartalmi felülvizsgálatot.

**Tulajdonosi engedély és hatókör:** a minden ismert hiányjavításra kiterjedő kifejezett tulajdonosi utasítás engedélyezte az alábbi, korlátozott NL információs katalógus kiadását. Ez nem általános jóváhagyás az összes régi 148/61 javaslatra, más ország taxonómiájának átírására vagy a jövőbeni kategóriamódosításokra; ezeknél a jövőben is megmarad a külön jóváhagyási szabály.

### WerkBijOns — kiadott információs katalógus

- A friss magyar élő katalógusból származó holland adatkészlet 3 csoportot, 139 főszakmát és 121 alkategóriát tartalmaz; mind a 139/139 fő- és 121/121 alkategória-rövid/részletes leírásmező rendelkezésre áll. A Gázkészülék javítás, karbantartás és gázszerviz alkategória ID 92 részletes mezője korábban, védett egymezős javítással lett kitöltve; szülője a 1050-es főszakma. A holland JSON az azonosítókat stringként tárolja. Ez nem állítja, hogy minden ország taxonómia-ID-je vagy elemszáma azonos.
- A kiadás 25 célpontot tartalmazott: a gyökéroldalt és a 19 meglévő statikus belépőoldalt új bundle-re és a három jóváhagyott közös státusz-meta értékre frissítette; emellett publikálta az új JS/CSS-t, a kategória-JSON-t, a PHP dispatchert és a category-only `.htaccess`-t. Végleges bundle: `index-CzjIUF7x.js`, `index-BNAtOoD6.css`. A katalógus SHA-256: `2afaf06523631124058a898b12dd267aba4e06077512cdb2365745b69922c041`. A privát terv/eredeti mentések helye: `/tmp/werkbijons-category-routes-Biq2fZ/manifest.json`.
- A kategóriaindex, szülő- és gyermekútvonal a natív holland kanonikus slugokat használja, a PHP resolver pedig a `sourceSlug`, `sourceAliases` és `routeAliases` értékeket is feloldja a megfelelő szülőn belül. A kategóriaoldalak `noindex` állapotúak, `hreflang` nincs; regisztráció, nyilvános profilok és megbízáslistázás továbbra is szünetel.
- A publisher HTTP-próbái sikeresek voltak a főoldalon, regisztrációs és bemutatkozó oldalon, kategóriaindexen, szülő- és gyermekútvonalon, valamint az ismeretlen útvonal 404 válaszán. A friss www-s böngészős holland kategóriajourney is sikeres volt: az index 139 találatot és 3 csoportot mutatott; a „meubels op maat” keresés 5 találatot adott; a szülő teljes leírása egyetlen listában, a gyermek teljes leírása és hierarchiája megjelent; gyermekoldal-frissítés HTTP 200-at adott; nem volt üres állapot, a „Wissen”/reset 139 találatot állított vissza; 390px mobilnézetben nem volt túlcsordulás vagy böngészőhiba. Az app-preview mobil gyermekoldal is tiszta. Ez csak a leírt NL journey ellenőrzése: a külön Vakmensen böngészőfolyamat nem történt meg. API-írás vagy regisztráció nem történt.
- Ismert, nem javított upstream probléma: publikáció után friss GET-tel is megerősítették, hogy a www nélküli `werkbijons.eu` kategória- és regisztrációs útvonalai 301-gyel a `https://www.werkbijons.eu/` gyökérre irányulnak, elveszítve az útvonalat. Ez a feltöltés előtti szolgáltatói viselkedés, nem a FTP-kiadásban javított hiba. A www-s mély kategóriaútvonalak HTTP 200-at adnak.
- A korábbi kilenc osztrák/német és délszláv nyelvi változat kategóriamegjelenítési javításai már élesben vannak. Ez és az NL információs kiadás sem jelenti az összes országos funkció vagy katalógus teljes azonosságát.

## Elvégzett ellenőrzések és lényeges korlátok

- Mindhárom projekt típusellenőrzése és statikus kiadási buildje sikeres. A szűrőfüggőségek, országváltások, lekérdezési állapot és szerb szerepkör-szövegek célzott regressziós ellenőrzést kaptak.
- Az első közös éles kiadás **231 belépőjének** GET-ellenőrzése mind az új JS-re mutatott. Ez minden forrásból felsorolt fő országos oldalt, a két szerb írásmódot, a holland 19 útvonalat és 18 reprezentatív kategória/alkategória mélylinket fedett le; nem mind az 1 989 generált kategóriaútvonalat.
- Az első kiadás JS/CSS állományai HTTPS-en bájtra egyeztek a helyi kiadási fájlokkal. A célzott publikáció nem írt felül PHP-t, adminadatot vagy országos rekordokat.
- A későbbi szerb cirill szerepkártya- és mobilmenü-javítás új éles JS/CSS-e is bájtra ellenőrzött. Minden délszláv ország és mindkét szerb írásmód új belépőhivatkozása ellenőrzött; a javított cirill szerepkártyát és a látható mobilmenügombot 390px előnézetben is ellenőriztem. A teljes 231-belépős kört nem futtattam újra ehhez a két célzott javításhoz.
- Élő böngészőben ellenőrzött folyamatok: AT→DE munkakereső-országváltás és helyi terület törlése; Back és reset; szlovén szűrőelőzmények és érvénytelen kategória-linkek; szerb írásmód/role-oldal; holland URL-ben tárolt szűrők frissítés/visszalépés után; mindhárom holland szerepoldal; reprezentatív 390px mobilmenük és vízszintes túlcsordulás.
- Horvát, boszniai, montenegrói és észak-macedón munkakereső-felületeken nem észlelt a böngészőteszt JS-összeomlást, de a rögzített képek még betöltési vázat mutattak. Ezek teljes, befejezett vizuális betöltése nem igazolt.
- A magyar élő mesterkereső irányítószám/utca mezői szerkeszthetők; a magyar munkabörze valódi dátum szerinti rendezést nevez meg. A külföldi biztonságos feed nem tartalmazza a szükséges cím/dátum mezőket, ezért a letiltott címmező és a feed/alphabetikus sorrend **nem teljes működési egyezés**, még ha őszintén is jelzi a korlátozást.
- A nyilvános listák szüneteltetett/üres állapota miatt valós rekordok cím-, munkatípus-, dátum- és jogosultságszűrése nem került élő adatpéldával bizonyításra. Nem készültek fiktív nyilvános rekordok.
- Nem történt szavazás, fióknyitás, munkafeladás, leadküldés, kapcsolatfelvételi űrlapküldés vagy más üzleti adatírás.

## Kategórialeírások külön ellenőrzése

- Az élő magyar leírásvégpontban mind a 139 főkategóriához van rövid és részletes leírás; az élő alkategóriák most mind a 121 rövid és részletes leírást tartalmazzák. A „Gázkészülék javítás, karbantartás és gázszerviz” alkategória ID 92 hiányzó részletes mezője egy tulajdonosi utasításra végzett, egymezős védettadat-javítással egészült ki. A `admin-data/subcategories.json` mezőszintű előtte SHA-256: `e9965de70630df7a2831920c3c01f5674462d075d6aac469e0ca36f6ac8056c4`; visszaolvasott utána SHA-256: `438735acf8060e466ebd1287dedfaf170599e57fc7abd0c607936c84caff0af2`. A privát előtte mentés és az egymezős javítás ellenőrző terve `/tmp/szakmester-gas-child-rkmqeq/` alatt maradt.
- A magyar éles kiegészítő útmutató a hero és a részletes tartalom közé került; a helyi natív nézet és az éles kompatibilitási szkript eltér. A megjelenési javítás nem indokolja a védett adminszövegek helyi exporttal való felülírását.
- A német/osztrák és hét délszláv nyelvi adathalmaz meglévő kategóriaszövegeit a kategóriakártyákon és az alkategória-hivatkozásokon is meg kell jeleníteni. A már publikált szövegek láthatósági javítása nem kategóriaátnevezés, fordítási átírás vagy katalógus-átrendezés.
- A holland kategóriákhoz a korlátozott, info-only adathalmaz már engedélyezett és publikált. Ez nem aktivál profilokat, megbízásokat vagy regisztrációt, nem jelenti a régi holland tervezet minden tételének egyedi felülvizsgálatát, és nem ad általános engedélyt jövőbeni kategóriamódosításokra.
- A megjelenési javítás élesre került: a magyar lista/leírás/alkategóriák a kiegészítő útmutató előtt vannak; az osztrák–német kártyaösszefoglalók két sorban jelennek meg; a hét délszláv nyelvi változat kártyáin és alkategória-hivatkozásain megjelentek a meglévő helyi összefoglalók.
- Az éles böngészős mintavétel magyar fő- és alkategória-leírást, visszalépést, osztrák és német katalógust, szlovén és szerb cirill adatlapokat, valamint a további délszláv országok kártyaszövegeit ellenőrizte. Ez nem az összes kategória egyenkénti ellenőrzése és nem teljes platformegyezőségi igazolás.
- A mintavétel magyar mobilcímet érintő levágást is talált. A hosszú cím/bevezető tördelési javítása a megfelelő országos nézetekbe is átkerült; a magyar részletoldal 390 px szélességen, friss dokumentumbetöltéssel már teljes címet és bevezetőt mutatott, egyszeres útmutatóval és ismételt DOM-módosítások nélkül.
- Az éles fájl-visszaolvasás és HTTPS-összehasonlítás a végleges JS/CSS-t, valamint a két német és hét délszláv ország/írásmód belépőoldalának új assethivatkozását ellenőrizte. Védett adminadat, kategóriaszöveg vagy PHP-fájl nem került felülírásra.
- A helyi API-sémában csak főkategória- és főkategória-leírás-tábla szerepel; alkategória-szülőazonosítóval rendelkező API-entitás vagy alkategória-tároló nem található. A helyi API szokásos `127.0.0.1:5000` végpontja nem fogadott kapcsolatot, és munkafolyamatot nem indítottunk. Ezért nincs igazolt helyi 92/1050-es, azonos slugú gyermeksor, és helyi API-adatot nem módosítottunk.