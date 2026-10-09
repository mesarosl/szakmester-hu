# Egy központi, országokon átívelő partnerségi adattár

A tulajdonos kérése: egy közös adatbázis, amely a későbbi országos oldalakat
is kiszolgálja. Nem országonkénti másolat és nem a meglévő fióktárolók cseréje.

## Tárolás

- A munkaterület központi PostgreSQL-adatbázisában két hozzáadó tábla:
  `master_partnership_members` és a kért `master_partnerships`.
- A mesterazonosító egész számú külső kulcs. A kapcsolóregiszter az országot,
  a hitelesítést kiadó hostot és a változatlan eredeti fiókazonosítót tárolja.
- Különböző országok azonos helyi azonosítói nem vonódnak össze. Jelszó vagy
  munkamenetcookie nem kerül ebbe az adattárba.
- Egy meghívás két különböző ország mesterét is összekötheti.
- A nyers elérhetőséggel indított meghívás címzettje kezdetben lehet NULL.
- Elfogadott állapothoz címzett és elfogadási időpont szükséges.
- Önmeghívás, aktív páros duplikáció és azonos függő meghívás tiltott.
- Új ország a közös országregiszterbe illeszthető, táblamásolás nélkül.
  Az országregiszterben szereplés nem éles piactéri aktiválás.

## Biztonságos későbbi bekötés

Az országos backend ellenőrizze a meglévő mester-munkamenetet és a CSRF-t.
A regiszterazonosítót szerveroldalon kell meghatározni; a böngésző nem küldhet
szabadon választott mesterazonosítót, jóváhagyást vagy elfogadott állapotot.

Nyers telefon/Viber vagy több találat nem bizonyítja a címzett személyét.
NULL címzettet csak igazolt elérhetőség-tulajdon alapján szabad hozzárendelni.
Meghívók nem adhatnak hozzá tetszőleges címzettet egy elfogadott kapcsolathoz.

Elfogadás/elutasítás: csak a tényleges címzett, a függő állapot ellenőrzésével,
tranzakcióban. Megszüntetés: csak a két fél egyike törölheti a kapcsolati sort.
A kettős logóvetület mindig az aktuális accepted kapcsolatokból készüljön,
csak jóváhagyott és nyilvános profilokkal, a megtekintett hirdetés lejáratát
ellenőrizve. A meghívó elérhetőségét a nyilvános válasz nem tartalmazhatja.
Visszavonás vagy olvasási hiba esetén nem használható korábbi kapcsolatcache.
A profiljóváhagyás forrása a működő országos backend, nem egy kliens által
beállított regisztermező.

## Éles állapot

`setup-development.sql` csak a fejlesztői adatbázis hozzáadó telepítése.
A modell a `lib/db/src/schema/master-partnerships.ts` fájlban van.
Replit által kezelt éles adatbázis sémáját a Publish folyamat alkalmazza;
nem szabad ezt a SQL-fájlt éles migrációként futtatni.

A központi szolgáltatás még nincs publikálva. A Loopia-n PDO MySQL van,
PDO PostgreSQL nincs. A jelenlegi sémát nem lehet egyszerű PHP/PDO-kapcsolattal
bekötni a Loopia-ra: publikált HTTPS API és országos, hitelesített adapterek
szükségesek. Az adapterek, a partnerségi dashboard és a hirdetések közös
logómegjelenítése még nincsenek bekötve. Ez az adattári alap, nem kész éles B2B
funkció. A meglévő mesterfiókokat, slidert és prémium shopot nem érinti.
