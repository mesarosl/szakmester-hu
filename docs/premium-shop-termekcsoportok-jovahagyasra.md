# Prémium piactér – jóváhagyott 425 termékcsoport

**Állapot: A KATEGÓRIANEVEK ÉS CSOPORTOSÍTÁS JÓVÁHAGYVA; MÉG NINCS BEÉPÍTVE.**

Ez a dokumentum a felhasználó által kifejezetten jóváhagyott termékkatalógustervet rögzíti. Nem adatbázis-migráció, nem termékfeltöltés, és nem módosítja az éles weboldalakat, a meglévő szakmakategóriákat vagy a munkakeresői slidert.

Az öt főcsoport neve a megadott specifikációból származik. A felhasználó az öt főcsoportot, a 49 köztes csoportot és a 425 levélkategóriát együtt jóváhagyta. A köztes csoportok nem számítanak bele a 425-be. A jóváhagyás nem jelent 425 valódi terméket vagy ellenőrzött eladót. Az alábbi további katalógusszabályok és nyitott döntések nem lettek automatikusan jóváhagyva.

## Jóváhagyott kiegészítés: hatodik főcsoport

A tulajdonos külön **Munkaruházat és munkavédelem** főcsoportot választott
a munkaruházat és a munkacipők elhelyezésére. A korábbi öt főcsoport és az
alábbi 425 termékcsoport megmarad. A hatodik főcsoport részletes
kategórianevei további egyeztetést igényelnek; a jelenlegi összesítés csak
az eredeti öt főcsoportot tartalmazza.

A tulajdonos a bérelhető gépekhez az eladó termékek 50/100/200-as
keretétől független, külön beállítható bérlési keretet választott.
Ez a döntés nem határoz meg számszerű bérlési keretet, és nem állít
elkészült feltöltőfelületet vagy éles működést.

A későbbi részletes, nyolccsoportos munkaruházati javaslatot a tulajdonos
nem fogadta el. Helyette saját, teljesen nagybetűs, **100 RENTAL + 110 SALE**
tételes hozzáadó listát adott meg a `shop_product_groups` központi SQL-táblához,
benne a **MUNKAVÉDELEM & RUHÁZAT** főblokkal. A szó szerinti lista a
`scripts/shop-catalog/approved-210.json` fájlban található. Ez nem engedély
az alábbi korábbi 425 termékcsoport törlésére. Az új adatcsomag elkészítése
és tesztelése önmagában szintén nem bizonyít éles SQL-importot.

## Összesítés

| Főcsoport | Köztes csoport | Termékcsoport |
| --- | ---: | ---: |
| 🪚 BÚTOROK & ASZTALOSÁRU | 9 | 90 |
| 🛠️ SZERSZÁMOK & ESZKÖZÖK | 11 | 110 |
| 🏠 ÁRNYÉKOLÁSTECHNIKA | 13 | 65 |
| 💐 FLÓRA & KERTÉPÍTÉS | 9 | 90 |
| 🎨 KÉZMŰVES TERMÉKEK | 7 | 70 |
| **Összesen** | **49** | **425** |

## Katalógusszabályok – szintén jóváhagyásra

- A hierarchia: főcsoport → köztes csoport → termékcsoport → tényleges termék.
- Szín, méret, márka, teljesítmény és egyedi méretre készíthetőség terméktulajdonság legyen, ne önálló kategória. Az anyag alapvetően szintén tulajdonság; külön csoport csak közismert, eltérő szerkezetű terméktípushoz javasolt, például fa és alumínium reluxákhoz.
- Egy terméknek egy elsődleges termékcsoportja legyen; további keresési jellemzők címkékként szerepelhetnek.
- Kész bútor, árnyékoló és kertészeti termék a saját főcsoportjába kerüljön akkor is, ha kézműves. A „kézzel készített” jelleg külön tulajdonságként jelölhető.
- Az egyedi megrendelésre készülő termékhez valós termékleírás és egyértelmű árjelölés kell. A puszta szerelési, javítási vagy tervezési szolgáltatás nem termék.
- A 425 csoport üres katalógushely; sem mintatermék, sem kitalált ár, eladó, értékelés vagy készlet nem jár hozzá.
- A nyilvános menüben az üres termékcsoportok kezelése külön egyeztetendő; ez a dokumentum nem engedélyez meglévő tartalom vagy menüpont elrejtését.
- A kategóriák és fordításaik központi kezelése javasolt; külön országos adatbázisok helyett közös forrás és helyi elnevezések.
- A mostani lista magyar nyelvű. Az országos változatok helyi elnevezéseit külön kell ellenőrizni; nem szabad magyar címkéket kitenni a külföldi oldalakra.

## 🪚 BÚTOROK & ASZTALOSÁRU

### Székek és ülőbútorok
- Étkezőszékek
- Karosszékek
- Hintaszékek
- Bárszékek
- Konyhai ülőkék
- Étkezőpadok
- Előszobai ülőpadok
- Gyerekszékek
- Kanapék
- Kárpitozott puffok

### Asztalok
- Ebédlőasztalok
- Rönkasztalok
- Dohányzóasztalok
- Íróasztalok
- Konzolasztalok
- Éjjeliszekrény-asztalkák
- Lerakóasztalok
- Kinyitható vendégasztalok
- Gyerekasztalok
- Fésülködőasztalok

### Ágyak és hálószobabútorok
- Egyedi ágyak
- Egyszemélyes ágykeretek
- Franciaágykeretek
- Emeletes ágyak
- Galériaágyak
- Gyermekágyak
- Babaágyak
- Vendégágyak
- Ágyfejvégek
- Ágyneműtartó ládák

### Szekrények
- Gardróbszekrények
- Beépített ruhásszekrények
- Tolóajtós ruhásszekrények
- Komódok
- Tálalószekrények
- Vitrines szekrények
- Cipősszekrények
- Irat- és dokumentumszekrények
- Játéktároló szekrények
- Kamraszekrények

### Konyhabútorok és elemeik
- Beépített konyhák
- Konyhai alsószekrények
- Konyhai felsőszekrények
- Konyhai magas szekrények
- Konyhaszigetek
- Konyhai félszigetbútorok
- Konyhai munkalapok
- Konyhabútor-frontok
- Konyhai fiókmodulok
- Konyhai sarokszekrények

### Polcok és tárolók
- Könyvespolcok
- Falipolcok
- Állópolcok
- Sarokpolcok
- Moduláris polcrendszerek
- Borospolcok
- Lemez- és médiatárolók
- Tárolóládák
- Falra szerelhető kulcstartó szekrénykék
- Beépíthető tárolófülkék

### Nappali-, előszoba- és fürdőszobabútorok
- Televíziós szekrények
- Nappali szekrénysorok
- Előszobafalak
- Fogasállványok
- Fali fogaspanelek
- Mosdó alatti szekrények
- Fürdőszobai magas szekrények
- Tükörszekrények
- Mosógépet körülépítő bútorok
- Térelválasztó bútorok

### Épületasztalos termékek
- Beltéri faajtók
- Kültéri fa bejárati ajtók
- Fa ajtótokok
- Faablakok
- Fa ablakpárkányok
- Belső falburkoló fa panelek
- Fa lépcsőfokok
- Fa lépcsőkorlátok
- Fa szegélylécek
- Fa küszöbök

### Kerti bútorok
- Kerti étkezőasztalok
- Kerti székek
- Kerti padok
- Kerti bútorgarnitúrák
- Napozóágyak
- Kerti hintapadok
- Piknikasztalok
- Erkélyasztalok
- Kerti tárolószekrények
- Kültéri tárolóládák

## 🛠️ SZERSZÁMOK & ESZKÖZÖK

### Ütő- és bontószerszámok
- Lakatoskalapácsok
- Asztaloskalapácsok
- Kőműveskalapácsok
- Gumikalapácsok
- Fakalapácsok
- Bontókalapácsok
- Pörölyök
- Feszítővasak
- Szegkihúzó szerszámok
- Ütőszerszám-készletek

### Fúró- és csavarozógépek
- Fúrógépek
- Ütvefúrók
- Fúrókalapácsok
- Akkumulátoros fúró-csavarozók
- Ütvecsavarozók
- Szárazépítési csavarozók
- Oszlopos fúrógépek
- Mágnesállványos fúrógépek
- Sarokfúrógépek
- Magfúrógépek

### Fűrészek és darabológépek
- Kézi keretes fűrészek
- Japán húzófűrészek
- Rókafarkú fűrészek
- Kézi körfűrészek
- Asztali körfűrészek
- Gérvágó fűrészek
- Dekopírfűrészek
- Orrfűrészek
- Szalagfűrészek
- Fémvágó darabológépek

### Vésők és famegmunkáló szerszámok
- Asztalosvésők
- Fafaragó vésők
- Kőfaragó vésők
- Bontóvésők
- Kézi gyaluk
- Elektromos gyaluk
- Felsőmarók
- Élmarók
- Faesztergák
- Kézi fakaparók

### Csiszoló- és polírozóeszközök
- Sarokcsiszolók
- Excentercsiszolók
- Rezgőcsiszolók
- Szalagcsiszolók
- Deltacsiszolók
- Falcsiszoló zsiráfok
- Asztali köszörűk
- Polírozógépek
- Kézi csiszolótömbök
- Gépi csiszoló- és polírozóanyagok

### Bádogos- és lemezmegmunkáló eszközök
- Egyenes lemezollók
- Ívvágó lemezollók
- Elektromos lemezollók
- Lemezlyukasztó kivágógépek
- Lemezhajlító fogók
- Korczáró szerszámok
- Peremező szerszámok
- Lemezhajlító gépek
- Bádogos forrasztópákák
- Szegecselő fogók

### Mérő- és jelölőeszközök
- Mérőszalagok
- Colstokok
- Vízmértékek
- Lézeres szintezők
- Lézeres távolságmérők
- Tolómérők
- Mikrométerek
- Derékszögmérők
- Digitális szögmérők
- Jelölő- és csapózsinór-eszközök

### Fogók, kulcsok és kézi szerelőszerszámok
- Kombinált fogók
- Vízpumpafogók
- Csípőfogók
- Hosszúcsőrű fogók
- Kábelblankoló fogók
- Villáskulcsok
- Csillagkulcsok
- Dugókulcskészletek
- Nyomatékkulcsok
- Kézi csavarhúzók

### Rögzítő-, tartó- és munkahelyi eszközök
- Műhelyi satuk
- Asztalosszorítók
- Gyorsszorítók
- Sarokszorítók
- Munkapadok
- Munkabakok
- Fúrógépállványok
- Gérvágóállványok
- Gurulós szerszámoskocsik
- Szerszámosládák

### Festő-, burkoló- és kőműveseszközök
- Festőecsetek
- Festőhengerek
- Festékszóró gépek
- Glettes simítók
- Kőműveskanalak
- Fogazott ragasztósimítók
- Fugázóeszközök
- Kézi csempevágók
- Vizes burkolatvágó gépek
- Habarcskeverő gépek

### Tartozékok és munkavédelmi eszközök
- Fúrószárak
- Koronafúrók
- Csavarozóbitek
- Fűrészlapok
- Marófejek
- Műhelyi porelszívók
- Védőszemüvegek
- Hallásvédő eszközök
- Légzésvédő eszközök
- Munkavédelmi kesztyűk

## 🏠 ÁRNYÉKOLÁSTECHNIKA

### Rolók
- Sötétítő rolók
- Fényáteresztő rolók
- Nappal-éjszaka rolók
- Tetőtéri ablakrolók
- Római rolók

### Beltéri reluxák
- Alumínium reluxák
- Fa reluxák
- Bambusz reluxák
- Üvegközi reluxák
- Tetőtéri reluxák

### Pliszék
- Szabadon függő pliszék
- Feszített pliszék
- Méhsejt pliszék
- Tetőtéri pliszék
- Különleges alakú ablakok pliszéi

### Függönyök és textilárnyékolók
- Sötétítő függönyök
- Fényáteresztő függönyök
- Lapfüggönyök
- Függőleges szalagfüggönyök
- Függöny- és textilárnyékoló szettek

### Redőnyök
- Külső tokos redőnyök
- Vakolható tokos redőnyök
- Ráépíthető tokos redőnyök
- Biztonsági redőnyök
- Tetőtéri redőnyök

### Kültéri zsaluziák és zsalugáterek
- Kültéri lamellás zsaluziák
- Fa zsalugáterek
- Alumínium zsalugáterek
- Tolózsalugáterek
- Harmonika zsalugáterek

### Napellenzők
- Csuklókaros napellenzők
- Kazettás napellenzők
- Ablaknapellenzők
- Kosárnapellenzők
- Szabadon álló napellenző rendszerek

### Kültéri vásznas árnyékolók
- ZIP screen árnyékolók
- Kültéri függőleges textilrolók
- Oldalárnyékolók
- Napvitorlák
- Teraszárnyékoló vászontetők

### Pergolaárnyékolók
- Lamellás pergolarendszerek
- Behúzható vásznas pergolarendszerek
- Pergolák utólagos felső árnyékolói
- Pergolák oldalsó lamellapaneljei
- Télikerttető-árnyékoló rendszerek

### Szúnyoghálók
- Fix keretes szúnyoghálók
- Rolós szúnyoghálók
- Tolóajtós szúnyoghálók
- Nyílóajtós szúnyoghálók
- Pliszés szúnyoghálók

### Árnyékolómotorok és vezérlések
- Redőnymotorok
- Zsaluziamotorok
- Napellenzőmotorok
- Árnyékolóvezérlő központok
- Árnyékoló időjárásérzékelők

### Árnyékolóalkatrészek
- Redőnylécek
- Redőnytokok
- Redőnyvezető sínek
- Redőny gurtnik és automaták
- Napellenzőkarok

### Szerelvények és csereanyagok
- Árnyékoló rögzítőkonzolok
- Függönykarnisok és sínek
- Napellenző cserevásznak
- Szúnyogháló cserehálók
- Zsaluziák lamella- és zsinóralkatrészei

## 💐 FLÓRA & KERTÉPÍTÉS

### Virágkötészeti késztermékek
- Vegyes virágcsokrok
- Kötött rózsacsokrok
- Vadvirágcsokrok
- Szárazvirág-csokrok
- Cserepes virágkompozíciók
- Virágdobozok
- Asztali virágdíszek
- Élő növényes ajtókopogtatók
- Élő virágos koszorúk
- Esküvői virágdísz-szettek

### Vágott virágok és kötészeti növények
- Vágott rózsák
- Vágott tulipánok
- Vágott liliomok
- Vágott gerberák
- Vágott szegfűk
- Vágott krizantémok
- Vágott dáliák
- Vágott bazsarózsák
- Vágott hortenziák
- Virágkötészeti zöldek és ágak

### Egynyári és balkonvirágok
- Muskátlik
- Petúniák
- Begóniák
- Bársonyvirágok
- Lobéliák
- Verbenák
- Futó bakopák
- Dísznapraforgók
- Nebáncsvirágok
- Egynyári virágpalánta-keverékek

### Évelők és hagymás növények
- Levendulák
- Díszzsályák
- Árnyékliliomok
- Kasvirágok
- Évelő őszirózsák
- Sásliliomok
- Díszfüvek
- Kerti páfrányok
- Tavaszi virághagymák
- Nyári virághagymák és gumók

### Fenyők és örökzöldek
- Kerti lucfenyők
- Kerti jegenyefenyők
- Kerti erdeifenyők
- Kerti feketefenyők
- Tuják
- Borókák
- Hamisciprusok
- Tiszafák
- Örökzöld babérmeggyek
- Örökzöld madárbirsek

### Díszfák
- Díszjuharok
- Díszcseresznyék
- Díszalmák
- Díszkörték
- Nyírfák
- Hársfák
- Platánfák
- Szivarfák
- Magnóliák
- Gömbakácok

### Díszcserjék és kúszónövények
- Rózsatövek
- Hortenzia bokrok
- Gyöngyvesszők
- Orgona bokrok
- Nyáriorgonák
- Aranyvessző bokrok
- Hibiszkusz bokrok
- Klemátiszok
- Borostyánok
- Lilaakácok

### Gyümölcsfák és gyümölcscserjék
- Almafacsemeték
- Körtefacsemeték
- Szilvafacsemeték
- Cseresznye- és meggyfacsemeték
- Őszibarack- és kajszifacsemeték
- Dió- és mogyorócsemeték
- Málnatövek
- Ribiszke- és egresbokrok
- Áfonyabokrok
- Szederbokrok

### Gyep és talajápolási anyagok
- Gyepszőnyegek
- Fűmagkeverékek
- Virágosréthez való magkeverékek
- Palántaföldek
- Balkon- és virágföldek
- Savanyú növényföldek
- Kerti komposztok
- Szerves talajjavító anyagok
- Kerti trágyák és növénytápok
- Kéregmulcsok

## 🎨 KÉZMŰVES TERMÉKEK

### Fafaragások és fa használati tárgyak
- Egyedi fafaragások
- Faragott faliképek és domborművek
- Faragott szobrok és figurák
- Fa ékszertartó dobozok
- Kézműves vágódeszkák
- Kézműves fatálak
- Kézműves fatálcák
- Faragott gyertyatartók
- Kézműves fa játékok
- Kézzel készített fa képkeretek

### Kovácsoltvas és kézműves fémtárgyak
- Kovácsoltvas díszek
- Kovácsoltvas gyertyatartók
- Kovácsoltvas virágtartók
- Kovácsoltvas fali akasztók
- Kézműves kandallószerszám-készletek
- Kézműves fém lámpatestek
- Kézműves házszámtáblák
- Kézműves fém szobrok
- Kézműves réz használati tárgyak
- Kézműves fém falidíszek

### Kézzel készített kerámiák
- Kézműves kerámiabögrék
- Kézműves kerámiacsészék
- Kézműves kerámiatányérok
- Kézműves kerámiatálak
- Kézműves kerámiakancsók
- Kézműves kerámiavázák
- Kézműves kerámiakaspók
- Kézműves kerámia sütőedények
- Kézműves kerámiaszobrok
- Kézzel készített kerámiacsempék

### Üvegműves és mozaiktermékek
- Kézzel fújt üvegpoharak
- Kézzel fújt üvegvázák
- Kézműves üvegtálak
- Üvegolvasztásos dísztárgyak
- Ólomüveg díszpanelek
- Tiffany lámpák
- Üveg gyertyatartók
- Kézműves üvegékszerek
- Mozaik faliképek
- Mozaik tükörkeretek

### Kézműves lakástextilek
- Kézzel szőtt szőnyegek
- Kézzel szőtt falikárpitok
- Hímzett terítők
- Hímzett asztali futók
- Kézműves díszpárnahuzatok
- Kézzel készített takarók
- Patchwork ágytakarók
- Nemezelt lakásdíszek
- Makramé falidíszek
- Makramé növénytartók

### Bőr-, fonott és természetes rosttermékek
- Kézműves bőrtáskák
- Kézműves bőrpénztárcák
- Kézműves bőrövek
- Kézműves bőrtokok
- Kézműves bőrmappák
- Vesszőből font kosarak
- Vesszőből font tárolók
- Fonott piknikkosarak
- Gyékényből készült tárgyak
- Szalmából készült dísztárgyak

### Egyedi papírtermékek és művészeti tárgyak
- Kézzel kötött jegyzetfüzetek
- Kézzel kötött fotóalbumok
- Kézműves papír üdvözlőlapok
- Kézzel nyomtatott grafikák
- Eredeti akvarellfestmények
- Eredeti olajfestmények
- Eredeti akrilfestmények
- Kézműves papírlámpaburák
- Kalligrafikus faliképek
- Papírmerítéssel készült írólapok

## Elhatárolások és nyitott döntések

1. **Fúrás és ütés:** a fúrógép, az ütvefúró és a fúrókalapács külön terméktípus. A fúró-csavarozónál az akkumulátoros működés itt a közismert terméktípus része; nem kell külön csoport minden feszültséghez.
2. **Ágyak:** az „Egyedi ágyak” a teljes, egyedi megrendelésre készülő ágyat jelenti. A standard egyszemélyes és franciaágykeret a saját csoportjába kerül; egyedi méret rendelhetősége tulajdonság.
3. **Asztalok:** a rönkasztal szerkezeti terméktípus, nem minden faanyag kap külön kategóriát. Éjjeliszekrény-asztalka alatt nyitott vagy asztalszerű éjjeli lerakót értünk, nem teljes tárolószekrényt.
4. **Redőnyök:** az elsődleges besorolás a szerkezeti terméktípus. Az anyag, motorosság és biztonsági minősítés külön adat is legyen; minősítés csak igazolás alapján jelenhet meg.
5. **Beltéri árnyékolók:** a római roló hajtásokba emelkedő textilárnyékoló; a pliszé külön hajtogatott árnyékoló. A tetőtéri kivitelek a külön szerelési rendszer miatt szerepelnek külön.
6. **Kézműves átfedés:** faragott étkezőasztal a BÚTOROK & ASZTALOSÁRU főcsoportba, kovácsoltvas kerti pad szintén a kerti bútorokhoz kerüljön. A kézműves tulajdonság mindkettőn feltüntethető.
7. **Gyümölcsfák:** néhány rokon növény együtt szerepel, hogy ne legyen mesterségesen túl apró a fa. A pontos faj és fajta a termékadat része.
8. **Árak:** valódi, fix árnál jelenhet meg pontos összeg. Egyedi termék árajánlatkérése nem jelenhet meg megtévesztő 0 Ft-os árként.
9. **Értékelések:** valódi, az adott eladóhoz kapcsolódó értékelések átlaga és darabszáma szerepelhet; értékelés nélkül „Még nincs értékelés” jelzés szükséges, nem öt kitöltött csillag.
10. **Építőanyagok:** a specifikáció vevői szövege építőanyagokat is említ, de az öt kötelező főcsoport nem ad külön helyet általános téglának, cementnek, hőszigetelésnek vagy tetőfedő anyagoknak. Ezeket nem erőltettük ide és nem hoztunk létre engedély nélkül hatodik főcsoportot. Az épületasztalos termékek és a kertészeti anyagok szerepelnek; a teljes építőanyag-kínálat külön döntést igényel.
11. **Kizárt kínálat:** ez a javaslat nem ad helyet fegyvernek, veszélyes ipari vegyszernek, élelmiszernek, gyógyszernek vagy élő állatnak. Eltérő kínálat saját megfelelési vizsgálatot igényel.
12. **Jogi és biztonsági megfelelés:** a kategória létrehozása nem igazol termékbiztonságot, CE-megfelelőséget vagy eladói ellenőrzést. Ezeket a valós termékek publikálási feltételeiben külön kell kezelni.

## Jóváhagyási határ

A felhasználó válasza: „Jóváhagyom a 425 termékcsoportot és a csoportosítást”.

A jóváhagyás ennek az öt főcsoportnak, 49 köztes csoportnak és 425 névnek a katalógustervére vonatkozik. A kategóriák beépítése, a meglévő tárolás felmérése, az adminjogosultságok, a valódi értékelések, a keresési szűrők, a jogi szöveg és az éles telepítés további megvalósítási lépések. A mostani dokumentum ezek elkészültét nem állítja.

A meglévő webshop három termékfőcsoportja és az azokhoz tartozó tartalom nem törölhető automatikusan az új terv miatt. A bővítés hozzáadó legyen; az esetleges összevonást vagy átsorolást külön kell egyeztetni.
