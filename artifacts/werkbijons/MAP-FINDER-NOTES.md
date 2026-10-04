# Közös térképes mesterkereső

A holland főoldali keresőben is megjelent a Vakrichting választó, a meglévő holland gyerekkatalógus alapján. A keresés az alkategóriára is szűr; szülőváltás törli a régi értéket, az URL megőrzi az érvényes választást. A külön szerepköri keresők meglévő mezői nem változtak, sem az adminadatok és a PHP.

Éles javítás: magyar referencia szerinti, keret nélküli térkép/kategóriablokk. A tartománylista kezdetben csukott, megnyitható; a térkép továbbra is választható. Tartomány → főcsoport → szakma után a saját jóváhagyott mesterkereső indul, megőrzött szűrőkkel. Desktop/mobil és kattintási út böngészőben ellenőrizve. A Kategóriák leírásai és a szünet megmaradnak.

Holland útvonal: provincie → categorie → a két feltételnek megfelelő, jóváhagyott vakmensen.

A 12 tartományt tartalmazó meglévő térkép és a mellette lévő tartománygombok egyaránt vezérlik az új keresőt. A meglévő 139 helyi kategória, menük és leíráslinkek változatlanok.

Közös forrás: `scripts/map-finder/`. Az új segédfájlok és a célzott HTML-kiegészítés a Loopia-éles környezetbe kerültek. A fő React-bundle és tulajdonosi adatok nem lettek felülírva. A saját ország védett jóváhagyott mesterállománya a forrás; nincs próbaadat vagy más ország rekordja.

Terület- vagy kategóriaváltás törli a korábbi eredményt. Mindkét szűrő szükséges a lekéréshez; az állapot újratöltéskor megmarad. A regisztrációs szünet továbbra is érvényes.