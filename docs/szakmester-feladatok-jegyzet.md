# szakmester.hu – közös feladatjegyzet

Állapot: gyűjtjük és átbeszéljük a pontokat. Ez a jegyzet **nem általános jóváhagyás a megvalósításra**. Kivétel: a B1 alatti próbaadatok éles törlését a felhasználó külön kérte. A további weboldal-, admin-, regisztrációs és kategóriajavítások csak a teljes lista átbeszélése és külön utasítás után kezdődhetnek.

## Eddig rögzített pontok

1. **Loopia-éles működés:** A szakmester.hu weboldal minden szükséges fájlja és része a Loopia tárhelyen működjön. Később tételesen ellenőrizzük, mi működik jelenleg élesben, és mi nem.
2. **A szakmester.hu hibáinak javítása:** Gyűjtsük össze és beszéljük át az oldal hibáit; a konkrét hibák listája még kiegészítésre vár.
3. **Adminfelület és kategóriák javítása:** Az admin rész hibáit és a kategóriákat külön át kell nézni. A kategóriák kívánt felépítését és módosításait részletesen dokumentáljuk, és csak kifejezett jóváhagyás után építjük be.
4. **Regisztrációs oldalak átbeszélése és javítása:** Az érintett regisztrációs oldalakat és a kívánt működést előbb közösen pontosítjuk, utána kerülnek a javítási listára.

## B1 – Főoldal: tesztadatok és kategórialinkek

- A szakmester.hu-n megjelenő teszthirdetők, próbahirdetések és próba-munkakeresők eltávolítása a nyilvános oldalról és a Loopia éles szerveréről.
- Az eddigi hirdetések nem felelnek meg a kért kategóriamegjelenítésnek a linkekben; a kategórialinkek pontos szabályát a javítás előtt részletesen egyeztetjük.
- Egyetlen hirdető **egy** hirdetését mintaként őrizzük meg, hogy a teljes egyeztetés után ennek alapján készülhessenek az új hirdetések. A minta kiválasztása és tárolási/mutatási módja még nincs eldöntve.
- **Döntés:** a felhasználó a próbaadatok éles törlését most kérte, egy hirdető egy hirdetésének megőrzésével. A többi javításról továbbra is csak jegyzetelünk.
- **Éles felmérés:** a nyilvános Loopia-adatfájlokban 298 hirdetői profil, 298 munkakeresői profil és 6 munkahirdetés van. A védett adminadatokban jóváhagyott és függőben lévő jelentkezések is szerepelnek. Csak az adatok egy része egyértelműen próbaadatként megjelölt; a többit nem szabad automatikusan próbának tekinteni.
- **Döntés a hatókörről:** a felhasználó külön jóváhagyta a jóváhagyott és függő jelentkezések törlését is az éles szerverről.
- **B1 adattisztítás elvégezve:** a Loopia nyilvános három hirdetési/munkakeresői adatlistája és az érintett védett adminlisták üresek; négy admin-banner is törölve. A szakmesterhez tartozó három Replit-adatbázistábla rekordjai is törlődtek, hogy az export ne állítsa vissza őket. A korábbi egyszeri teszthirdetés-generáló fájl az éles szerverről és a projektből is eltávolítva.
- **Egyetlen minta:** egy korábbi generált hirdető egy hirdetését a Loopia védett `admin-data/hirdetes-minta.json` fájlja őrzi nem nyilvános referenciaként; nem szerepel a közzétett listákban. A próba-partnerdobozok és a reklámhelyek megjelenítése szünetel.
- **Még nyitott B1-rész:** a kategóriák és kategórialinkek pontos, elvárt megjelenítése nem lett átírva; ezt továbbra is közösen kell meghatározni és jóváhagyni.
- **Észlelt Loopia-admin kérdés a későbbi átnézéshez:** a védett `admin-data` mappa közvetlen HTTP-kérésre 500-as hibát ad, nem rendes 403-as tiltást. A megőrzött minta nem érhető el nyilvánosan, de a tárhely beállítását az admin/Loopia felülvizsgálatakor rendezni kell.

## B2 – Kategóriák, ikonok, linkek és meta kulcsszavak

- **Munkasorrend:** először a kategóriák tételes rendezése és jóváhagyása; ennek során következik az adminisztrációs oldal és a főadmin összekapcsolásának pontosítása. A jelenlegi eltérésekről, külső összevetésről és javasolt döntésekről külön [B2 felmérés](szakmester-b2-kategoria-felmeres.md) készült. Ez még nem jogosít fel éles módosításra.
- **A három főcsoport jóváhagyva mint rendezési keret:** 🏠 házhoz kötődő, 🚗 autóhoz kötődő és ⭐ minden más szolgáltatás; az alkategóriák mindhárom csoportban ABC-rendben legyenek. A más oldalakon végzett kutatás és a meglévő listák alapján készült [tételes ABC-javaslat](szakmester-b2-kategoriak-abc-javaslat.md) még nem jóváhagyott éles kategórialista.
- Következő átbeszélendő feladat: a szakmester.hu kategóriáinak és kategóriaikonjainak beállítása.
- Pontosan rögzíteni kell, hogy a kategóriák hol és milyen formában jelenjenek meg a weboldal linkjeiben.
- Át kell beszélni, hogyan lehessen az adminisztrációs felületen pótolni és közzétenni a hiányzó kategóriákat, valamint beállítani a hozzájuk tartozó ikonokat.
- Az adminisztrációs felületen legyen lehetőség a kategóriák meta kulcsszavainak megadására.
- A kategóriák későbbi felülvizsgálatakor hasonló szakembergyűjtő oldalak kategóriafelosztását és a releváns Google-keresési kifejezéseket is vizsgáljuk meg. Ezek alapján készítsünk javaslatot; az átvett vagy új kategóriákról külön egyeztetünk.
- **Felhasználói elvárás a profilok linkjeihez:** az URL legyen olvasható, az adott profil és kiválasztott kategória regisztrációkor megadott adataiból készüljön, ne egy minden helyzetben változatlan általános link legyen. Ha ugyanaz a szakember másik kategóriában jelenik meg, a kategóriát jelölő rész is kövesse azt; a később módosított adatok linkre gyakorolt hatását külön pontosítjuk.
- **Szakember/cég linkje:** a szakmester.hu keresője és a szakemberkereső menüpontja, a kiválasztott kategória, a megye, a település (város, falu vagy tanya; ahol releváns, kerület), esetleg irányítószám, a mester vagy cég neve és a vállalkozás megadott címe szerepeljen az URL-ben. A felhasználó példájának szemléltető, személyes adatok nélküli alakja: `/szakmester-kereso-mester-szaki/uveges-budapest_12kerulet/{mester-vagy-ceg-neve}-{tevekenyseg}-{cim}`. A példában nem szerepel minden felsorolt földrajzi adat; ezek kötelező volta és pontos sorrendje még egyeztetendő.
- **Munkakereső linkje:** jelezze a munkakereső oldalt, a releváns kategóriát, a regisztráló nevét, életkorát, korábbi munkaköreit/szakmai területeit és azokat az országokat vagy helyeket, ahol munkát szeretne vállalni. A felhasználói példa személyes adatok nélküli szerkezete: `/munkakereso-munkat-keresek/turizmus/{korabbi-munkakor}-{nev}-{eletkor}-{szakteruletek}-{celorszagok}`. A korábbi tapasztalatot és a keresett munkakategóriát külön adatként kell értelmezni.
- **Adatforrás és nyelv:** a mester, a cég, illetve a munkakereső a saját regisztrációs lapján adja meg a nevét, címét/helyét, kategóriáit, tapasztalatát és munkavégzési célhelyeit; a saját link ezekből generálódik minden regisztrációnál. A magyar weboldalon magyar, a más nyelvű oldalakon az adott nyelvnek megfelelő leíró URL-részek legyenek. A név és cím írásmódjának nyelve, valamint a több országhoz vagy kategóriához tartozó linkek viszonya még pontosítandó.
- **Megvalósítás előtti tisztázás:** az URL-részek sorrendje/elválasztása, a hiányzó adatok kezelése, több kategória vagy változó életkor miatti linkváltás, valamint a régi linkek megőrzése/átirányítása. A teljes név, pontos cím és életkor nyilvános URL-be írását külön egyeztetni kell, mert a linket keresők és más szolgáltatások is eltárolhatják. A link regisztrációkori előállítása nem jelent automatikus nyilvános közzétételt.
- **Állapot:** csak jegyzet; a kategórialistát, ikonokat, linkeket, metaadatokat és az adminfelületet most nem módosítjuk. A pontos szabályokat és kategóriákat később részletesen egyeztetjük, majd külön jóváhagyás után valósítjuk meg.

## Következő lépés

A felhasználó folytatja a pontok és hibák felsorolását. Amikor minden pontot átbeszéltünk, külön jelzi, hogy kezdjük el a változtatásokat, pontonként.