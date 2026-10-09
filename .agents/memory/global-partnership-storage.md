---
name: Közös országos partnerségi adattár
description: A partnerségi adatbázis országokon átívelő hatóköre és az élesítés határa
---

A tulajdonos egyetlen új, központi partnerségi adatbázist kér, amely minden
országos oldalon, a később induló országokban is felhasználható.

**Why:** A tulajdonos kérése: „készítened kell egyet, de egy olyat ami minden
országra megmutatkozik majd”.

**How to apply:** Ne hozz létre országonként másolatokat. Az országos
mesterfiókok és munkamenetek megmaradnak; országra és hitelesítési forrásra
minősített kapcsolóazonosítóval köthetők a közös adattárhoz. Azonos helyi
azonosító vagy e-mail nem engedély külön fiókok automatikus összevonására.

A központi PostgreSQL-adattár fejlesztői létrehozása nem jelenti a Loopia
oldalak éles SQL-kapcsolatának elkészültét.

**Why:** Az éles Loopia PHP-ban csak PDO MySQL volt elérhető, a munkaterület
központi adatbázisa pedig PostgreSQL. A központi szolgáltatás éles publikálása
és a hitelesített országos adapterek külön szükségesek.

**How to apply:** Ne állíts közvetlen PDO-bekötést vagy működő éles B2B-t
csupán a táblák alapján. Az országregiszter bővítése nem aktiválhat
országos piactereket.
