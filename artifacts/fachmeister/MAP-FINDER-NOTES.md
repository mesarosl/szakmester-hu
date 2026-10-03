# Közös térképes mesterkereső

Németország és Ausztria ugyanazt az útvonalat kapja: tartomány → helyi kategória → mindkét feltételnek megfelelő, jóváhagyott mesterek.

Németország: 16 tartomány; Ausztria: 9 tartomány. Az adott ország meglévő 142 kategóriája változatlan. A meglévő térképek, menük és kategórialeírás-linkek megmaradnak. A regisztrációs szünet nem oldódik fel.

Közös forrás: `scripts/map-finder/`. A Loopia-éles kiadás csak az új segédfájlokat és az új vezérlőt hozzáadó HTML-módosítást tartalmazza, nem a fő React-bundle-t vagy tulajdonosi állományokat. Az országonkénti meglévő publikációs szolgáltatás jóváhagyási és adatvédelmi szabályai érvényben maradnak; nincs országhatáron átnyúló adatszivárgás vagy próbaadat.

A térkép és a területválasztó összekapcsolódik; a két URL-query forma egyező szűrőt kap a régi és új útvonalkezelők miatt. Új szűrő esetén a korábbi eredmény törlődik.