---
name: Országos térképes keresési egyezés
description: Tulajdonosi keresési cél és a különböző országos felosztások ellenőrzési korlátai.
---

A harmadik főoldali, interaktív térképes keresőrész minden országban egységesen működjön: kiválasztott megye/régió → kiválasztott kategória → az adott ország megfelelő, jóváhagyott mesterei. A már létező régiólista is a keresési útvonal része, nem csak az SVG.

**Why:** A tulajdonos ezt az útvonalat kérte minden ország saját földrajzával és nyelvével. Egy működő térkép és egy ettől független választó nem teljesíti az egyezést. A kategóriakészletet ez a kérés nem jogosítja fel megváltoztatni.

**How to apply:** Az élő, renderelt oldalon ellenőrizd az összekapcsolt kiválasztást, a régiógombokat, az újratöltést és a valódi, saját országos jóváhagyott adatforrást. Üres adat nem indok próba-mesterek megjelenítésére; a regisztrációs szünet külön korlát marad.

Régi országos térképnél a belső kijelölés és a URL-ből kapott kijelölés külön állapot lehet. Egy ARIA-jelzés önmagában nem elég a funkcionális egyezés bizonyításához.

**Why:** Az élő holland felületen egy listapipa mellett átmenetileg két térképrész is kijelöltnek jelezte magát; a régi URL-állapot nem frissült a helyi választással. A mező, a pipa és a tényleges térképkijelölés együtt vizsgálva mutatta meg a hibát.

**How to apply:** Régióváltás, billentyűzetes választás és törlés után a mező, URL, listapipa és térképkijelölés egyaránt egyezzen. A törlést URL-ben tárolt kiválasztás újratöltése után is ellenőrizd. A lebegő régiófeliratot csak az egér elmozgatása után vesd össze a kijelöléssel.

A geoBoundaries adminisztratív szintneve önmagában nem garantálja a kívánt országos felosztást. Olaszország esetén a vizsgált ADM1-készlet öt makrorégiót, az ADM2 húsz régiót tartalmazott.

**Why:** Az általánosan alkalmazott ADM1-szint Olaszországnál nem a keresőhöz szükséges régiókat adta. A szintadat és a valódi nemzeti felosztás eltérhet.

**How to apply:** Új országnál a régiószámot és neveket ellenőrizd a letöltött készletben, és őrizd meg a készlet saját licencét. Ne válassz egységes adminisztratív szintet pusztán a neve alapján.

A magyar oldalon a szakmaleírások menüpontja csak a láblécben maradjon; ne legyen második főmenüpont. A leírások oldalán ne legyen térképes megjelenítés. A főoldali és a szakemberkereső térkép maradjon.

**Why:** A tulajdonos 2026-10-21-én a leírásokra szolgáló oldalhoz feleslegesnek nevezte a főmenüpontot és a térképet; a láblécből történő elérést elegendőnek tartja.

**How to apply:** Ez felülírja a korábbi magyar második „Kategóriák” menüpont előírását. A leírásokat, közvetlen URL-eket és lábléclinket meg kell őrizni. A magyar oldalkeretet használó önálló piactéri oldalakon se jelenjen meg újra a felső menüpont. Külföldi oldalakhoz külön utasítás kell.

A testvéroldalak főoldali interaktív térképes keresőjének tartalma és működése is a szakmester.hu mintáját kövesse. A korábbi országos irány szerint a részletes kategórialeírások a második, „Kategóriák” főmenüpont alatt vannak; a magyar oldalon ezt a fenti új utasítás felülírja. A főoldalon külön leírási vagy olvasási blokk sem lehet.

**Why:** A tulajdonos ismételten javította a félreértést: „a kategória leírásokat ne tedd egy oldalra annak a kategória van a helye a második menü pont”, és „tartalomnak és a működésnek is teljesen ugyanaznak kell lenni”.

**How to apply:** Az éles magyar felület legyen a referencia, ne egy régi forrásfájl vagy egy pusztán betöltött közös script. A főoldalon térkép és kompakt szakmaválasztó legyen a magyar csoportváltási és listabővítési működéssel, leírások nélkül. A helyi nyelv, földrajz és jóváhagyott kategóriakészlet maradjon; a teljes leírásokat a Kategóriák menüpont oldalain őrizd meg és ellenőrizd.

A térképes blokk mérete, nagy monitoros kerete és kezdeti összecsukott állapota is az egyezés része. Megye/régió kiválasztása után a három főcsoportból választott szakma a megfelelő hirdetések kereséséhez vezessen.

**Why:** A tulajdonos ismételten kifogásolta a nagy térképet, a széles keretet és a kezdetben kinyitott tartományokat. A szakmalista nyolc elemre korlátozása önmagában nem teljesítette az utasítását.

**How to apply:** A tényleges éles magyar blokk méreteit, induló állapotát és végigkattintott keresési útját hasonlítsd össze nagy monitoron is. A pusztán működő listabővítést ne nevezd teljes megjelenési és működési egyezésnek.

Az alkategória-választás minden kereső követelménye: a főoldali térképes keresőben is szerepeljen, ne csak a külön mester-, munkabörze- és munkakereső oldalon.

**Why:** A tulajdonos ismételten jelezte: „hiányzik minden keresőből az alkategória rész”, és a már elkészült működés átvitelét kérte.

**How to apply:** A saját ország meglévő kategóriájához tartozó alkategóriákat használd. Szülőváltás törölje a régi alkategóriát, a szűrés és az URL őrizze a választást, újratöltéskor is. A főoldali és külön szerepköri keresőket éles felületen ellenőrizd.