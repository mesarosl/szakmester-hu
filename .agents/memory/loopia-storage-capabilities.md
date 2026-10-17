---
name: Loopia PHP tárolási képességek
description: A fejlesztői PDO/SQLite támogatás nem bizonyít éles támogatást; a tárolóformátum ne változzon automatikusan.
---

A szakmester.hu Loopia PHP-környezete 2026-10-09-én nem támogatta a PDO SQLite drivert, miközben a fejlesztői PHP igen. A meglévő privát fióktároló élesen működik.

Az éles, főadminnal hitelesített képességellenőrzés szerint a PDO MySQL
driver támogatott. Ez önmagában nem bizonyít beállított vagy elérhető
MySQL-adatbázist.

**Why:** A driver megléte és az adatbázis-kapcsolat rendelkezésre állása két
külön feltétel; az új, kifejezetten SQL-t kérő modulokat nem szabad JSON-os
helyettesítéssel késznek tekinteni.

**How to apply:** Új SQL-modul előtt ellenőrizd a tényleges éles kapcsolatot
és a céladatbázist. A meglévő fájlos fiókokat ne alakítsd át automatikusan.

Az éles PHP GD- és WebP-kódolása ellenőrzötten támogatott (2026-10-11).
A képfeldolgozás támogatása nem bizonyít SQL-kategóriakapcsolatot.

**Why:** A médiapipeline működhetett az éles szerveren, miközben a kért
SQL-kategóriatár bekötése külön, igazolandó előfeltétel maradt.

**How to apply:** Külön igazold a képfeldolgozó futtatókörnyezetet és az
adatkapcsolatot; előkészített képfeldolgozásból ne állíts teljes piacindítást.

**Why:** A kizárólag fejlesztői driverellenőrzésre alapozott új modul élesen elérhetetlenné vált. A meglévő adatbázisok cseréje nincs engedélyezve.

**How to apply:** Új PHP-tároló kiválasztásakor élesen ellenőrizd a szükséges képességet. Az új mesterfiók-modul a fiókszolgáltatáshoz igazodó, zárolt és atomikusan mentett privát fájltárolót használ. Egy később megjelenő SQL-driver miatt ne válts automatikusan másik tárolóra: az üres második tároló adatvesztés látszatát és szétváló állapotot okozna. Tárolóváltás csak kifejezett, adatmegőrző migrációként történjen.

## Külső MySQL-kapcsolat és tényleges szervernév

A Loopia adatbázis-felhasználói alapértelmezetten a tárhely webszervereiről
kapcsolódhatnak, külső fejlesztői környezetből nem feltétlenül.
A konkrét MySQL-szervernév a Customer Zone adatbázislistájában az adott
adatbázis mellett szerepel; az útmutató mintacíme nem fiókkonfiguráció.

**Why:** A szolgáltató hivatalos leírása elkülöníti a szervernevet az
adatbázis-felhasználó engedélyezett klienshostjától. A fejlesztői kapcsolat
kudarca önmagában nem bizonyít hibás éles hozzáférést.

**How to apply:** A kapcsolatot a Loopia PHP-környezetből is ellenőrizd.
Ne nyisd meg automatikusan a felhasználó klienshostját `%` értékkel
kizárólag a fejlesztői próba kedvéért. DNS-hibánál előbb a tényleges
szervernevet tisztázd, ne a jelszót vagy az adattárolási formátumot cseréld.

A MySQL 1045-ös válasza elérhető szervert, de elutasított bejelentkezést
jelent; nem bizonyít hiányzó adatbázist. A MySQL-felhasználót különítsd el
az FTP-, Ügyfélzóna- és weboldali adminbelépéstől.

**Why:** A piactéri kapcsolat helyreállításakor a helyes szervernév után
az azonosítás maradt az akadály. Ebből nem következett adatbázishiány.

**How to apply:** Az adatbázis-felhasználót, jelszót és klienshost-jogosultságot
ellenőrizd, ne hozz létre vakon második adattárat. Más alkalmazások által is
használt SQL-felhasználó jelszavát ne cseréld automatikusan; szükség esetén
külön, a piactér céladatbázisára korlátozott felhasználót kérj.

Az adatkapcsolat konfigurációs azonosítóinál a véletlen külső szóközöket
ellenőrizd és kezeld. A jelszót ne vágd vagy alakítsd át automatikusan.

**Why:** A piactéri szervernév és adatbázisnév mentett értékében külső
szóköz volt. Normalizálás nélkül DNS/2002 hibának látszott a probléma;
normalizálás után a Loopia PHP-ból a szerver már 1045-ös választ adott.

**How to apply:** Host- és adatbázisnévnél különítsd el a formázási hibát,
a DNS-elérést és az azonosítást, az értékek kiírása nélkül. A jelszó
szóköze érvényes karakter is lehet; ne próbáld „megjavítani”.

Források:
- https://support.loopia.com/wiki/cannot-connect-to-mysql-externally/
- https://support.loopia.com/wiki/connect-php-to-mysql/

## Egy modul kapcsolata nem a teljes tárhely állapota

Egy ADRIAGROUP- vagy más modulkonfiguráció hiánya nem bizonyítja,
hogy a teljes szakmester.hu tárhelyen nincs más működő SQL-kapcsolat.
Ne kérd a tulajdonostól a kapcsolat adatait pusztán egy modulpróba alapján.

**Why:** A webshop SQL-importjánál az első ellenőrzés csak az ADRIAGROUP
mentett kapcsolatára vonatkozott, nem az összes lehetséges központi kapcsolatra.

**How to apply:** Előbb külön vizsgáld a meglévő alkalmazás kapcsolatforrását,
a hozzáférhető éles konfigurációkat, a privát konfigurációs helyeket és
az éles PHP környezeti kulcsainak meglétét, értékeik kiírása nélkül.
Az ellenőrzés hatókörét pontosan mondd el; a fejlesztői kapcsolat nem
helyettesít egy igazolt éles kapcsolatot.

## Igazolt éles konfiguráció és Ügyfélzóna

Ha a piactér éles kapcsolatát a tényleges tárhelybeállításokból már
helyreállítottuk és visszaolvasással igazoltuk, az alkalmazás által
használt védett konfiguráció legyen a további ellenőrzések forrása.
A korábban bekért fejlesztői mezőket ne írd vissza automatikusan.

**Why:** A bekért kapcsolat elutasítást adott, miközben a tárhelyen
külön, adatbázisra korlátozott felhasználóval működő kapcsolat volt
beállítható. A régi mezők újbóli próbája tévesen új hibának látszhat.

**How to apply:** Elsőként a tényleges alkalmazáskapcsolatból olvass vissza.
Az Ügyfélzónában látható teljes SQL-felhasználónevet használd, a szolgáltató
által hozzáadott utótaggal együtt. Ne keverd a fiók belépési, FTP- és
SQL-azonosítóit. A szerb Loopia Ügyfélzóna belépése ebben a környezetben
a loopia.rs felületről működött; a .com-os belépés hibája nem bizonyít
hibás ügyfélzóna-jelszót.
