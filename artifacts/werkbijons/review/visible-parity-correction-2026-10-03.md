# WerkBijOns látható és szerepköri különbségeinek javítása

## Referencia és korlát

A kiindulópont a renderelt Szakmester-felület, nem az útvonalak HTTP-státusza. A referenciafelvételek a `reference/` könyvtárban vannak. A holland szakmakatalógus, azonosítók, útvonalak és leírások nem változtak.

## Javított eltérések

- A munkakeresőket felsoroló rész a munkáltatóknak szól: „Werkzoekenden zoeken”, nem az állást kereső látogatót félrevezető „Zoek werk”.
- A főoldalon a képes irányok, a szakmaismertető banner és a szerepköri bemutatások megmaradnak.
- A Munkabörze magyarázata hat megtekinthető diából áll, de csak három számozott munkalépést tartalmaz; a többi bevezető vagy kiegészítő tájékoztatás.
- A szakmarészletek keskenyebb, 896 px-es sablont, olvasható törzsszöveget, fehér ikonkártyát, kék mestert kereső kártyát és más szakmákra mutató oldalsávot kaptak.
- A meglévő alkategóriák és szövegek megmaradnak; a leírás és az alkategóriák megelőzik a kiegészítő ismertetőt.
- A mester-előnézet négy része: céges/accountadatok, profil és szakmák, csomag, áttekintés.
- A munkakereső-előnézet négy része: munkatípus és státusz, szakmák és munkaterület, profil és elérhetőség, account és hozzájárulás.
- A megrendelőnek egy accountűrlapja van; nem kapott kitalált háromlépéses folyamatot.
- Mesterek: e-mail/Google. Munkakeresők és megrendelők: e-mail/Google/Facebook.
- Az azonos Szakmester-üzemeltető ténye megjelenik; nem állítjuk ellenőrzöttnek a még nem igazolt hivatalos cégadatokat.

## Ellenőrzés

- A típusellenőrzés és a gyökérútvonalra készített éles build sikeres.
- A böngészős ellenőrzés végigjárta a szerepköri lépéseket, a visszalépést, a közvetlen lépésválasztást és a megrendelő mobilnézetét.
- A mezők és belépési módszerek letiltottak; a lapozás nem indított nem-GET kérést, regisztrációt vagy személyesadat-tárolást.
- A kategória-diszpécser ellenőrzése sikeres: forrásslugok, deklarált aliasok és meglévő útvonalak.
- Az útvonallisták a már meglévő 22 közvetlen belépőt együtt kezelik. A kiadási ellenőrzés 27 kifejezetten körülhatárolt holland nyilvános célfájlt validált.
- A Loopia-kiadás elkészült. Az időkorlátnál részlegesen lezajlott átvitelt csak az eredeti vagy pontosan az új, jóváhagyott fájlhash egyezése esetén folytattuk; a befejezés minden célfájlt visszaellenőrzött.
- A védett `.htaccess`, kategória-diszpécser és holland kategóriakatalógus változatlan. Az éles főoldalról és szakmarészletről új renderelt ellenőrző kép készült.

## Nem állítjuk, hogy teljesen azonos

A regisztráció, belépés, nyilvános profil-, feladat- és hirdetésbeküldés továbbra is szünetel. A bemutatás nem működő accountlétrehozás. A holland árak, biztosítás és végleges jogi/kereskedelmi feltételek nem lettek kitalálva vagy aktiválva. A referenciaoldal élő szolgáltatásai és a holland előnézet ezért működésükben nem azonosak.