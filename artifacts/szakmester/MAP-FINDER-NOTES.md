# Közös térképes mesterkereső

A keresési útvonal: megye/régió → kategória → a két feltételnek megfelelő, jóváhagyott mesterek. A közös forrás a `scripts/map-finder/`; a meglévő térkép, menük, kategórialeírás-linkek és regisztrációs szünet megmaradnak.

Magyarország: 20 területi egység, az éles kategóriajegyzék meglévő 139 kategóriája. Az ország saját védett jóváhagyott mesterállománya a forrás. Hiányzó állomány esetén nincs találat; hibás állomány vagy szolgáltatás esetén külön hibaüzenet jelenik meg. Nincs kitalált profil vagy próbaadat.

Az új segédfájlok és a kizárólag ezt a vezérlőt hozzáadó HTML-módosítás a Loopia-éles környezetbe kerültek. A fő React-bundle és az admin által kezelt adatok nem lettek feltöltve vagy felülírva. A statikus build külön ellenőrzés, nem teljes éles kiadás.

A kiválasztás újratöltéskor megmarad; új szűrő törli a korábbi eredményt és megszakítja a régi lekérést. A nyilvános kártyák nem jelenítenek meg rejtett elérhetőséget vagy címadatot.