# Mesterfiók: SOS, brigádok, eladó/bérelhető hirdetések

A tulajdonos a vizuális integráció csatolmányát követően kifejezetten az új brigád- és bérleti háttér és felület megépítését választotta. A PHP includes/header.php, includes/footer.php és master/dashboard.php nem volt használható kész kiindulópont. Az új felület a tényleges alkalmazáshoz és meglévő fiókszolgáltatáshoz kapcsolódik.

## Működés

- A magyar asztali és mobilos főmenü új SOS 0–24 linkje közvetlenül a PHP-oldalra vezet. Nem hash-útvonal és nem külön kategóriasáv.
- A mesterfiók három füle: SOS Szolgálat Beállítások; Mestercsapat / Brigád Alapítása; Gép- és Eszközbérlet Kezelés.
- Az SOS-fül a valódi készenléti és bejövőértesítési felületet használja. Az új keret nem helyettesíti az eredeti, működő SOS-szolgáltatást.
- Aktív, jóváhagyott, igazolt Maximalista mester alapíthat brigádot, kereshet és küldhet célzott belső meghívót. A meghívó hét napig érvényes. A címzett önként fogadja el vagy utasítja el; másik fiók nem válaszolhat helyette. A tag kiléphet, a vezető lezárhatja a csapatot. Jóváhagyott alapcsomagos mester is fogadhat meghívót és láthatja saját tagságát.
- Maximalista tulajdonos menthet saját eladó/bérelhető hirdetést. A keret összesen ötven hirdetés, a piszkozatokkal együtt. A megadott név és telefon közzététele külön, kifejezett hozzájárulás.
- Új hirdetés piszkozatként mentődik. Szerkesztés visszavonja a nyilvános közzétételt; a módosított tartalomhoz új publikáció kell. A tulajdonos visszavonhatja vagy törölheti. Csomaglejárat után jóváhagyott tulajdonos továbbra is visszavonhat/törölhet, de nem hozhat létre vagy publikálhat.
- A nyilvános piactér ténylegesen a közzétett, elérhető, jelenleg jóváhagyott és Maximalista jogosultságú tulajdonosok hirdetéseit szűri. Eladó/bérelhető típus és szöveges keresés. Magyar napi ár: Ft / nap. Korábbi ár csak valóban közzétett, elérhető korábbi ajánlatból jelenhet meg.

## Tárolás és határok

Az éles Loopia PHP nem támogatja a PDO SQLite drivert. Az új modul következetesen a meglévő fiókszolgáltatáshoz hasonló privát fájltárolót használ, dokumentumgyökéren kívül, zárolással és atomikus cserével. Nincs automatikus SQL/JSON váltás, nincs meglévő adatbázis-migráció. Sérült vagy elérhetetlen adatnál a szolgáltatás hibát ad, nem mutat hamis üres vagy sikeres állapotot.

A meglévő hitelesítés, admin-jóváhagyások, csomagadatok, kategóriák és webshop-magtáblák nem változtak. Az új piactér hirdetési felület, nem fizetési vagy foglalási rendszer. Az egyeztetés és fizetés közvetlenül a hirdetővel történik; nincs online fizetési ígéret. Nincs automatikus Viber/WhatsApp-küldés, telefonhívás vagy SMS.

A kétoszlopos lábléc-tájékoztató a React-alapú nyilvános oldalakon, valamint az új PHP-belépőkön is megjelenik. Az eredeti lábléc tartalma megmarad. A tényleges szüneteltetett oldal fejlécét is kezeli, nem csak a jelenleg nem használt általános Navbar-komponenst.

Fejlesztői tesztfiókok és belépősegédek csak az eldobható Replit-előnézetben vannak; nem részei a célzott éles kiadásnak. Nincs új országos regisztrációaktiválás vagy testvéroldali ígéret. A mostani szolgáltatások a kért magyar központban készültek.
