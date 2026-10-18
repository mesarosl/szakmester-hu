# Közös mester-adatlap számlázási módosítás

2026-10-18: a magyar javítással együtt a központi külön MySQL-nyilvántartás RS/HR/SI/ME/BA/MK-listái HTTP 200. A délszláv szerver aláírt központi olvasása mind a hat országnál sikeres; a védett konfiguráció include-hibája javítva. Új natív főadmin-belépési próbát itt nem végeztünk. A nyilvántartás még üres; meglévő fiók, csomag és kategória nem változott, ingyenes adatlap nem lett fizetős, számla/értesítés nem ment ki.

2026-10-11: a magyar javítással együtt a meglévő délszláv főadmin Mesterek ágához bekerült a közös SQL-számlázási vezérlő. Az országválasztó csak a meglévő, engedélyezett országkapcsolatokat használja.

Csak fizetős mester-adatlap számlázható; a saját B2B-hirdetések és az ingyenes munkakeresői profilok nem tartoznak ide. A zöld jelzés SMTP-átvétel, nem kiállított számla.

Az éles SQL-forrás és mezőtérkép hiányában nincs működő éles küldés vagy migráció. Nyilvános tartalom, regisztráció és profil/csomagadat nem változott. Részletek: `docs/master-profile-billing.md`.


## Közös számlázási címzett

Minden bekötött ország fizetős mester-adatlapjának számlázási adatküldése a szamla@szakmester.hu postafiókba érkezzen. Megőrzött tárgy: ADRIA GROUP BILLING - HIVATALOS REKLÁM SZÁMLA ADATOK - [ORSZÁGKÓD] - [NAGYBETŰS CÉGNÉV]. Az ügyfélnek küldött eredeti számlánál a központi cím kötelező másolatot kap; külön másolati cím nem hagyhatja ki. Ez nem automatikus számlakiállítás, nem korábbi számlák újraküldése, és nem engedély inaktív ország elindítására. Valós tesztlevél nem lett kiküldve.
