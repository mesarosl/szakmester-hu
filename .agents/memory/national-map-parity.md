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

A testvéroldalak főoldali interaktív térképes keresőjének tartalma és működése is a szakmester.hu mintáját kövesse. A részletes kategórialeírások kizárólag a második, „Kategóriák” főmenüpont alatt legyenek; a főoldalon külön leírási vagy olvasási blokk sem lehet.

**Why:** A tulajdonos ismételten javította a félreértést: „a kategória leírásokat ne tedd egy oldalra annak a kategória van a helye a második menü pont”, és „tartalomnak és a működésnek is teljesen ugyanaznak kell lenni”.

**How to apply:** Az éles magyar felület legyen a referencia, ne egy régi forrásfájl vagy egy pusztán betöltött közös script. A főoldalon térkép és kompakt szakmaválasztó legyen a magyar csoportváltási és listabővítési működéssel, leírások nélkül. A helyi nyelv, földrajz és jóváhagyott kategóriakészlet maradjon; a teljes leírásokat a Kategóriák menüpont oldalain őrizd meg és ellenőrizd.