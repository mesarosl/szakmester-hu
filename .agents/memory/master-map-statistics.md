---
name: Szakmesterek térképe és hirdetési összesítői
description: Kompakt bal oldali térkép, jobb oldali hétnapos újdonságok, közös szűrés és húszas hirdetésbetöltés.
---

A Szakmesterek oldal nagyon gyors betöltése kifejezett tulajdonosi elvárás.

A tulajdonos a **3.347-es** találati megjelenítőt a keresővel egy közös részben kéri, **„Találatok a keresésre”** névvel. Ne „Jóváhagyott nyilvános profilok” legyen a címe; a kereső az adott oldalnak ezt a részét szűri.

**Why:** A tulajdonos külön pontosította, hogy a kereső alatti, szabály szerint legfeljebb húsz kezdeti találatról beszél, nem az egész webhelyen megjelenő hirdetésekről. Az összevonást és az új címet kifejezetten kérte.

**How to apply:** A 3.347-re hivatkozó javítást ehhez a találati blokkhoz kösd. A meglévő közös szűrés és húszas további betöltés maradjon; a teljes oldaltérképet vagy a külön hirdetési adatlapokat ne téveszd össze ezzel a megjelenítővel.

**Why:** A tulajdonos a térkép áthelyezése után lassulást jelzett: „ennek az oldalnak nagyon gyorsnak kell lenni”.

**How to apply:** A térképes kereső változtatásakor az éles, teljes oldal betöltését és a böngésző megakadásait is mérd; egy gyors izolált részteszt nem elég.

A térkép csak sötét- és világoskék árnyalatokat használjon; rámutatáskor
narancssárgát. Megyeválasztás után a többi terület se váljon fehérré,
és a településnevek maradjanak olvashatók.

**Why:** A tulajdonos ezt a színkorlátot kifejezetten kérte, és a fehérre
váltó területeket hibának nevezte, nem újratervezést kért.

**How to apply:** A nulla találatú és a nem kiválasztott megyék is látható
kék árnyalatot kapjanak; a kattintás utáni és a rámutatási állapotot is
ellenőrizd az éles térképen.

A tulajdonos az óriásira növelt térképet hibának nevezte. A Szakmesterek oldal
széles keresőrészében a térkép legyen kompakt, bal oldalon; jobb oldalán a
legújabb hirdetések információi jelenjenek meg. A kereső legyen lapos és széles.
Az ország földrajzi arányait ne torzítsd.

A térképes kereső a meglévő keresőrész helyére épüljön be, annak teljes
oldalszélességét használva nagy monitoron is. Ne maradjon mellette második
kereső, és ne a bevezető szöveg mellé legyen külön dobozként beszúrva.

A tulajdonos a 3.8-as bevezető rész törlését és a térkép annak helyére
illesztését kérte. A térképszekció a teljes oldalszélességet használja,
nagy monitoron se legyen keskenyebb az oldalnál.

**Why:** Kifejezett elhelyezési és szélességi utasítás; nem újratervezési kérés.

**How to apply:** Ne maradjon előtte a régi bevezető. A térkép ne egy
keskenyebb tartalmi konténerbe kerüljön; az oldal és a szekció tényleges
szélességét 1920 és 2560 pixeles nézetben is egyeztesd.

**Why:** A tulajdonos kifejezetten kifogásolta, hogy a térkép a lap egy
meglévő részére ráhelyezett kiegészítés lett, nem annak beépített helyettesítője.

**How to apply:** A meglévő keresőrész helye legyen a befogadó, ne a régi
keresőpanel megmaradt kerete. A felületet
1920 pixeles szélességen is ellenőrizd, ne csak egy szűkebb képernyőn.
A React által birtokolt régi mezőket ne mozgasd idegen szülőbe; az új
kereső önálló duplikáció nélkül vegye át a látható kereső szerepét.

A már kiváltott 3.18–3.22-es régi keresőblokkot a címsávjával együtt el
kell távolítani; az interaktív térképes kereső és a találatok maradjanak.

A külön 3.23-as „Jelenlegi állapot” blokk sem kell; a térképen belüli összesítő megmarad.

**Why:** A tulajdonos szerint a tartalma már benne van az interaktív hirdetésben.

**How to apply:** A külön állapotblokk ne térjen vissza újraépítéskor; a találatok és az interaktív számlálók nem részei ennek a törlésnek.

**Why:** A tulajdonos külön törlést kért, mert a régi rész funkcióját
már az interaktív térképes kereső vette át.

**How to apply:** Ne csak CSS-sel rejtsd el a régi keresőt, és az új
térkép inicializálása se függjön a törölt paneltől. A React-forrásból
történő eltávolítás őrizze meg az előtte és utána lévő tartalmat.

A keresőben legyen irányítószámos keresés és a már jóváhagyott három főcsoport
szűrése. Ugyanazt a szűrést kövesse a térkép, az adott kategóriához kiírt
mesterszám, a találati lista és a legújabb hirdetések. Utóbbi panel az elmúlt
gördülő hét nap új hirdetéseinek csak a számát mutassa.

A 3.12-es gyorskereső sorrendje: főkategória, megye, kategória, alkategória, cégnév, irányítószám. Minden szűkítés a térkép megyéin látható számokat is frissítse.

**Why:** A tulajdonos ezt a mezősorrendet és a megyékben megjelenő számos szűrési eredményt kérte.

**How to apply:** A cégnév valós hirdetői névre szűrjön, ne leírásban említett cégekre. A megyei számok ugyanabból a teljes szűrt találathalmazból készüljenek, mint a lista és az összesítő, nem a húsz éppen megjelenített kártyából.

A szűrt szakmesterhirdetések közvetlenül az interaktív térkép gyorskeresője alatt legyenek, és már gépeléskor vagy mezőválasztáskor gyorsan frissüljenek.

**Why:** A tulajdonos külön kérte, hogy az alatta látható hirdetések is folyamatosan a beírt keresési paramétereket kövessék.

**How to apply:** Ne kelljen Keresés gomb vagy oldal-újratöltés. A látható kártyák és a térképi számok egyszerre ugyanarra a szűrésre álljanak; a promóciós reklámblokkot ne téveszd össze a szakmester-találatokkal.

Mind a hat szűrő önmagában is működjön, már az első választástól automatikusan. A további mezők csak finomítanak; nem kötelező sorrendben vagy mindet kitölteni.

**Why:** A tulajdonos ismét hangsúlyozta: „elég egy kategória is a szűrésre”; ezt már korábban is kérte.

**How to apply:** A főkategória, megye, kategória, alkategória, cégnév és irányítószám külön-külön is szűrje a listát és a térképet, gombnyomás nélkül. A tágabb mező törlése ne törölje az érvényes önálló szűkebb választást; az alkategória saját szülőkategóriáját is azonosítsd.

A kategóriaazonosítók egyezése pontos legyen, soha ne numerikus részegyezés. A csoporttagság ellenőrzése előre indexelt törzsadatokon történjen.

**Why:** A részleges számegyezés téves találatokat adott, és elfedte a csoportkeresés teljes katalógus × hirdetés költségét; a szigorúbb egyezés ezt böngészőfagyásként hozta elő.

**How to apply:** Az éles katalógusmérettel és sok, a csoportba nem tartozó hirdetéssel is mérj. A csoportkeresés munkája a katalógus és a találathalmaz méretével összeadódjon, ne összeszorzódjon.

Egyszerre húsz hirdetés jelenjen meg; a továbbiakat a „Több szakmester”
gombbal lehessen betölteni. Szűrésváltáskor ismét az első húsz
találat legyen látható.

A 3.24-es rész kártyái legyenek kisebbek: nagy monitoron 5, kisebb monitoron 4, telefonon 2 hirdetés egy sorban, teljes húszas sorcsoportokkal.

A húszas korlát nem pusztán elrejtés: az összes teljes hirdetést tilos előre letölteni. Görgetésre vagy háttérfrissítésre ne nyíljanak meg új, korábban nem kért adagok.

**Why:** A tulajdonos ismételten kérte a húszas szabály betartását, mert a minden hirdetést előre beolvasó működés lassította az oldalt.

**How to apply:** A gyors keresést és a teljes térképi összesítést külön, könnyű keresési adatok szolgálják ki. Teljes hirdetésadat csak a megjelenítendő adaghoz vagy kifejezetten megnyitott adatlaphoz érkezzen; a gomb újabb húszat kérjen. A hálózati válaszokat is ellenőrizd, ne csak a DOM kártyaszámát.

**Why:** A tulajdonos túl nagynak találta a hirdetéseket, és nem akar egyetlen kártyával megkezdett új sorokat betöltésenként.

**How to apply:** A húszas adag mindhárom oszlopszámhoz illeszkedik. A főoldali kártyákat és a teljes adatlapot ez nem tervezi át; hirdetést ne duplikálj vagy törölj a sorok kitöltéséhez.

Az országos összesítő az összes szakmesterhirdetést mutassa a három főcsoportból
együtt, és minden megyéből azt az egy települést, ahol a legtöbb hirdetés van.
Megye kiválasztásakor a megye öt legnépesebb települését és ezek legújabb hirdetéseinek számát
mutassa, nem az öt legtöbb hirdetésű települést. A nulla hirdetésű települések
is szerepeljenek. Budapest egy település: a kerületei nem további települések.

A régi, külön 24 órás „Új hirdetők száma” mező az új kompakt panelen ne jelenjen meg; a tulajdonos csak egy legújabbhirdetés-számot kér. Máshol se kerüljön az infósáv fölé vagy külön globális fejlécsávba.
Kizárólag valódi szakmesterhirdetőkkel számoljon. Munkakereső,
munkabörze, platformmarketing és próbahirdetés nem új szakmester-regisztráció.
A próbahirdetések részvételét a teljes kínálati számban külön jelezni kell.

**Why:** A tulajdonos külön javította a 3.344-es számláló helyét:
„az interaktív térképben van a helye”, nem az infósáv felett.

**How to apply:** A számláló stabil térképes befogadóhoz kapcsolódjon;
hiányzó térképnél ne keressen helyet a fejlécnél vagy a dokumentum elején.
Saját DOM-változtatására ne induljon ismételt áthelyezési ciklus.

**Why:** A tulajdonos kifejezetten javította az óriási térképet, jobb oldali
információkat, lapos keresőt, hétnapos újdonságokat, közös főcsoportszűrést és
húszas találatbetöltést kért. A korábbi teljes szélességet nem szabad ismét
óriási magasságú térképként értelmezni.

**How to apply:** A népességi sorrend hiteles KSH-adatból készüljön, de a kompakt panelre ne kerüljön népességszám vagy forrásmagyarázat. Az éles régi oldal és a React-előnézet ugyanazt jelentse.

A jobb oldali információs panel legyen kicsi: elsőként a legújabb hirdetések puszta darabszáma, alatta országosan legfeljebb négy, legtöbb hirdetésű hely. Megyeválasztásnál csak az öt legnépesebb település neve és a legújabb hirdetéseinek száma látszódjon.

**Why:** A tulajdonos szerint túl sok adat és magyarázat jelent meg; külön kérte a négysoros országos listát és az öttételes megyei név–szám nézetet.

**How to apply:** Ne állítsd vissza az összes megye felsorolását, a hirdetésszövegeket, a dátumlistát, a külön összesítőmásolatot vagy az üres találat magyarázatát. A meglévő hétnapos időablakot és a szűrőkkel való közös frissülést tartsd meg.
