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

- Következő átbeszélendő feladat: a szakmester.hu kategóriáinak és kategóriaikonjainak beállítása.
- Pontosan rögzíteni kell, hogy a kategóriák hol és milyen formában jelenjenek meg a weboldal linkjeiben.
- Át kell beszélni, hogyan lehessen az adminisztrációs felületen pótolni és közzétenni a hiányzó kategóriákat, valamint beállítani a hozzájuk tartozó ikonokat.
- Az adminisztrációs felületen legyen lehetőség a kategóriák meta kulcsszavainak megadására.
- A kategóriák későbbi felülvizsgálatakor hasonló szakembergyűjtő oldalak kategóriafelosztását és a releváns Google-keresési kifejezéseket is vizsgáljuk meg. Ezek alapján készítsünk javaslatot; az átvett vagy új kategóriákról külön egyeztetünk.
- **Állapot:** csak jegyzet; a kategórialistát, ikonokat, linkeket, metaadatokat és az adminfelületet most nem módosítjuk. A pontos szabályokat és kategóriákat később részletesen egyeztetjük, majd külön jóváhagyás után valósítjuk meg.

## Következő lépés

A felhasználó folytatja a pontok és hibák felsorolását. Amikor minden pontot átbeszéltünk, külön jelzi, hogy kezdjük el a változtatásokat, pontonként.