# Közös mester-adatlap számlázási előkészítés

2026-10-18: a magyar javítással együtt a központi külön MySQL-nyilvántartás PL-listája HTTP 200, és a lengyel szerver aláírt központi olvasása is sikeres. Ez nem jelenti a külön lengyel natív adminhéj teljes számlázási bekötését. A nyilvántartás még üres; meglévő fiók, csomag és kategória nem változott, ingyenes adatlap nem lett fizetős, számla/értesítés nem ment ki.

2026-10-11: a magyar javítással együtt a közös SQL-számlázási könyvtár ide is felkerült. A meglévő lengyel adminhéj nem azonos a kompatibilis Mesterek-sablonnal, ezért új működő adminfelületet nem állítottunk róla.

A fizetős adatlap számlázása nem azonos a saját B2B-hirdetés számlázásával; a zöld jelzés SMTP-átvétel, nem kiállított számla.

Éles SQL-bekötés, migráció és valódi küldés nem történt. Nyilvános tartalom, regisztráció és profil/csomagadat nem változott. Részletek: `docs/master-profile-billing.md`.


## Közös számlázási címzett

Minden bekötött ország fizetős mester-adatlapjának számlázási adatküldése a szamla@szakmester.hu postafiókba érkezzen. Megőrzött tárgy: ADRIA GROUP BILLING - HIVATALOS REKLÁM SZÁMLA ADATOK - [ORSZÁGKÓD] - [NAGYBETŰS CÉGNÉV]. Az ügyfélnek küldött eredeti számlánál a központi cím kötelező másolatot kap; külön másolati cím nem hagyhatja ki. Ez nem automatikus számlakiállítás, nem korábbi számlák újraküldése, és nem engedély inaktív ország elindítására. Valós tesztlevél nem lett kiküldve.
