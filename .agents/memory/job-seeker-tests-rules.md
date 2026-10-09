---
name: Munkakeresői időzített tesztek
description: Jóváhagyott teszthossz, keverés, megszakítás, eredmény és a csalásvédelem határai.
---

A tesztrész magyar neve kizárólag „Gyakorló tesztek”, nem „18 másodperces tesztek” vagy „Tesztek és tudásfelmérések”.

**Why:** A tulajdonos pontosította: „ennek a résznek gyakorló tesztek csak a neve”.

**How to apply:** A menü a rész célját nevezze meg; a kérdésenkénti időkorlát a magyarázatban szerepeljen. Az elnevezés nem változtatja a tesztek privát, önkéntes és gyakorló jellegét.

## Jóváhagyott bővítés és vizuális irány

A teszt előtti beleegyezések teljes szövege telefonon és tableten is maradjon olvasható. Hosszú feltételt ne szoríts a fiókmentés vagy az indítógomb mellé keskeny oszlopba.

**Why:** A tulajdonos szerint a kipipálandó rész szétesett a kis képernyőn, és senki nem tudta elolvasni; kifejezetten táblázatot kért.

**How to apply:** A pipa és a szöveg külön oszlopban, a feltételek külön sorban legyenek; a teljes címke legyen kattintható. A tördelési javítás nem változtathatja a beleegyezés és a privát fiókmentés feltételeit.

A tulajdonos külön logikai tesztet kért, és azt, hogy a 999 kérdéses témaköri készletekben ne csak alapfeladatok, hanem haladó és nehezebb kérdések is legyenek.

**Why:** Többször jelezte, hogy a logikai tesztet nem találja. Külön tisztázta: nem második logikai tesztet kér, hanem a fizika és nyelvek közös választójában akarja látni. Az alapfeladatokat sem tartja önmagukban elegendőnek.

**How to apply:** A logikai témakört és a nehézségi változatosságot tartsd meg; a felső tesztbelépőből is legyen egyértelműen megtalálható, ne csak a hosszú témalistában. A kérdésváltozatot ne nevezd külön tananyagtémának, a szerkesztői nehézségi címke ne jelentsen hitelesített vizsgaszintet.

A munkakeresői oldalon képes, mélykék–narancssárga CV- és tesztbelépőket, valamint kártyás tesztválasztót kért; nem száraz listát.

**Why:** A két csatolt látványleírás ezt a vizuális irányt adta meg.

**How to apply:** A belépők a valódi meglévő mintákhoz és tesztekhez vezessenek. A képek illusztrációként legyenek megjelölve; ne ígérj teljes csalásvédelmet, hitelesített jelvényt vagy azonos tördelést minden Word/Mac-programban.

A tulajdonos csak 35 kérdéses tesztet kér, kérdésenként 18 másodperccel; a korábban említett 55 és 65 kérdéses változatot nem kéri. Minden indításkor újra keveredjenek a kérdések. A témákhoz 999 kérdéses készletet választott, nem 999 kérdéses teljes vizsgát.

**Why:** A felhasználó a teszthosszt és az időt kifejezetten pontosította.

**How to apply:** Ne vezess vissza más teszthosszakat vagy szabadon szüneteltethető időzítést új jóváhagyás nélkül. A készlet paraméteres kérdésváltozatokat is használhat; ezt ne állítsd 999 különböző tananyagtémának vagy szakmailag hitelesített vizsgának.

Felületminta rövid demonstrációs kérdéssora nem írja felül a jóváhagyott valódi tesztmotort.

**Why:** A tulajdonos a kitöltőfelület lecseréléséhez három mintakérdést tartalmazó, befejezetlen HTML/JS-mintát adott. A cél az új kitöltőelrendezés volt, nem a 999-es készletek három kérdésre cserélése vagy egy második logikai teszt.

**How to apply:** A minta elrendezését a működő motorra alkalmazd; teszthosszt, időzítési szabályt és fiókhoz kötött mentést csak kifejezett funkcionális módosítás alapján cserélj le. Az aktív kitöltő nézete és a közös témaválasztó külön felület.

Ha a kitöltő kifut az időből vagy elhagyja a felületet, ne kapjon pontszámot, százalékos eredményt vagy gratulációt. Csak sikertelenséget jelző, újrapróbálásra ösztönző üzenet maradjon. Hibás választáskor a kérdésrész egy másodpercre piros legyen, és mutassa a helyes választ.

**Why:** A tulajdonos nem akar részlegesen befejezett vagy segítséggel kitöltött körből látszólag érvényes eredményt.

**How to apply:** A szigorú lap-/ablakváltási szabályt indulás előtt közöld, a rendszerablak okozta lehetséges megszakítással együtt. Ne ígérj teljes AI- vagy csalásvédelmet: másik eszközt és a nyilvános böngészőkód módosítását nem lehet így kizárni. Ne alakítsd a gyakorlót személyiségdiagnózissá, munkáltatói minősítéssé vagy megfigyelési rendszerré.

Az első 34 kérdésnél a visszajelzés olvasása is a 18 másodperces keretbe számít. Ha a 35. választ időben beküldték, az utolsó egy másodperces visszajelzés már ne okozzon időtúllépést. Az eredmény megjelenése előtti lapelhagyás továbbra is megszakítás.

**Why:** Az időben beadott utolsó válasz után a kötelező visszajelzés várakozása nem egy új vizsgafeladat; ennek lejárata nem teheti utólag érvénytelenné a teljesített kört.

**How to apply:** Őrizd meg ezt a különbséget a határidő- és eredménykezelés módosításakor.

A böngészős tesztelő egyetlen kiértékelésének futási korlátját a szerverhez kötött teljes kör túllépheti a kérdésenkénti hálózati oda-vissza utak miatt.

**Why:** A 35 kérdéses, valós időzítésű kör nem fért bele a tesztelő 45 másodperces futásába; ez teszteszköz-korlát volt, nem a tesztmotor hibája.

**How to apply:** A teljes normál DOM-kattintásos kört a lapon elindított, leválasztott aszinkron folyamatként futtasd; a tesztelő hívás térjen vissza azonnal, majd külön olvasd a folyamat végét. Ne változtasd meg emiatt az éles időzítést.
