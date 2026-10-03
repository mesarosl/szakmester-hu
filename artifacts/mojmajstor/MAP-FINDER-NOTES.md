# Közös térképes mesterkereső

Mind a hat országban: helyi régió → helyi kategória → mindkét feltételnek megfelelő, saját országban jóváhagyott mesterek.

Meglévő területi felosztások: Szlovénia 12, Horvátország 21, Bosznia-Hercegovina 12, Montenegró 4, Észak-Macedónia 8, Szerbia 5 régió. A makrorégiókhoz tartozó helyi területi nevek is használhatók az adatok szűrésében. A meglévő országos kategóriajegyzékek 142 kategóriája nem változik.

Közös forrás: `scripts/map-finder/`. A latin és cirill szerb felület saját feliratokat használ, de a szűrés mindkét meglévő írásmódot felismeri. A szkriptválasztás nem vész el a szűrők mentésekor. A régi külső query és a hash query egyező régiót/kategóriát tartalmaz.

Az új segédfájlok és a célzott HTML-kiegészítés a Loopiára kerültek. A fő React-bundle, meglévő menük, térképek, kategórialeírás-linkek, tulajdonosi adatok és a regisztrációs szünet változatlanok. A meglévő országos publikációs szolgáltatás jóváhagyási és adatvédelmi szabályai maradnak a forrás; nincs próbaadat.