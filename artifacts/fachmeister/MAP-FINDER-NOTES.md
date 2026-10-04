# Közös térképes mesterkereső

A német és osztrák főoldali kereső alkategória-választója a meglévő helyi gyerekkatalógust használja, és a szűrésbe is bekerült. Szülőváltás törli a régi alkategóriát; az URL és az újratöltés megőrzi az érvényes választást. A külön mester-, munkabörze- és munkakereső mezők megmaradnak; PHP és adminadat nem változott.

Éles javítás: a térkép/kategóriablokk a magyar mért szélességét és 320px-es térképmagasságát követi, nagy külső keret nélkül. A tartománylista kezdetben csukott, megnyitható. Régió és főcsoport után a szakmakártya az ország saját jóváhagyott mesterkeresését indítja; a régió megmarad. Német és osztrák böngészős kattintási ellenőrzés sikeres; a regisztrációs szünet marad.

Németország és Ausztria ugyanazt az útvonalat kapja: tartomány → helyi kategória → mindkét feltételnek megfelelő, jóváhagyott mesterek.

Németország: 16 tartomány; Ausztria: 9 tartomány. Az adott ország meglévő 142 kategóriája változatlan. A meglévő térképek, menük és kategórialeírás-linkek megmaradnak. A regisztrációs szünet nem oldódik fel.

Közös forrás: `scripts/map-finder/`. A Loopia-éles kiadás csak az új segédfájlokat és az új vezérlőt hozzáadó HTML-módosítást tartalmazza, nem a fő React-bundle-t vagy tulajdonosi állományokat. Az országonkénti meglévő publikációs szolgáltatás jóváhagyási és adatvédelmi szabályai érvényben maradnak; nincs országhatáron átnyúló adatszivárgás vagy próbaadat.

A térkép és a területválasztó összekapcsolódik; a két URL-query forma egyező szűrőt kap a régi és új útvonalkezelők miatt. Új szűrő esetén a korábbi eredmény törlődik.