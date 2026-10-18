# Közös mester-adatlap számlázási módosítás

2026-10-18: a magyar javítással együtt a központi külön MySQL-nyilvántartás RO-listája és a román főadmin tényleges számlalistája HTTP 200. A román szerver aláírt központi olvasása is sikeres; a védett konfiguráció include-hibája javítva, a HMAC-védelem megmaradt. Az új nyilvántartás még üres, a meglévő fiókok nem lettek automatikusan átvéve vagy fizetőssé téve. Fiók, csomag és kategória nem változott; számla/értesítés nem ment ki.

2026-10-11: a magyar javítással együtt a meglévő román főadmin Mesterek ágához bekerült a közös SQL-számlázási vezérlő. Az országkapcsolat a központi ADRIAGROUP-modult használja.

Csak fizetős mester-adatlap számlázható; a saját B2B-hirdetések és az ingyenes munkakeresői profilok nem tartoznak ide. A zöld jelzés SMTP-átvétel, nem kiállított számla.

Az éles SQL-forrás és mezőtérkép hiányában nincs működő éles küldés vagy migráció. Nyilvános tartalom, regisztráció és profil/csomagadat nem változott. Részletek: `docs/master-profile-billing.md`.


## Közös számlázási címzett

Minden bekötött ország fizetős mester-adatlapjának számlázási adatküldése a szamla@szakmester.hu postafiókba érkezzen. Megőrzött tárgy: ADRIA GROUP BILLING - HIVATALOS REKLÁM SZÁMLA ADATOK - [ORSZÁGKÓD] - [NAGYBETŰS CÉGNÉV]. Az ügyfélnek küldött eredeti számlánál a központi cím kötelező másolatot kap; külön másolati cím nem hagyhatja ki. Ez nem automatikus számlakiállítás, nem korábbi számlák újraküldése, és nem engedély inaktív ország elindítására. Valós tesztlevél nem lett kiküldve.
