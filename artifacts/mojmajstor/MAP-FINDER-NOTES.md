# Közös térképes mesterkereső

Mind a hat ország főoldali keresője kapott alkategória-választót a saját meglévő helyi gyerekkatalógusból, latin/cirill szerb feliratokkal. A gyerekszűrő ténylegesen szűr, szülőváltáskor törlődik és az URL-ben megmarad. A külön szerepköri keresők mezői megmaradnak; adminadat és publikációs PHP nem változott.

Éles javítás mind a hat országban: magyar referencia szerinti, keret nélküli térkép/kategóriablokk, legfeljebb 320px magas térképpel. A régió → főcsoport → szakma útvonal a saját ország jóváhagyott találatait keresi, nem kategórialeírást nyit. Horvát desktop/mobil és kattintási út ellenőrizve; a többi ország helyi nyelvű betöltése ellenőrizve. A leírások a Kategóriák menüpontban, a szünet változatlanul marad.

Mind a hat országban: helyi régió → helyi kategória → mindkét feltételnek megfelelő, saját országban jóváhagyott mesterek.

Meglévő területi felosztások: Szlovénia 12, Horvátország 21, Bosznia-Hercegovina 12, Montenegró 4, Észak-Macedónia 8, Szerbia 5 régió. A makrorégiókhoz tartozó helyi területi nevek is használhatók az adatok szűrésében. A meglévő országos kategóriajegyzékek 142 kategóriája nem változik.

Közös forrás: `scripts/map-finder/`. A latin és cirill szerb felület saját feliratokat használ, de a szűrés mindkét meglévő írásmódot felismeri. A szkriptválasztás nem vész el a szűrők mentésekor. A régi külső query és a hash query egyező régiót/kategóriát tartalmaz.

Az új segédfájlok és a célzott HTML-kiegészítés a Loopiára kerültek. A fő React-bundle, meglévő menük, térképek, kategórialeírás-linkek, tulajdonosi adatok és a regisztrációs szünet változatlanok. A meglévő országos publikációs szolgáltatás jóváhagyási és adatvédelmi szabályai maradnak a forrás; nincs próbaadat.