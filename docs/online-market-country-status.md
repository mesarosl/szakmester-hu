# Online piac és bérlés — országos állapotjelentés

## Elkészült

A külön országos alkalmazások megmaradtak. Az új elnevezés megjelent a nyilvános menükben; a változtatások célzottan az éles Loopia-környezetbe kerültek, alkalmazáscsere és adatmásolás nélkül. Az ADRIA központi admin nem kapott piactérmodult.

425 eredeti termékcsoport (5 főcsoport, 49 köztes csoport) és külön 210 hozzáadó tétel (110 SALE + 100 RENTAL). Ez 635 listahely, nem 635 termék vagy eladó; a listák közötti esetleges névegyezéseket nem töröltük. A jóváhagyott nevek eredeti formában maradtak, a későbbi nagybetűs lista szokatlan írásmódjaival együtt.

A nyilvános és adminos referencianézet kereshető, de nem üzemi adatforrás és nem SQL-helyettesítő. A kategórianevek magyar eredetiek; a külföldi nyilvános nézet ezt kifejezetten jelzi, a bevezető és kereső helyi nyelvű. Ez nem teljes termékkategória-lokalizáció.

## Országonkénti jegyzetek

### Magyarország — szakmester.hu

- Név: Online piac és bérlés.
- Nyilvános referencialista: https://www.szakmester.hu/premium-shop/catalogue-reference.php — HTTP 200, 635 tétel ellenőrizve.
- Admin: Igen; belépés és mobilos keresés is ellenőrizve.
- Közvetlen adminnézet jogosultság nélkül: 403.
- Saját alkalmazás és meglévő menük megőrizve; helyi üzemi piactér- és eladói jogosultság nem aktiválva.

### Románia — masterbun.ro

- Név: Piață online și închirieri.
- Nyilvános referencialista: https://www.masterbun.ro/premium-shop/catalogue-reference.php — HTTP 200, 635 tétel ellenőrizve.
- Admin: Menüpont és olvasási nézet bekötve; külön belépési teszt nem futott.
- Közvetlen adminnézet jogosultság nélkül: 403.
- Saját alkalmazás és meglévő menük megőrizve; helyi üzemi piactér- és eladói jogosultság nem aktiválva.

### Németország / Ausztria — fachmeister.eu

- Név: Online-Marktplatz und Vermietung.
- Nyilvános referencialista: https://www.fachmeister.eu/premium-shop/catalogue-reference.php — HTTP 200, 635 tétel ellenőrizve.
- Admin: Menüpont és olvasási nézet bekötve; külön belépési teszt nem futott.
- Közvetlen adminnézet jogosultság nélkül: 403.
- Saját alkalmazás és meglévő menük megőrizve; helyi üzemi piactér- és eladói jogosultság nem aktiválva.

### Szerbia / Horvátország — mojmajstor.eu

- Név: Online pijaca i iznajmljivanje.
- Nyilvános referencialista: https://www.mojmajstor.eu/premium-shop/catalogue-reference.php — HTTP 200, 635 tétel ellenőrizve.
- Admin: Menüpont és olvasási nézet bekötve; külön belépési teszt nem futott.
- Közvetlen adminnézet jogosultság nélkül: 403.
- Saját alkalmazás és meglévő menük megőrizve; helyi üzemi piactér- és eladói jogosultság nem aktiválva.

### Lengyelország — dobrymistrz.pl

- Név: Rynek online i wynajem.
- Nyilvános referencialista: https://www.dobrymistrz.pl/premium-shop/catalogue-reference.php — HTTP 200, 635 tétel ellenőrizve.
- Admin: Nincs bekötve: hiányzik a kompatibilis helyi adminhéj.
- Közvetlen adminnézet jogosultság nélkül: 403.
- Saját alkalmazás és meglévő menük megőrizve; helyi üzemi piactér- és eladói jogosultság nem aktiválva.

### Hollandia — werkbijons.eu

- Név: Online marktplaats en verhuur.
- Nyilvános referencialista: https://www.werkbijons.eu/premium-shop/catalogue-reference.php — HTTP 200, 635 tétel ellenőrizve.
- Admin: Nincs bekötve: hiányzik a kompatibilis helyi adminhéj.
- Közvetlen adminnézet jogosultság nélkül: 403.
- Saját alkalmazás és meglévő menük megőrizve; helyi üzemi piactér- és eladói jogosultság nem aktiválva.

## Látható műveletek és szabályok

A magyar meglévő piactéren: Összes / Eladó / Bérlés és szöveges keresés. A magyar admin új kategóriájából elérhető az értékesítési nézet, a bérlési nézet, a mesterfiók és a mesterek kezelése. A mesterfiók saját mentési, szerkesztési, közzétételi/elrejtési és törlési műveletei továbbra is a meglévő jóváhagyási és csomagjogosultságokhoz kötöttek; az adminbelépés nem helyettesíti a mesterbelépést.

A külföldi adminok referencianézete nem irányít a magyar mesterfiókokhoz és nem kap kézi termékmódosító műveletet. A román forrásban a még nem igazolt eladói műveletek nem aktív gombok.

## Hiányzó részek — nem kész működő piactér

- Az éles magyar központi SALE és RENTAL kategórialekérdezés továbbra is HTTP 503. Nem történt SQL-import, migráció vagy adattárváltás.
- A jelenlegi katalógusszolgáltatás a 210-es csomagot kezeli; a 425 eredeti tétel üzemi SQL-bekötése és a kettő közös kezelése nincs kész.
- Az országonkénti valódi termékkezelés, a tulajdonosi 50/100/200 eladási keret és a külön beállítható bérlési keret nincs teljesen megvalósítva. A jelenlegi magyar kód közös 50 tételes keretet tartalmaz; ezt a változtatás nem alakította át.
- A méret–szín változatok, az eladónként elkülönített rendelési lapok és a bérlési kérelmek továbbítása nincs teljes körűen igazolva. A bérlési kérelem nem visszaigazolt foglalás. Online fizetési integrációt nem vezettünk be.
- A lengyel és holland helyi admin modulbekötése hiányzik. A nyilvános referencialista mindkét www címen működik.
- Az apex → www átirányítás e két oldalon elveszítheti az útvonalat; ellenőrzött közvetlen hivatkozásokként a www címeket használjuk.
- Mobilon a meglévő Boss üzenetablak egyes görgetési helyzetekben a kereső fölé lóghat; a tesztben a keresés és a menü működött.

## Ellenőrzés és megőrzés

Hat www domain: referencianézet HTTP 200 / 635 tétel; közvetlen adminpanel HTTP 403. Magyar admin: valódi belépés, 635 / 635 alapállapot, egy találat, nulla találat, törlés utáni visszaállás, mobilos menü és régi menüpontok megőrzése. Magyar és román típusellenőrzés sikeres. Célzott FTP-visszaolvasás és védett fájlok hash-ellenőrzése sikeres; fiókok, csomagadatok, jóváhagyások, eredeti kategóriaadatok és SQL nem módosultak. Olasz piacot nem indítottunk el.

