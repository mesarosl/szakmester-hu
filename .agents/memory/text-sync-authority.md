---
name: Szövegelőzmények jogosultsági és tárolási határa
description: A verziózott adminszövegek jóváhagyott hatóköre és a natív PHP–Node bizalmi határ.
---

A tulajdonos a mentést és visszaállítást „Minden adminból szerkeszthető szöveg” körére kérte, nem csupán a főoldali feliratokra.

**Why:** Kifejezetten ezt választotta a hatókör egyeztetésekor.

**How to apply:** A magyar admin tényleges szerkesztői alapján ellenőrizd a szövegtípusok lefedettségét. A pénzösszeg, jogosultság, fiókadat és kategóriaszerkezet nem egyszerű szerkesztői szöveg. A hiányzó szövegtípusokat ne nevezd késznek.

A meglévő natív PHP admin és az eredeti tartalomtárolók a jogosultság és tartalom forrásai; a Node-közvetítő nem önálló jogosultsági híd.

**Why:** A beküldött SQL/JWT-minta nem a tényleges magyar rendszert írta le. A Node közös adminmunkamenetének vagy testvéroldali jelszavának elfogadása kiterjesztené az írási jogosultságot.

**How to apply:** Ne hozz létre párhuzamos tartalmi adatbázist, és ne fogadj el általános Node-adminjogot magyar natív írásra. Másik origin böngészője nem kapja meg a magyar hosthoz kötött HttpOnly admincookie-t; a közvetítő működő natív böngészős integrációját csak igazolt, azonos eredetű útválasztás után állítsd.
